import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import type { CollectionEntry } from "astro:content";
import satori, { type SatoriOptions } from "satori";
import llmTestOgImage from "./og-templates/llm-test";
import llmTestRunOgImage from "./og-templates/llm-test-run";
import postOgImage from "./og-templates/post";
import siteOgImage from "./og-templates/site";
import hakoOgImage from "./og-templates/hako";
import exosOgImage from "./og-templates/exos";
import appOgImage, { type AppOgImage } from "./og-templates/app";

const require = createRequire(import.meta.url);
type ResvgConstructor = (typeof import("@resvg/resvg-js"))["Resvg"];

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
}

// Satori uses the static WOFF files from the same package as the site.
const [bodyFont, displayFont] = await Promise.all(
  [400, 600].map((weight) =>
    readFile(
      require.resolve(
        `@fontsource/host-grotesk/files/host-grotesk-latin-${weight}-normal.woff`,
      ),
    ).then(toArrayBuffer),
  ),
);

const options: SatoriOptions = {
  width: 1200,
  height: 630,
  embedFont: true,
  fonts: [
    {
      name: "Host Grotesk",
      data: bodyFont,
      weight: 400,
      style: "normal",
    },
    {
      name: "Host Grotesk",
      data: displayFont,
      weight: 600,
      style: "normal",
    },
  ],
};

let ResvgCtor: ResvgConstructor | null = null;

async function getResvg(): Promise<ResvgConstructor> {
  if (ResvgCtor) {
    return ResvgCtor;
  }

  const modulePath = require.resolve("@resvg/resvg-js");
  const resvgModule = await import(/* @vite-ignore */ modulePath);
  const { Resvg } = resvgModule;

  if (!Resvg) {
    throw new Error("Failed to load Resvg constructor.");
  }

  ResvgCtor = Resvg;
  return Resvg;
}

async function svgBufferToPngBuffer(svg: string) {
  const Resvg = await getResvg();
  const resvg = new Resvg(svg);
  const pngData = resvg.render();
  return pngData.asPng();
}

function resolveMimeType(filePath: string) {
  const extension = extname(filePath).toLowerCase();
  if (extension === ".svg") return "image/svg+xml";
  if (extension === ".png") return "image/png";
  if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
  if (extension === ".webp") return "image/webp";
  return "application/octet-stream";
}

async function loadPublicAssetAsDataUri(publicPath: string | null) {
  if (!publicPath) return null;

  const normalizedPath = publicPath.startsWith("/")
    ? publicPath.slice(1)
    : publicPath;

  try {
    const absolutePath = join(process.cwd(), "public", normalizedPath);
    const binary = await readFile(absolutePath);
    const mimeType = resolveMimeType(normalizedPath);
    // These two logos are plain black, which disappears on the dark background.
    if (normalizedPath === "openai.svg" || normalizedPath === "grok.svg") {
      const white = binary
        .toString("utf8")
        .replaceAll("currentColor", "#fff")
        .replace(/<svg (?![^>]*\bfill=)/, '<svg fill="#fff" ');
      return `data:${mimeType};base64,${Buffer.from(white).toString("base64")}`;
    }
    return `data:${mimeType};base64,${binary.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function generateOgImageForPost(post: CollectionEntry<"blog">) {
  const svg = await satori(postOgImage(post), options);
  return await svgBufferToPngBuffer(svg);
}

export async function generateOgImageForHako() {
  const svg = await satori(hakoOgImage(), options);
  return await svgBufferToPngBuffer(svg);
}

export async function generateOgImageForExos() {
  const svg = await satori(exosOgImage(), options);
  return await svgBufferToPngBuffer(svg);
}

export async function generateOgImageForApp(app: AppOgImage) {
  const icon = await loadPublicAssetAsDataUri(app.icon);
  if (!icon) throw new Error(`No icon at public${app.icon}`);
  const svg = await satori(appOgImage({ ...app, icon }), options);
  return await svgBufferToPngBuffer(svg);
}

export async function generateOgImageForSite() {
  const svg = await satori(siteOgImage(), options);
  return await svgBufferToPngBuffer(svg);
}

type LlmTestOgImageInput = {
  runLabel: string;
  title: string;
  description: string;
  iconPath: string | null;
};

export async function generateOgImageForLlmTest({
  runLabel,
  title,
  description,
  iconPath,
}: LlmTestOgImageInput) {
  const iconDataUri = await loadPublicAssetAsDataUri(iconPath);
  const svg = await satori(
    llmTestOgImage({
      runLabel,
      title,
      description,
      iconDataUri,
    }),
    options,
  );
  return await svgBufferToPngBuffer(svg);
}

type LlmTestRunOgImageInput = {
  title: string;
  description: string;
  iconPaths: string[];
};

export async function generateOgImageForLlmTestRun({
  title,
  description,
  iconPaths,
}: LlmTestRunOgImageInput) {
  const iconDataUris = (
    await Promise.all(
      iconPaths.map((iconPath) => loadPublicAssetAsDataUri(iconPath)),
    )
  ).filter((iconDataUri): iconDataUri is string => Boolean(iconDataUri));

  const svg = await satori(
    llmTestRunOgImage({
      title,
      description,
      iconDataUris,
    }),
    options,
  );
  return await svgBufferToPngBuffer(svg);
}
