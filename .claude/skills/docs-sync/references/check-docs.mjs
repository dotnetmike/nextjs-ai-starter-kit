#!/usr/bin/env node
// scripts/check-docs.mjs — fails when documented facts drift from code.
// Copy to <project>/scripts/check-docs.mjs. No dependencies. Node >= 20.
//
// Verifies (both directions: missing docs AND stale docs):
//   1. env vars in src/lib/env.ts       <-> README.md  <!-- docs:env -->      and .env.example
//   2. package.json scripts             <-> README.md  <!-- docs:scripts -->
//   3. routes (page.tsx / route.ts)     <-> docs/architecture.md <!-- docs:routes -->
//   4. component files in src/components <-> docs/components.md <!-- docs:components -->
//   5. migration files + tables         <-> docs/database.md <!-- docs:migrations --> / <!-- docs:tables -->
//   6. change rule: if code changed vs DOCS_BASE_REF (src/, e2e/, supabase/, package.json,
//      next.config, .env.example), including tests, docs/ or README.md must change too.
//      There is no waiver.
// Each marked block is closed by <!-- /docs:NAME --> and lists items as `code` spans.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const errors = [];
const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null);

function block(file, name) {
  const text = read(file);
  if (text === null) { errors.push(`${file} is missing`); return null; }
  const m = text.match(new RegExp(`<!--\\s*docs:${name}\\s*-->([\\s\\S]*?)<!--\\s*/docs:${name}\\s*-->`));
  if (!m) { errors.push(`${file}: missing block <!-- docs:${name} --> ... <!-- /docs:${name} -->`); return null; }
  return new Set([...m[1].matchAll(/`([^`]+)`/g)].map((x) => x[1].trim()));
}

function compare(label, codeSet, docSet, where) {
  if (!docSet) return;
  for (const x of codeSet) if (!docSet.has(x)) errors.push(`${label}: \`${x}\` exists in code but is not documented in ${where}`);
  for (const x of docSet) if (!codeSet.has(x)) errors.push(`${label}: \`${x}\` is documented in ${where} but no longer exists in code`);
}

function walk(dir) {
  const abs = join(root, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).flatMap((n) => {
    const p = join(dir, n);
    return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
  });
}

// 1. env vars
const envTs = read("src/lib/env.ts");
if (envTs) {
  const envVars = new Set([...envTs.matchAll(/^\s*([A-Z][A-Z0-9_]+)\s*:\s*z\./gm)].map((m) => m[1]));
  compare("env", envVars, block("README.md", "env"), "README.md");
  const example = read(".env.example");
  if (example === null) errors.push(".env.example is missing");
  else {
    const exVars = new Set([...example.matchAll(/^\s*([A-Z][A-Z0-9_]+)\s*=/gm)].map((m) => m[1]));
    compare("env", envVars, exVars, ".env.example");
  }
}

// 2. scripts
const pkg = read("package.json");
if (pkg) compare("script", new Set(Object.keys(JSON.parse(pkg).scripts ?? {})), block("README.md", "scripts"), "README.md");

// 3. routes
const routes = new Set();
for (const f of walk("src/app")) {
  const m = f.split(sep).join("/").match(/^src\/app\/(.*?)(?:\/)?(page|route)\.(tsx|ts|jsx|js)$/);
  if (!m) continue;
  const segs = m[1].split("/").filter(Boolean)
    .filter((s) => !/^\(.*\)$/.test(s) && !s.startsWith("@") && !s.startsWith("_"));
  if (segs.some((s) => s.startsWith("(.") || s.startsWith("(..")) ) continue; // intercepting routes
  routes.add(`${m[2] === "route" ? "API " : ""}/${segs.join("/")}`);
}
compare("route", routes, block("docs/architecture.md", "routes"), "docs/architecture.md");

// 4. components
const comps = new Set(
  walk("src/components")
    .map((f) => f.split(sep).join("/"))
    .filter((f) => /\.(tsx|ts)$/.test(f) && !/\.(test|spec|stories)\./.test(f) && !/\/index\.ts$/.test(f))
    .map((f) => relative("src/components", f).split(sep).join("/").replace(/\.(tsx|ts)$/, "")),
);
compare("component", comps, block("docs/components.md", "components"), "docs/components.md");

// 5. database
const migDir = "supabase/migrations";
const migs = walk(migDir).filter((f) => f.endsWith(".sql"));
if (migs.length) {
  compare("migration", new Set(migs.map((f) => f.split(sep).pop())), block("docs/database.md", "migrations"), "docs/database.md");
  const tables = new Set();
  const dropped = new Set();
  for (const f of migs.sort()) {
    const sql = readFileSync(join(root, f), "utf8").toLowerCase();
    for (const m of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?([a-z_][a-z0-9_]*)"?/g)) { tables.add(m[1]); dropped.delete(m[1]); }
    for (const m of sql.matchAll(/drop\s+table\s+(?:if\s+exists\s+)?(?:public\.)?"?([a-z_][a-z0-9_]*)"?/g)) { tables.delete(m[1]); dropped.add(m[1]); }
  }
  compare("table", tables, block("docs/database.md", "tables"), "docs/database.md");
}

// 6. change rule
const base = process.env.DOCS_BASE_REF;
if (base) {
  try {
    const changed = execSync(`git diff --name-only ${base}...HEAD`, { encoding: "utf8" }).split("\n").filter(Boolean);
    const codeChanged = changed.some((f) => /^(src\/|e2e\/|supabase\/|package\.json$|next\.config\.|\.env\.example$)/.test(f));
    const docsChanged = changed.some((f) => /^(docs\/|README\.md$)/.test(f));
    if (codeChanged && !docsChanged)
      errors.push(`Code changed since ${base} but no docs changed. Update docs/ or README.md in the same PR.`);
  } catch (e) { errors.push(`change rule: could not diff against ${base}: ${e.message}`); }
}

if (errors.length) {
  console.error(`docs:check failed (${errors.length}):\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log("docs:check passed — documented env, scripts, routes, components and schema match the code.");
