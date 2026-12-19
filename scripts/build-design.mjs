// Reads design/tokens.json and writes everything that must match it:
// src/styles/tokens.css, design/gpui/upmaru.json and the logo SVGs.
// Run with `npm run design`. Stops when a text or control color is too faint.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { POSES, orbSvg } from "../src/brand/orb.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const write = (path, text) => writeFileSync(new URL(path, root), text);
const tokens = JSON.parse(read("design/tokens.json"));
const value = (name, theme) => {
  const token = tokens.color.tokens.find((item) => item.name === name);
  if (!token) throw new Error(`Unknown color ${name}`);
  return token.value[theme];
};

// Contrast
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const surfaces = ["page", "panel", "raised"];
const rules = [
  ["ink", [...surfaces, "hover", "selected"], 4.5], ["muted", [...surfaces, "hover", "selected"], 4.5],
  ["link", surfaces, 4.5], ["focus", surfaces, 3], ["control", surfaces, 3],
  ["on-action", ["action", "action-hover"], 4.5], ["on-danger-action", ["danger-action"], 4.5],
  ...["live", "ask", "ok", "warn", "danger"].map((name) => [name, [...surfaces, "selected", `${name}-tint`], 4.5]),
  ...["on-code", "code-muted", "code-flag"].map((name) => [name, ["code"], 4.5]),
];
let failed = 0;
for (const [fg, grounds, min] of rules)
  for (const bg of grounds)
    for (const theme of ["light", "dark"]) {
      const ratio = contrast(value(fg, theme), value(bg, theme));
      if (ratio < min) {
        failed++;
        console.error(`${theme}: ${fg} on ${bg} is ${ratio.toFixed(2)}, needs ${min}`);
      }
    }
if (failed) process.exit(1);

// CSS
const declare = (list, theme) => list.map((t) => `  --${t.name}: ${typeof t.value === "string" ? t.value : t.value[theme]};`).join("\n");
const themed = [...tokens.color.tokens, ...tokens.shadow.tokens];
const fixed = [...tokens.spacing.tokens, ...tokens.radius.tokens];
write("src/styles/tokens.css", `/* Generated from design/tokens.json by scripts/build-design.mjs. Do not edit. */
:root,
[data-theme="light"] {
${declare(themed, "light")}
}
[data-theme="dark"] {
${declare(themed, "dark")}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
${declare(themed, "dark").replace(/^/gm, "  ")}
  }
}
:root {
${declare(fixed)}
}
`);

