import { VOICE_LABEL, type Idea } from "../types";

export function ideaToMarkdown(idea: Idea, draftTextOverride?: string): string {
  const statusChips: string[] = [];
  if (idea.status === "finalized") statusChips.push("✓ finalized");
  if (idea.status === "needs_input") statusChips.push("needs your input");
  if (idea.status === "rejected") statusChips.push("dismissed");

  const sections: string[] = [];

  sections.push(`# ${idea.direction}`);

  sections.push(
    [
      `**${VOICE_LABEL[idea.voice]}**`,
      `#${idea.tag}`,
      `rank ${idea.rank_score.toFixed(2)}`,
      `evidence ${idea.evidence_strength.toFixed(2)}`,
      `interest ${idea.interest_score}/10`,
      ...statusChips,
    ].join(" · ")
  );

  sections.push(
    ["## Source — what you did", ...idea.source.map((s) => `- ${s}`)].join(
      "\n"
    )
  );

  sections.push(
    `## Why the source supports it\n${idea.justification_support}`
  );

  sections.push(`## Why it's worth posting\n${idea.justification_interest}`);

  if (idea.status === "rejected" && idea.rejection_reason) {
    sections.push(`## Why it was dropped\n${idea.rejection_reason}`);
  }

  if (idea.status === "needs_input" && idea.question) {
    sections.push(
      `## One thing only you know\nQ: ${idea.question}\nA: ${
        idea.user_answer ?? "(not yet answered)"
      }`
    );
  }

  const draftText = draftTextOverride ?? idea.draft ?? "";
  if (idea.format === "short" && draftText) {
    sections.push(`## LinkedIn draft\n${draftText}`);
  }

  return sections.join("\n\n");
}

export function ideaToJson(idea: Idea): string {
  return JSON.stringify(idea, null, 2);
}
