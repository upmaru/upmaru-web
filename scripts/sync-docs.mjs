// Copies the documentation listed in src/docs.mjs from each public repository.
// It uses the default branch unless the list names another.
// Run with `npm run docs`, then review and commit the result. Builds use the copies and need no network.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { PRODUCTS } from "../src/docs.mjs";

const run = promisify(execFile);
const target = fileURLToPath(new URL("../src/content/docs/", import.meta.url));
const NAMES = { api: "API", cli: "CLI", dns: "DNS", exos: "ExOS", incus: "Incus", docker: "Docker", elixir: "Elixir", homebrew: "Homebrew", linux: "Linux", macos: "macOS", mcp: "MCP" };

const proposalTitle = (id) => {
  const words = id.split("-").map((word) => NAMES[word] ?? word).join(" ");
  return words[0].toUpperCase() + words.slice(1);
};

/** The files to copy from a checkout, with where each one goes. */
function filesFor(product, checkout) {
  const files = product.sections.flatMap(({ docs }) => docs);
  if (!product.proposals) return files;
  const changes = readdirSync(join(checkout, "openspec/changes"))
    .filter((id) => id !== "archive" && existsSync(join(checkout, "openspec/changes", id, "proposal.md")));
  return [...files, ...changes.map((id) => ({ from: `openspec/changes/${id}/proposal.md`, slug: `proposals/${id}`, title: proposalTitle(id) }))];
}

/** Points a link at this site when the page is here, and at GitHub when it is not. */
function rewrite(link, file, product, checkout, pages, revision) {
  const github = link.match(/^https:\/\/github\.com\/(upmaru\/[\w-]+)\/blob\/[^/]+\/([^#?]+)(#.*)?$/);
  if (github) return pages.get(`${github[1]}/${github[2]}`)?.concat(github[3] ?? "") ?? link;
  if (/^([a-z][a-z+.-]*:|#|\/)/i.test(link)) return link;
  const [path, hash] = link.split("#");
  const anchor = hash ? `#${hash}` : "";
  const resolved = posix.normalize(posix.join(posix.dirname(file.from), decodeURI(path))).replace(/\/$/, "");
  const page = pages.get(`${product.repo}/${resolved}`);
  if (page) return page + anchor;
  const local = join(checkout, resolved);
  if (resolved.startsWith("..") || !existsSync(local)) throw new Error(`${product.repo} ${file.from}: broken link ${link}`);
  return `https://github.com/${product.repo}/${statSync(local).isDirectory() ? "tree" : "blob"}/${revision}/${resolved}${anchor}`;
}

/** How many of a proposal's tasks are done. */
function progress(checkout, file) {
  const tasks = join(checkout, posix.dirname(file.from), "tasks.md");
  if (!file.slug.startsWith("proposals/") || !existsSync(tasks)) return {};
  const boxes = readFileSync(tasks, "utf8").match(/^\s*- \[[ x]\]/gim) ?? [];
  return { tasks: boxes.length, done: boxes.filter((box) => /x/i.test(box)).length };
}

function convert(markdown, link) {
  const body = markdown
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/^\s*# .*\n/, "") // The page shows the title.
    .replace(/^(\[!\[.*\n)+/m, ""); // Badges.
  // Links can wrap inline code, so they are found in the whole text and code blocks are put back after.
  const blocks = [];
  const held = body.replace(/^( {0,3})(`{3,}|~{3,})[\s\S]*?^ {0,3}\2[^\S\n]*$/gm, (block) => `\u0000${blocks.push(block) - 1}\u0000`);
  return held
    .replace(/(\]\()(<?)([^)\s>]+)(>?)((?:\s+"[^"]*")?\))/g, (_, open, lt, url, gt, close) => `${open}${lt}${link(url)}${gt}${close}`)
    .replace(/^(\[[^\]]+\]:\s*)(\S+)/gm, (_, label, url) => label + link(url))
    .replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i])
    .trim();
}

/** The first paragraph as plain text, for search results. */
function summary(markdown) {
  const text = markdown.split(/\n{2,}/).find((part) => /^[A-Za-z*`[]/.test(part.trim())) ?? "";
  const plain = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
  if (plain.length <= 155) return plain;
  return `${plain.slice(0, 155).replace(/\s+\S*$/, "").replace(/[,;:.]$/, "")}…`;
}

const root = mkdtempSync(join(tmpdir(), "upmaru-docs-"));
try {
  const sources = await Promise.all(PRODUCTS.map(async (product) => {
    const checkout = join(root, product.id);
    await run("git", ["clone", "--quiet", "--depth", "1", ...(product.branch ? ["--branch", product.branch] : []), `https://github.com/${product.repo}.git`, checkout]);
    const { stdout } = await run("git", ["-C", checkout, "log", "-1", "--format=%H %cs"]);
    const [revision, date] = stdout.trim().split(" ");
    return { product, checkout, revision, date, files: filesFor(product, checkout) };
  }));
  const pages = new Map(sources.flatMap(({ product, files }) =>
    files.map((file) => [`${product.repo}/${file.from}`, `/docs/${product.id}/${file.slug}`])));

  // Convert everything before replacing the old copies, so a broken link leaves them as they were.
  const output = sources.flatMap(({ product, checkout, revision, date, files }) => files.map((file) => {
    const markdown = readFileSync(join(checkout, file.from), "utf8");
    const body = convert(markdown, (link) => rewrite(link, file, product, checkout, pages, revision));
    const data = { title: file.title, description: summary(body), product: product.id, source: file.from, revision, date, ...progress(checkout, file) };
    const front = Object.entries(data).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join("\n");
    return [join(target, product.id, `${file.slug}.md`), `---\n${front}\n---\n\n${body}\n`];
  }));
  rmSync(target, { recursive: true, force: true });
  for (const [path, text] of output) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  for (const { product, revision, files } of sources) console.log(`${product.name}: ${files.length} pages from ${revision.slice(0, 7)}`);
} finally {
  rmSync(root, { recursive: true, force: true });
}
