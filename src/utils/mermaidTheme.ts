import type { MermaidConfig } from "mermaid";

const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

// Posts set their diagram colors with this palette. Each one stands for a token.
const POST_COLORS: Record<string, string> = {
  "#0b1220": "page",
  "#0f172a": "panel",
  "#e2e8f0": "ink",
  "#38bdf8": "link",
  "#052e2b": "ok-tint",
  "#14b8a6": "ok",
  "#ccfbf1": "ink",
  "#2b2111": "warn-tint",
  "#fde68a": "ink",
  "#0b1730": "live-tint",
  "#bfdbfe": "ink",
  "#2a1218": "danger-tint",
  "#fb7185": "danger",
  "#ffe4e6": "ink",
};

/** Swap a post's diagram palette for the theme on screen. */
export function themedDiagram(source: string) {
  return source
    .replace(/#[0-9a-f]{6}\b/gi, (hex) => {
      const name = POST_COLORS[hex.toLowerCase()];
      return name ? token(name) : hex;
    })
    .replaceAll("Inter, system-ui", "Host Grotesk, system-ui");
}

/** Mermaid draws fixed colors, so read the tokens of the theme on screen. */
export function mermaidTheme(): MermaidConfig {

  return {
    startOnLoad: false,
    theme: "base",
    fontFamily: '"Host Grotesk", system-ui, sans-serif',
    flowchart: { htmlLabels: false },
    gantt: { numberSectionStyles: 2 },
    themeVariables: {
      darkMode: document.documentElement.dataset.theme === "dark",
      fontFamily: '"Host Grotesk", system-ui, sans-serif',
      background: token("page"),
      primaryColor: token("selected"),
      primaryBorderColor: token("link"),
      primaryTextColor: token("ink"),
      secondaryColor: token("panel"),
      tertiaryColor: token("panel"),
      tertiaryBorderColor: token("line"),
      lineColor: token("control"),
      textColor: token("ink"),
      edgeLabelBackground: token("page"),
      clusterBkg: token("panel"),
      clusterBorder: token("line"),
      sectionBkgColor: token("panel"),
      sectionBkgColor2: token("panel"),
      altSectionBkgColor: token("page"),
      sectionLabelColor: token("ink"),
      titleColor: token("ink"),
      taskBkgColor: token("selected"),
      taskBorderColor: token("link"),
      taskTextColor: token("ink"),
      taskTextLightColor: token("ink"),
      taskTextDarkColor: token("ink"),
      taskTextOutsideColor: token("ink"),
      activeTaskBkgColor: token("warn-tint"),
      activeTaskBorderColor: token("warn"),
      doneTaskBkgColor: token("ok-tint"),
      doneTaskBorderColor: token("ok"),
      critBkgColor: token("danger-tint"),
      critBorderColor: token("danger"),
      gridColor: token("line"),
      todayLineColor: token("live"),
    },
  };
}
