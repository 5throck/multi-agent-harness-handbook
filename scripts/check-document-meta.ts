#!/usr/bin/env bun
// @version 1.0.0
// scripts/check-document-meta.ts
// Guards the rule that per-page document metadata (target version, collection
// date, version-check method, authoring date) is managed only in the internal
// registry (data/document-meta.json) and is never rendered into a page.
//
// Usage:
//   bun run scripts/check-document-meta.ts --docs-dir docs

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { getDocsDir, configureDocsDir } from "./nav-utils.ts";

const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--docs-dir") configureDocsDir(args[++i]);
}

const docsDir = getDocsDir();
const repoRoot = dirname(docsDir);
const registryPath = join(repoRoot, "data", "document-meta.json");
const errors: string[] = [];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith(".html") ? [full] : [];
  });
}

// 1. Registry must exist and be well formed.
if (!existsSync(registryPath)) {
  errors.push("data/document-meta.json is missing — metadata must live in the internal registry");
} else {
  try {
    const registry = JSON.parse(readFileSync(registryPath, "utf8"));
    if (registry.schema !== 1) errors.push("data/document-meta.json: unsupported schema version");
    if (!Array.isArray(registry.documents)) {
      errors.push("data/document-meta.json: `documents` must be an array");
    } else {
      for (const doc of registry.documents) {
        if (!doc.path) {
          errors.push("data/document-meta.json: entry without `path`");
          continue;
        }
        if (!existsSync(join(repoRoot, doc.path))) {
          errors.push(`data/document-meta.json: entry points to a missing file — ${doc.path}`);
        }
      }
    }
  } catch (error) {
    errors.push(`data/document-meta.json: invalid JSON (${(error as Error).message})`);
  }
}

// 2. No page may render the metadata block.
for (const file of walk(docsDir)) {
  const html = readFileSync(file, "utf8");
  const rel = relative(repoRoot, file);
  if (html.includes('class="document-meta"')) {
    errors.push(`${rel}: renders a document-meta block — keep metadata in data/document-meta.json`);
  }
  if (html.includes('class="document-meta-label"')) {
    errors.push(`${rel}: renders an inline metadata label — keep metadata in data/document-meta.json`);
  }
}

if (errors.length > 0) {
  console.error("check-document-meta: FAILED");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log("check-document-meta: OK — metadata is registry-only, no page renders it.");
