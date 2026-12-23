import type { APIRoute } from "astro";
import { generateOgImageForApp } from "../../../utils/generateOgImages";

export const prerender = true;

export const GET: APIRoute = async () => {
  const image = await generateOgImageForApp({
    name: "Macus",
    title: "Give your agents a Linux machine on your Mac.",
    description: "Agents work in containers while you keep using macOS.",
    icon: "/products/exos/macus.svg",
  });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
