// Reads hako's releases from GitHub, which stays the only place they are written down.
// Server islands call this when a page is viewed, so a new release shows up without a deploy.

const API = "https://api.github.com/repos/upmaru/hako/releases?per_page=6";
// How long Cloudflare keeps a copy before asking GitHub again.
const TTL_SECONDS = 600;

export type Release = {
  tag: string;
  name: string;
  url: string;
  date: string;
  prerelease: boolean;
  // GitHub renders and sanitizes the notes, so they can be shown as they are.
  notesHtml: string;
};

type GitHubRelease = {
  tag_name: string;
  name: string | null;
  html_url: string;
  published_at: string | null;
  prerelease: boolean;
  draft: boolean;
  body_html?: string;
};

type RuntimeLocals = {
  runtime?: {
    env?: Record<string, unknown>;
    caches?: { default?: Cache };
  };
};

function token(locals: RuntimeLocals) {
  const value = locals.runtime?.env?.GITHUB_TOKEN ?? import.meta.env.GITHUB_TOKEN;
  return typeof value === "string" ? value : "";
}

async function fromGitHub(locals: RuntimeLocals): Promise<Response> {
  const auth = token(locals);
  return fetch(API, {
    headers: {
      Accept: "application/vnd.github.html+json",
      "User-Agent": "upmaru-web",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
  });
}

// Keeps GitHub's answer in the Cloudflare cache. The key has no token in it, and the copy is
// stored with our own lifetime because GitHub marks token requests as private.
async function cached(locals: RuntimeLocals): Promise<GitHubRelease[]> {
  const cache = locals.runtime?.caches?.default;
  const key = new Request(API);
  const hit = await cache?.match(key);
  if (hit) return hit.json();

  const response = await fromGitHub(locals);
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const body = await response.text();
  await cache?.put(
    key,
    new Response(body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `public, max-age=${TTL_SECONDS}`,
      },
    }),
  );
  return JSON.parse(body);
}

// Returns the newest releases first, or null when GitHub can't be reached.
export async function getReleases(locals: RuntimeLocals): Promise<Release[] | null> {
  try {
    const releases = await cached(locals);
    return releases
      .filter((release) => !release.draft && release.published_at)
      .map((release) => ({
        tag: release.tag_name,
        name: release.name || release.tag_name,
        url: release.html_url,
        date: release.published_at!,
        prerelease: release.prerelease,
        notesHtml: release.body_html ?? "",
      }));
  } catch (error) {
    console.error("Could not load hako releases", error);
    return null;
  }
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

// Lets a browser reuse an island's HTML for a minute. The GitHub data itself is cached above.
export const ISLAND_CACHE = "public, max-age=60";
