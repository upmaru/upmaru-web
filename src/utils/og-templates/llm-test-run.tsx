import { Frame } from "./frame";

type LlmTestRunOgInput = {
  title: string;
  description: string;
  iconDataUris: string[];
};

export default function llmTestRunOgImage({
  title,
  description,
  iconDataUris,
}: LlmTestRunOgInput) {
  return (
    <Frame
      label="Upmaru LLM tests"
      title={title}
      titleSize={66}
      description={description}
      footer={
        iconDataUris.length > 0 ? (
          <div style={{ display: "flex", gap: 22 }}>
            {iconDataUris.map((src) => (
              <img key={src} src={src} alt="" width={44} height={44} style={{ objectFit: "contain" }} />
            ))}
          </div>
        ) : undefined
      }
    />
  );
}
