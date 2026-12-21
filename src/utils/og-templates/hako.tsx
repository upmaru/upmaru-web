import { hakoSvg } from "../../brand/hako.mjs";
import { Frame } from "./frame";

const mark = `data:image/svg+xml;base64,${Buffer.from(hakoSvg("og-hako", { size: 420 })).toString("base64")}`;

export default function hakoOgImage() {
  return (
    <Frame
      label="hako"
      title="Shell-less container images."
      titleSize={80}
      description="Package an Elixir release or any Linux program with no shell, no package manager and no curl."
      footer="upmaru.com/products/hako"
      aside={
        <img src={mark} alt="" width={400} height={400} style={{ position: "absolute", right: 40, top: 115 }} />
      }
    />
  );
}
