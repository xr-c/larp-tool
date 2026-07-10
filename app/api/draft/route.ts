import { NextRequest, NextResponse } from "next/server";
import { getIdea, updateIdea } from "@/lib/db";
import { draftLinkedInPost, type DraftLength } from "@/lib/generate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/draft { id } — generate and persist an editable LinkedIn draft for
// a short idea on demand.
export async function POST(req: NextRequest) {
  let body: { id?: number; length?: DraftLength };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "id required" },
      { status: 400 }
    );
  }

  const idea = getIdea(id);
  if (!idea) {
    return NextResponse.json({ ok: false, error: "not found" }, { status: 404 });
  }
  if (idea.format !== "short") {
    return NextResponse.json(
      { ok: false, error: "drafts are only for LinkedIn (short) ideas" },
      { status: 400 }
    );
  }

  const source: string[] = JSON.parse(idea.source_json);
  try {
    const length: DraftLength = body.length === "three" ? "three" : "single";
    const draft = await draftLinkedInPost({
      direction: idea.direction,
      source,
      voice: idea.voice,
      length,
    });
    updateIdea(id, { draft });
    const updated = getIdea(id)!;
    return NextResponse.json({
      ok: true,
      idea: { ...updated, source: JSON.parse(updated.source_json) },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 }
    );
  }
}
