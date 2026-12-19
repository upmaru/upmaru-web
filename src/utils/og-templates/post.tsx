import type { CollectionEntry } from "astro:content";
import { Frame } from "./frame";

export default function postOgImage(post: CollectionEntry<"blog">) {
  const publishedAt = post.data.pubDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Frame
      label="Upmaru blog"
      title={post.data.title}
      description={post.data.description}
      footer={`${post.data.author}, ${publishedAt}`}
    />
  );
}
