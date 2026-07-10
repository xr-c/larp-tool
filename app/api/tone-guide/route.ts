import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const toneGuidePath = path.join(process.cwd(), "config", "tone-guide.md");

  try {
    const toneGuide = await readFile(toneGuidePath, "utf8");
    return NextResponse.json({ ok: true, toneGuide });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Missing config/tone-guide.md. Copy config/tone-guide.example.md to config/tone-guide.md and customize it.",
      },
      { status: 500 }
    );
  }
}
