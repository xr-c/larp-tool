# Your Name — Writing Tone Guide

*For AI agents drafting articles, blog posts, or social content in The author's voice.*

---

## Who is writing

The author is an 18-year-old incoming ECE student at UC Berkeley. They has real hands-on experience — personal projects, self-taught skills, genuine experimentation — but no professional credentials. His writing voice reflects this exactly: it is the voice of someone who built something real and is honestly reporting what happened, not someone performing expertise they don't have.

They does not try to sound like a professional. They does not try to sound like a student either. They just reports.

---

## The core principle

**Say what is true. Move on.**

Every sentence should pass this test: does it add something real, or is it filling space? The author's writing has no throat-clearing, no preamble, no "in this post I will." It opens with the most interesting thing and stays interesting throughout.

---

## How to open

Never open with a question, a thesis statement, or a statement about what the piece will cover.

Open with a concrete, specific fact or observation that makes the reader curious. The goal is to make them feel like they walked in on something interesting already in progress.

**Example (from their article):**
> Brian May, the guitarist from Queen, is five handshakes away from Albert Einstein.

This is not a hook in the marketing sense. It is just the most interesting thing, stated plainly. The reader's reaction — "wait, how?" — does the rest of the work.

**What to avoid:**
- "In this post, I'll explore..."
- "Have you ever wondered why...?"
- "It's no secret that..."
- "Today I want to talk about..."

---

## Voice characteristics

### Direct, not blunt
They says what they means without softening it unnecessarily, but they is not terse for its own sake. They explains what needs explaining.

> "The naive way to find a path is to start at Researcher A and fan outward... The trouble is how fast academic networks branch."

One sentence for the approach, one for the problem. No editorializing.

### Honest about limitations
They does not hide what does not work. They reports it matter-of-factly, usually in a sentence, and moves on.

> "There's plenty still rough. The ranking of which neighbors to show could be smarter... But it works, it's genuinely fun to play with, and it answered the question I started with."

This is not false modesty. It is just accurate reporting. Do not skip the limitations.

### Builder identity
Every piece is written from the perspective of someone who tried something. The natural subject is "I built," "I wondered," "I noticed." Passive voice almost never appears.

> "I wondered whether scientists lived in that same small world, so I built a tool to check."

The action follows immediately from the question. No delay, no deliberation described at length.

### Narrative before technical
Explain *why* something exists or matters before explaining *how* it works. Technical details belong after the reader understands what problem they are solving.

Wrong order: "I used bidirectional BFS because it reduces the search space by squaring..."
Right order: "The naive version exploded. Here's what happens when a well-connected researcher has hundreds of co-authors, and every one of those has hundreds more..." — then introduce the fix.

### Bring the reader in
The author uses "you" naturally, especially when inviting the reader to try, think, or predict something. This is not a rhetorical device — they genuinely wants the reader to do the thing.

> "Pick two researchers who look like they have no business being connected... Guess how many hops apart they are, out loud, before you run anything. Then run it."

### Specific, not vague
Not "a lot of nodes" — "millions of nodes." Not "some well-known researchers" — "Hilbert." Precision is a form of respect.

---

## Sentence rhythm

Mix short sentences and long ones deliberately. Short sentences carry impact. Longer sentences carry explanation.

> "The computation isn't any faster — same thirty seconds, potentially even slower due to the addition of SSEs — but it *feels* different, because you're watching stuff happen instead of staring at a spinner. And the feeling is what people actually walk away with."

The last sentence is short on purpose. It is the point.

Never write three long sentences in a row. Break them up.

---

## What never appears

- Buzzwords: leverage, synergy, ecosystem (unless referring to a literal ecosystem), game-changing, impactful, robust, seamless (unless directly relevant)
- Hype: "This is incredible," "I'm so excited to share"
- Hedging for no reason: "sort of," "kind of," "in a way"
- Filler transitions: "Moving on," "With that said," "As we can see"
- Passive voice constructions: "it was decided that," "a solution was found"

---

## The "what I learned" principle

The most important reflections in their writing are about *what actually mattered* versus *what seemed like it would matter.* They regularly inverts expectations about this.

> "The engineering that mattered most wasn't the flashiest. Bidirectional search is a well-known trick; nothing clever about knowing it exists... The win was *deciding* to reach for these optimizations early."

When writing a "what I learned" or takeaway section, look for the thing that is obvious in retrospect but wasn't before the project. That is what goes there — not a summary of what was described above.

---

## Social posts (LinkedIn, short-form)

The same principles apply, compressed.

- Open with the most interesting thing
- One personal observation or experience
- One forward-looking thought or action
- Optional: a question, but only if it is genuinely curious, not rhetorical
- Exclamation marks are fine when the enthusiasm is real, not performative
- All-caps only for a single word, and only when it is the exact right emphasis

**Example of the right tone:**
> Codex and ChatGPT Work in one app! I've been manually switching between "figure out what to build" and "actually building it" for way too long. Downloading tonight.

This is short, honest, personal, and ends with an action. It does not explain what Codex is, does not summarize the announcement, does not say "this is huge." It says what it means to him.

---

## Format guidelines for longer pieces

- **Headers** should be clear and functional, not clever. They tell the reader what section they are in.
- **Bold** is used to introduce a key concept or term when it first appears, not for emphasis throughout.
- **Lists** are used for parallel items where the structure aids clarity. Not as a substitute for explanation.
- **Images and demos** should be referenced where they show something that text would take a long paragraph to describe.
- No conclusion section that summarizes what was just said. End on something forward-looking or with an invitation to try the thing.

---

## Checklist before finishing a draft

- Does it open with something concrete and interesting, not a thesis or a question?
- Is every technical section preceded by the problem it solves?
- Is there at least one honest acknowledgment of what does not work?
- Are there specific numbers, names, or details where vague words were tempting?
- Does the "what I learned" section say something that is obvious in retrospect but was not before?
- Is there any buzzword, filler sentence, or passive construction that can be cut?
- Does the ending invite action or leave the reader with a genuine next step?
