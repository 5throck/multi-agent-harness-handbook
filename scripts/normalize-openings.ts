#!/usr/bin/env bun
// @version 1.0.0
// scripts/normalize-openings.ts
// One-shot maintenance tool: converts the old page opening
// (subtitle + document-meta block) into the canonical opening
// (lead overview + single source line + key points).
//
// WRITE-ONLY. Run deliberately, then review the diff before committing.
//
// Usage:
//   bun run scripts/normalize-openings.ts --docs-dir docs [--dry-run]

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { getDocsDir, configureDocsDir } from "./nav-utils.ts";

const args = process.argv.slice(2);
let dryRun = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--docs-dir") configureDocsDir(args[++i]);
  if (args[i] === "--dry-run") dryRun = true;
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

// Character-level tag stripping: markup delimiters are consumed, never re-emitted,
// so no tag fragment can survive in the returned text.
function stripTags(html: string): string {
  let text = "";
  let depth = 0;
  for (const ch of html) {
    if (ch === "<") {
      depth++;
      continue;
    }
    if (ch === ">") {
      if (depth > 0) depth--;
      continue;
    }
    if (depth === 0) text += ch;
  }
  return text.replace(/\s+/g, " ").trim();
}

const changed: string[] = [];

for (const file of walk(docsDir).sort()) {
  // Landing pages use their own layout and are not chapter openings.
  if (/\/index(_en|_es|_ja)?\.html$/.test(file)) continue;

  let html = readFileSync(file, "utf8");
  const before = html;

  // 1. Collect reference links from the document-meta block (used for the source line).
  const metaMatch = html.match(/\n?[ \t]*<div class="document-meta">[\s\S]*?<\/div>\n/);
  let sourceUrls: { href: string; label: string }[] = [];
  if (metaMatch) {
    for (const m of metaMatch[0].matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const label = stripTags(m[2]).trim();
      // Only external references belong in a source line; sibling-page links do not.
      const isExternal = /^https?:\/\//.test(m[1]);
      if (isExternal && label.length > 0 && label.length < 80) {
        if (!sourceUrls.some((u) => u.href === m[1])) sourceUrls.push({ href: m[1], label });
      }
    }
  }

  // 2. Convert subtitle -> lead (drop the navigational tail after the pipe).
  const subMatch = html.match(/<p class="subtitle">([\s\S]*?)<\/p>/);
  if (subMatch && !/class="lead"/.test(html)) {
    const raw = subMatch[1];
    const head = raw.split(/&nbsp;\|&nbsp;|<span class="sep">\|<\/span>/)[0];
    const text = stripTags(head).replace(/\s+/g, " ").trim();
    html = html.replace(subMatch[0], `<p class="lead">${text}</p>`);
  }

  // 3. Remove the document-meta block.
  if (metaMatch) {
    html = html.replace(metaMatch[0], "\n");
  }

  // 4. Insert/replace a single source line right before the key points block.
  if (sourceUrls.length > 0 && !/class="source-line"/.test(html.split('class="keypoints"')[0])) {
    const labels: Record<string, string> = { ko: "출처", en: "Source", es: "Fuente", ja: "出典" };
    const base = file.replace(/\.html$/, "");
    const lang = base.endsWith("_en") ? "en" : base.endsWith("_es") ? "es" : base.endsWith("_ja") ? "ja" : "ko";
    const links = sourceUrls
      .map((u) => `<a href="${u.href}" target="_blank" rel="noopener noreferrer">${u.label}</a>`)
      .join(" · ");
    const line = `  <p class="source-line">${labels[lang]}: ${links}</p>\n`;
    const kpIndex = html.indexOf('<div class="keypoints">');
    if (kpIndex > -1) {
      const lineStart = html.lastIndexOf("\n", kpIndex) + 1;
      html = html.slice(0, lineStart) + line + html.slice(lineStart);
    }
  }

  // 5. Collapse only the blank-line run introduced by removing the meta block.
  html = html.replace(/(<\/p>)\n\n\n+(  <div class="keypoints">)/g, "$1\n\n$2");

  if (html !== before) {
    changed.push(relative(repoRoot, file));
    if (!dryRun) writeFileSync(file, html);
  }
}

console.log(`normalize-openings: ${changed.length} file(s) ${dryRun ? "would change" : "changed"}`);
for (const f of changed) console.log(`  ${f}`);
