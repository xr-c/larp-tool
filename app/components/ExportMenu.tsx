"use client";

import { useEffect, useRef, useState } from "react";
import type { Idea } from "../types";
import { ideaToJson, ideaToMarkdown } from "../lib/export";
import { buildAiPrompt } from "../lib/toneGuide";

type CopyKey = "markdown" | "json" | "prompt";

export default function ExportMenu({
  idea,
  draftText,
}: {
  idea: Idea;
  draftText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<CopyKey | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const copy = async (key: CopyKey, build: () => string | Promise<string>) => {
    setCopyError(null);
    try {
      const text = await build();
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => {
        setCopied(null);
        setOpen(false);
      }, 1200);
    } catch (e) {
      setCopyError(e instanceof Error ? e.message : "Copy failed");
    }
  };

  const items: {
    key: CopyKey;
    label: string;
    build: () => string | Promise<string>;
  }[] = [
    {
      key: "markdown",
      label: "Copy Markdown",
      build: () => ideaToMarkdown(idea, draftText),
    },
    {
      key: "json",
      label: "Copy JSON",
      build: () => ideaToJson(idea),
    },
    {
      key: "prompt",
      label: "Copy AI Prompt",
      build: async () => {
        const response = await fetch("/api/tone-guide", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !data.ok) {
          throw new Error(data.error || "Could not load the tone guide");
        }
        return buildAiPrompt(data.toneGuide, idea, draftText);
      },
    },
  ];

  return (
    <div className="export-menu" ref={rootRef}>
      <button
        type="button"
        className="export-trigger"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        Export ▾
      </button>
      {open && (
        <div className="export-panel">
          {items.map(({ key, label, build }) => (
            <button
              key={key}
              type="button"
              className="export-item"
              onClick={() => copy(key, build)}
            >
              {copied === key ? "Copied!" : label}
            </button>
          ))}
          {copyError && (
            <div className="muted" style={{ padding: "6px 10px" }}>
              {copyError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