// GPUI Kit theme
const map = {
  background: "page", foreground: "ink", border: "line", caret: "link", ring: "focus", "input.border": "control",
  "window.border": "line", "selection.background": "selected",
  "accent.background": "hover", "accent.foreground": "ink", "accordion.background": "page",
  "muted.background": "panel", "muted.foreground": "muted",
  "button.background": "raised", "button.foreground": "ink", "button.hover.background": "hover", "button.active.background": "selected",
  "primary.background": "action", "primary.foreground": "on-action", "primary.hover.background": "action-hover", "primary.active.background": "action-hover",
  "secondary.background": "panel", "secondary.foreground": "ink", "secondary.hover.background": "hover", "secondary.active.background": "selected",
  "button.danger.background": "danger-action", "button.danger.foreground": "on-danger-action", "button.danger.hover.background": "danger-action", "button.danger.active.background": "danger-action",
  "danger.background": "danger", "danger.foreground": "danger-tint", "danger.hover.background": "danger", "danger.active.background": "danger",
  "warning.background": "warn", "warning.foreground": "warn-tint", "warning.hover.background": "warn", "warning.active.background": "warn",
  "success.background": "ok", "success.foreground": "ok-tint", "success.hover.background": "ok", "success.active.background": "ok",
  "info.background": "live", "info.foreground": "live-tint", "info.hover.background": "live", "info.active.background": "live",
  link: "link", "link.hover": "ink", "link.active": "ink",
  "popover.background": "raised", "popover.foreground": "ink",
  "group_box.background": "panel", "group_box.foreground": "ink", "group_box.title.foreground": "muted",
  "description_list.label.background": "panel", "description_list.label.foreground": "muted",
  "list.background": "page", "list.even.background": "page", "list.head.background": "panel", "list.hover.background": "hover",
  "list.active.background": "selected", "list.active.border": "focus", "list.highlight.foreground": "link",
  "table.background": "page", "table.even.background": "page", "table.head.background": "panel", "table.head.foreground": "muted",
  "table.foot.background": "panel", "table.foot.foreground": "muted", "table.hover.background": "hover",
  "table.active.background": "selected", "table.active.border": "focus", "table.row.border": "line",
  "sidebar.background": "panel", "sidebar.foreground": "ink", "sidebar.border": "line", "sidebar.accent.background": "selected",
  "sidebar.accent.foreground": "ink", "sidebar.primary.background": "action", "sidebar.primary.foreground": "on-action",
  "tab_bar.background": "panel", "tab_bar.segmented.background": "panel", "tab.background": "panel", "tab.foreground": "muted",
  "tab.active.background": "page", "tab.active.foreground": "ink",
  "title_bar.background": "panel", "title_bar.border": "line", "status_bar.background": "panel", "status_bar.border": "line",
  "progress.bar.background": "live", "slider.background": "live", "slider.thumb.background": "raised",
  "switch.background": "control", "switch.thumb.background": "page", "skeleton.background": "hover",
  "scrollbar.thumb.background": "control", "scrollbar.thumb.hover.background": "muted",
  "drag.border": "focus", "chart.1": "live", "chart.2": "ask", "chart.3": "ok", "chart.4": "warn", "chart.5": "muted",
  "chart.bullish": "ok", "chart.bearish": "danger", "chart.grid": "line",
  "base.blue": "link", "base.cyan": "live", "base.green": "ok", "base.magenta": "ask", "base.red": "danger", "base.yellow": "warn",
  "base.blue.light": "selected", "base.cyan.light": "live-tint", "base.green.light": "ok-tint", "base.magenta.light": "ask-tint", "base.red.light": "danger-tint", "base.yellow.light": "warn-tint",
};
const px = (name) => parseInt(fixed.find((t) => t.name === name).value, 10);
const style = (name) => tokens.type.groups.flatMap((g) => g.styles).find((s) => s.name === name);
const gpuiTheme = (mode) => ({
  is_default: mode === "light",
  name: mode === "light" ? "Upmaru Light" : "Upmaru Dark",
  mode,
  "font.family": "Host Grotesk",
  "font.size": parseInt(style("app-body").fontSize, 10),
  "mono_font.family": "JetBrains Mono",
  "mono_font.size": parseInt(style("code-app").fontSize, 10),
  radius: px("radius-md"),
  "radius.lg": px("radius-lg"),
  shadow: false,
  colors: {
    ...Object.fromEntries(Object.entries(map).map(([key, name]) => [key, value(name, mode)])),
    overlay: mode === "light" ? "#0f163066" : "#00000099",
    "drop_target.background": `${value("focus", mode)}33`,
    "scrollbar.background": `${value("page", mode)}00`,
  },
});
mkdirSync(new URL("design/gpui/", root), { recursive: true });
write("design/gpui/upmaru.json", `${JSON.stringify({ name: "Upmaru", author: "Upmaru", url: "https://upmaru.com", themes: [gpuiTheme("light"), gpuiTheme("dark")] }, null, 2)}\n`);

// Logos
write("design/logo/mark.svg", orbSvg("m", { flat: true, label: "Upmaru" }));
write("public/favicon.svg", orbSvg("m", { flat: true, label: "Upmaru" }));
for (const pose of Object.keys(POSES))
  write(`design/logo/orb-${pose}.svg`, orbSvg("o", { pose, halo: pose === "rest" ? 0.2 : pose === "ask" ? 0.85 : 0.45, label: "Upmaru" }));
console.log(`${themed.length + fixed.length} tokens, ${Object.keys(map).length + 3} GPUI colors per theme, ${Object.keys(POSES).length + 1} logo files. Contrast passes in both themes.`);
