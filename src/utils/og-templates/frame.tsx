import type { ReactNode } from "react";
import tokens from "../../../design/tokens.json";
import { orbSvg } from "../../brand/orb.mjs";

// Social images always use the dark theme.
const color = (name: string) =>
  tokens.color.tokens.find((token) => token.name === name)!.value.dark;

export const og = {
  page: color("page"),
  panel: color("panel"),
  line: color("line"),
  ink: color("ink"),
  muted: color("muted"),
};

const image = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const orb = image(orbSvg("og", { size: 594, halo: 0.6 }));
const mark = image(orbSvg("mark", { size: 56, flat: true }));

type FrameProps = {
  label: string;
  title: string;
  description: string;
  titleSize?: number;
  /** Left side of the last line. */
  footer?: ReactNode;
  /** Takes the place of the orb. */
  aside?: ReactNode;
};

/** The shared 1200 by 630 layout: mark, title and text on the left, orb on the right. */
export function Frame({
  label,
  title,
  description,
  titleSize = 72,
  footer = "upmaru.com",
  aside,
}: FrameProps) {
  return (
    <div
      style={{
        width: "1200px",
        height: "630px",
        boxSizing: "border-box",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        padding: "60px 64px",
        background: og.page,
        color: og.ink,
        fontFamily: "Host Grotesk",
      }}
    >
      {aside ?? (
        <img
          src={orb}
          alt=""
          width={440}
          height={440}
          style={{ position: "absolute", right: -8, top: 95 }}
        />
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 730,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 30, fontWeight: 600 }}>
          <img src={mark} alt="" width={52} height={52} />
          {label}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              lineHeight: 1.04,
              letterSpacing: "-0.04em",
              fontWeight: 600,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 28, lineHeight: 1.4, color: og.muted }}>
            {description}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 24, color: og.muted }}>
          {footer}
        </div>
      </div>
    </div>
  );
}
