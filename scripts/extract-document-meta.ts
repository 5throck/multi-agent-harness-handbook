#!/usr/bin/env bun
// @version 1.0.0
// scripts/extract-document-meta.ts
// Extracts the per-page `document-meta` blocks into a single internal registry
// (data/document-meta.json) so version/collection/authoring metadata is managed
// in one place instead of being rendered at the top of every page.
//
// WRITE-ONLY maintenance tool — run deliberately, not as part of validation.
//
// Usage:
//   bun run scripts/extract-document-meta.ts --docs-dir docs

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { getDocsDir, configureDocsDir } from "./nav-utils.ts";

interface DocMetaEntry {
  path: string;
  lang: string;
  title: string;
  fields: Record<string, string>;
  links: string[];
}

const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--docs-dir") configureDocsDir(args[++i]);
}

const docsDir = getDocsDir();
const repoRoot = dirname(docsDir);

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith(".html") ? [full] : [];
  });
}

function langOf(file: string): string {
  const base = file.replace(/\.html$/, "");
  if (base.endsWith("_en")) return "en";
  if (base.endsWith("_es")) return "es";
  if (base.endsWith("_ja")) return "ja";
  return "ko";
}

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&middot;": "·",
  "&rarr;": "→",
  "&mdash;": "—",
  "&ndash;": "–",
};

// Single pass so a decoded "&" is never decoded again.
function decodeEntities(text: string): string {
  return text.replace(/&(?:[a-zA-Z]+|#\d+);/g, (match) => ENTITIES[match] ?? match);
}

function stripTags(html: string): string {
  const withoutBlocks = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ");
  const withoutTags = withoutBlocks.replace(/<[^>]*>/g, "");
  return withoutTags.replace(/[<>]/g, " ").replace(/\s+/g, " ").trim();
}

const entries: DocMetaEntry[] = [];

for (const file of walk(docsDir).sort()) {
  const html = readFileSync(file, "utf8");
  const blockMatch = html.match(/<div class="document-meta">([\s\S]*?)<\/div>/);
  if (!blockMatch) continue;

  const fields: Record<string, string> = {};
  const links: string[] = [];

  for (const lineMatch of blockMatch[1].matchAll(/<p class="source-line">([\s\S]*?)<\/p>/g)) {
    const line = lineMatch[1];
    for (const urlMatch of line.matchAll(/href="([^"]+)"/g)) {
      if (!links.includes(urlMatch[1])) links.push(urlMatch[1]);
    }
    const labelMatch = line.match(/<span class="document-meta-label">([\s\S]*?)<\/span>\s*:/);
    if (!labelMatch) continue;
    const label = decodeEntities(stripTags(labelMatch[1]));
    const value = decodeEntities(stripTags(line.slice(labelMatch[0].length)));
    fields[label] = value;
  }

  const titleMatch = html.match(/<h1>([\s\S]*?)<\/h1>/);
  entries.push({
    path: relative(repoRoot, file),
    lang: langOf(file),
    title: titleMatch ? decodeEntities(stripTags(titleMatch[1])) : "",
    fields,
    links,
  });
}

const outDir = join(repoRoot, "data");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "document-meta.json");
writeFileSync(
  outPath,
  JSON.stringify(
    {
      schema: 1,
      note: "Internal registry. Not rendered in the published handbook.",
      documents: entries,
    },
    null,
    2,
  ) + "\n",
);

console.log(`extract-document-meta: wrote ${entries.length} entries to ${relative(repoRoot, outPath)}`);
