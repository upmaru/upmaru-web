import { Frame, og } from "./frame";

type LlmTestOgInput = {
  runLabel: string;
  title: string;
  description: string;
  iconDataUri: string | null;
};

export default function llmTestOgImage({
  runLabel,
  title,
  description,
  iconDataUri,
}: LlmTestOgInput) {
  return (
    <Frame
      label="Upmaru LLM tests"
      title={title}
      description={description}
      footer={runLabel}
      aside={
        iconDataUri ? (
          <div
            style={{
              position: "absolute",
              right: 64,
              top: 165,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 300,
              height: 300,
              borderRadius: 48,
              background: og.panel,
              border: `1px solid ${og.line}`,
            }}
          >
            <img src={iconDataUri} alt="" width={180} height={180} style={{ objectFit: "contain" }} />
          </div>
        ) : undefined
      }
    />
  );
}
