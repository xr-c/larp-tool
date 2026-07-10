import type { Idea } from "../types";
import { ideaToMarkdown } from "./export";

export function buildAiPrompt(
  toneGuide: string,
  idea: Idea,
  draftTextOverride?: string
): string {
  return `${toneGuide.trim()}\n\n---\n\n${ideaToMarkdown(
    idea,
    draftTextOverride
  )}\n\n---\n\nUsing the tone guide above, draft the actual post/article for this idea.`;
}
