import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import http from "node:http";
import { checkUrl } from "../scripts/check-external-links.ts";

let server: http.Server;
let base: string;
const requests = new Map<string, number>();

beforeAll(async () => {
  server = http.createServer((req, res) => {
    const key = `${req.method} ${req.url}`;
    requests.set(key, (requests.get(key) ?? 0) + 1);
    if (req.url === "/fallback") {
      res.writeHead(req.method === "HEAD" ? 405 : 200).end();
    } else if (req.url === "/forbidden") {
      res.writeHead(403).end();
    } else if (req.url === "/transient") {
      res.writeHead((requests.get(key) ?? 0) === 1 ? 503 : 200).end();
    } else if (req.url === "/redirect") {
      res.writeHead(302, { Location: "/ok" }).end();
    } else if (req.url === "/loop") {
      res.writeHead(302, { Location: "/loop" }).end();
    } else if (req.url === "/scheme") {
      res.writeHead(302, { Location: base.replace("http:", "https:") + "/ok" }).end();
    } else if (req.url === "/unsupported") {
      res.writeHead(302, { Location: "file:///tmp/example" }).end();
    } else if (req.url === "/timeout") {
      // Deliberately leave the response open until the client timeout.
    } else {
      res.writeHead(200).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing server address");
  base = `http://127.0.0.1:${address.port}`;
});

afterAll(() => server.close());

describe("external link checking", () => {
  test("falls back to GET when HEAD is rejected", async () => {
    expect((await checkUrl(`${base}/fallback`)).status).toBe(200);
    expect(requests.get("GET /fallback")).toBe(1);
  });

  test("does not suppress or retry a persistent 403", async () => {
    expect((await checkUrl(`${base}/forbidden`, { retryDelayMs: 0 })).status).toBe(403);
    expect(requests.get("HEAD /forbidden")).toBe(1);
    expect(requests.get("GET /forbidden")).toBe(1);
  });

  test("retries a transient server failure once", async () => {
    expect((await checkUrl(`${base}/transient`, { retryDelayMs: 0 })).status).toBe(200);
    expect(requests.get("HEAD /transient")).toBe(2);
  });

  test("follows redirects and reports redirect limits", async () => {
    expect((await checkUrl(`${base}/redirect`)).status).toBe(200);
    const loop = await checkUrl(`${base}/loop`);
    expect(loop.status).toBe("ERROR");
    expect(loop.detail).toBe("Redirect limit exceeded");
    expect(loop.redirectChain).toContain("/loop");
  });

  test("uses the redirected protocol instead of the initial one", async () => {
    // The redirected URL speaks plain HTTP; a correctly selected HTTPS transport
    // must fail the TLS handshake rather than returning this server's 200.
    expect((await checkUrl(`${base}/scheme`)).status).toBe("ERROR");
  });

  test("rejects unsupported redirect schemes", async () => {
    const result = await checkUrl(`${base}/unsupported`);
    expect(result.status).toBe("ERROR");
    expect(result.detail).toContain("Unsupported protocol");
  });

  test("reports timeouts after a bounded retry", async () => {
    const result = await checkUrl(`${base}/timeout`, { timeoutMs: 50, retryDelayMs: 0 });
    expect(result.status).toBe("TIMEOUT");
    expect(requests.get("HEAD /timeout")).toBe(2);
  });
});
