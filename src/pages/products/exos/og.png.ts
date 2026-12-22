import type { APIRoute } from "astro";
import { generateOgImageForExos } from "../../../utils/generateOgImages";

export const prerender = true;

export const GET: APIRoute = async () => {
  const image = await generateOgImageForExos();

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
