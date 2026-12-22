import type { APIRoute } from "astro";
import { generateOgImageForApp } from "../../../utils/generateOgImages";

export const prerender = true;

export const GET: APIRoute = async () => {
  const image = await generateOgImageForApp({
    name: "Omacus",
    title: "Let agents work on your Linux workstation, within your limits.",
    description: "ExOS and Incus, directly on Omarchy. In design.",
    icon: "/products/exos/omacus.svg",
  });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
