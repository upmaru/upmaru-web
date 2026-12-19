/** Single-ink provider logos need flipping in one of the two themes. */
export function iconTone(src?: string) {
  if (src === "/grok.svg" || src === "/openai.svg") return "dark:invert";
  // White letter with a blue dot. Turning the hue back keeps the dot blue.
  if (src === "/kimi-color.svg") return "not-dark:invert not-dark:hue-rotate-180";
  return undefined;
}
