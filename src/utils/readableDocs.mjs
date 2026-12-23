// Makes the copied docs easier to read, without changing a word: long paragraphs break up between
// sentences, and short commands in a sentence stay on one line.
// Astro keeps rendered pages, so after a change here run `npx astro build --force`.
import { sep } from "node:path";

const LONG = 340;
const TARGET = 200;
const SHORT = 90;
const ONE_LINE = 26;
const BLOCKS = new Set(["p", "ul", "ol", "pre", "table", "blockquote", "div", "h2", "h3", "h4"]);
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|etc|vs|cf|approx|no)|\b[A-Z])\.$/i;

const lengthOf = (node) => (node.type === "text" ? node.value.length : (node.children ?? []).reduce((sum, child) => sum + lengthOf(child), 0));
const total = (nodes) => nodes.reduce((sum, node) => sum + lengthOf(node), 0);

/** Groups inline nodes into sentences. Only text outside code and links can end one. */
function sentences(nodes) {
  const result = [[]];
  nodes.forEach((node, i) => {
    if (node.type !== "text") return void result.at(-1).push(node);
    let from = 0;
    for (const match of node.value.matchAll(/[.!?][)"”’]*(\s+)/g)) {
      const end = match.index + match[0].length;
      const next = node.value.slice(end);
      const starts = next ? /^["“(]?[A-Z]/.test(next) : i + 1 < nodes.length;
      const head = node.value.slice(from, end - match[1].length);
      if (!starts || ABBREVIATION.test(node.value.slice(0, match.index + 1))) continue;
      result.at(-1).push({ type: "text", value: head });
      result.push([]);
      from = end;
    }
    if (from < node.value.length) result.at(-1).push({ type: "text", value: node.value.slice(from) });
  });
  return result.filter((sentence) => sentence.length);
}

function paragraphs(nodes) {
  const groups = [];
  for (const sentence of sentences(nodes)) {
    const last = groups.at(-1);
    if (last && total(last) < TARGET) last.push({ type: "text", value: " " }, ...sentence);
    else groups.push([...sentence]);
  }
  if (groups.length > 1 && total(groups.at(-1)) < SHORT) {
    const end = groups.pop();
    groups.at(-1).push({ type: "text", value: " " }, ...end);
  }
  return groups.map((children) => ({ type: "element", tagName: "p", properties: {}, children }));
}

function split(node) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.tagName === "pre") return [child];
    if (child.tagName === "code" && lengthOf(child) <= ONE_LINE) child.properties = { ...child.properties, className: ["short"] };
    split(child);
    if (child.tagName === "p" && lengthOf(child) > LONG) return paragraphs(child.children);
    if (child.tagName === "li") {
      const at = child.children.findIndex(({ tagName }) => BLOCKS.has(tagName));
      const inline = at < 0 ? child.children : child.children.slice(0, at);
      // A task's checkbox stays beside its text.
      const task = inline.some(({ tagName }) => tagName === "input");
      if (!task && total(inline) > LONG) child.children = [...paragraphs(inline), ...child.children.slice(inline.length)];
    }
    return [child];
  });
}

export default function readableDocs() {
  return (tree, file) => {
    if (file.path?.split(sep).join("/").includes("/src/content/docs/")) split(tree);
  };
}
