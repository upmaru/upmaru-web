import { Frame } from "./frame";

export type AppOgImage = { name: string; title: string; description: string; icon: string };

/** A desktop app's icon beside its headline. `icon` is a data URI. */
export default function appOgImage({ name, title, description, icon }: AppOgImage) {
  return (
    <Frame
      label={name}
      title={title}
      titleSize={68}
      description={description}
      footer={`upmaru.com/products/${name.toLowerCase()}`}
      aside={
        <img src={icon} alt="" width={360} height={360} style={{ position: "absolute", right: 28, top: 135 }} />
      }
    />
  );
}
