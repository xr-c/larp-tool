"use client";

import { useEffect, useState } from "react";
import Star from "./Star";
import ExportMenu from "./ExportMenu";
import { VOICE_LABEL, type Idea } from "../types";

export default function IdeaPreview({
  idea,
  onChange,
  onToggleFavorite,
}: {
  idea: Idea | null;
  onChange: (updated: Idea) => void;
  onToggleFavorite: (idea: Idea) => void;
}) {
  const [answer, setAnswer] = useState("");
  const [draftText, setDraftText] = useState("");
  const [draftLength, setDraftLength] = useState<"single" | "three">("single");
  const [busy, setBusy] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraftText(idea?.draft ?? "");
  }, [idea?.id]);

  if (!idea) {
    return (
      <aside className="preview">
        <div className="card" style={{ marginBottom: 0 }}>
          <p className="muted">Select an idea to see the full breakdown.</p>
        </div>
      </aside>
    );
  }

  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idea.id, answer }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "failed");
      setAnswer("");
      onChange(data.idea as Idea);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const patchStatus = async (
    status: "finalized" | "rejected",
    reason?: string
  ) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/idea/${idea.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejection_reason: reason }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "failed");
      onChange(data.idea as Idea);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const generateDraft = async () => {
    setDrafting(true);
    setError(null);
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idea.id, length: draftLength }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "failed");
      onChange(data.idea as Idea);
      setDraftText((data.idea as Idea).draft ?? "");
    } catch (e) {
      setError(String(e));
    } finally {
      setDrafting(false);
    }
  };

  const saveDraft = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/idea/${idea.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: draftText }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "failed");
      onChange(data.idea as Idea);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const needsInput = idea.status === "needs_input";
  const hasDraft = !!idea.draft || !!draftText;

  return (
    <aside className="preview">
      <div className={`card v-${idea.voice}`} style={{ marginBottom: 0 }}>
        <div className="card-head">
          <p className="eyebrow">Selected idea</p>
          <div className="row" style={{ marginTop: 0 }}>
            <ExportMenu idea={idea} draftText={draftText} />
            <Star
              filled={!!idea.favorite}
              onClick={() => onToggleFavorite(idea)}
            />
          </div>
        </div>
        <p className="direction" style={{ marginTop: 6 }}>
          {idea.direction}
        </p>

        <div className="tags" style={{ marginTop: 10 }}>
          <span className="chip voice">{VOICE_LABEL[idea.voice]}</span>
          <span className="chip">#{idea.tag}</span>
          <span className="chip score">rank {idea.rank_score.toFixed(2)}</span>
          <span className="chip">evidence {idea.evidence_strength.toFixed(2)}</span>
          <span className="chip">interest {idea.interest_score}/10</span>
          {idea.status === "finalized" && (
            <span className="chip score">✓ finalized</span>
          )}
          {needsInput && <span className="chip needs">needs your input</span>}
          {idea.status === "rejected" && <span className="chip">dismissed</span>}
        </div>

        <div className="section">
          <div className="label">Source — what you did</div>
          <ul className="source-list">
            {idea.source.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="section">
          <div className="label">Why the source supports it</div>
          <div>{idea.justification_support}</div>
        </div>

        <div className="section">
          <div className="label">Why it&apos;s worth posting</div>
          <div>{idea.justification_interest}</div>
        </div>

        {idea.status === "rejected" && idea.rejection_reason && (
          <div className="section">
            <div className="label">Why it was dropped</div>
            <div className="muted">{idea.rejection_reason}</div>
          </div>
        )}

        {needsInput && idea.question && (
          <div className="q-box">
            <div className="label">One thing only you know</div>
            <div>{idea.question}</div>
            <textarea
              placeholder="Your answer — this gets folded into the idea…"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={busy}
            />
            <div className="row">
              <button
                className="primary"
                onClick={submitAnswer}
                disabled={busy || !answer.trim()}
              >
                {busy ? "Thinking…" : "Answer & complete"}
              </button>
              <button
                onClick={() => patchStatus("rejected", "Dismissed by user.")}
                disabled={busy}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {idea.format === "short" && (
          <div className="section">
            <div className="draft-head">
              <div className="label">LinkedIn draft</div>
            </div>
            {!hasDraft ? (
              <button
                className="primary"
                onClick={generateDraft}
                disabled={busy || drafting}
              >
                {drafting ? "Drafting…" : "Generate LinkedIn draft"}
              </button>
            ) : (
              <>
                <textarea
                  className="draft-text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  disabled={busy || drafting}
                />
                <div>
                  <span className="viewtoggle">
                    {(
                      [
                        ["single", "1 paragraph"],
                        ["three", "3 paragraphs"],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        className={draftLength === val ? "active" : ""}
                        onClick={() => setDraftLength(val)}
                        disabled={busy || drafting}
                      >
                        {lbl}
                      </button>
                    ))}
                  </span>
                </div>
                <div className="row">
                  <button
                    className="primary"
                    onClick={saveDraft}
                    disabled={busy || drafting}
                  >
                    Save
                  </button>
                  <button onClick={generateDraft} disabled={busy || drafting}>
                    {drafting ? "Drafting…" : "Regenerate"}
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(draftText)}
                    disabled={busy || drafting || !draftText}
                  >
                    Copy
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {(idea.status === "ready" || idea.status === "finalized") && (
          <div className="row">
            {idea.status !== "finalized" && (
              <button onClick={() => patchStatus("finalized")} disabled={busy}>
                Mark finalized
              </button>
            )}
            <button
              onClick={() => patchStatus("rejected", "Dismissed by user.")}
              disabled={busy}
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="muted" style={{ color: "var(--red)", marginTop: 8 }}>
            {error}
          </div>
        )}
      </div>
    </aside>
  );
}
