import { exosSvg } from "../../brand/exos.mjs";
import { Frame } from "./frame";

const mark = `data:image/svg+xml;base64,${Buffer.from(exosSvg("og-exos", { size: 420 })).toString("base64")}`;

export default function exosOgImage() {
  return (
    <Frame
      label="ExOS"
      title="Control what agents can do on your machines."
      titleSize={72}
      description="Check each request, approve changes and see what happened."
      footer="upmaru.com/products/exos"
      aside={
        <img src={mark} alt="" width={400} height={400} style={{ position: "absolute", right: 40, top: 115 }} />
      }
    />
  );
}
