"use client";
/*
  Shows a prompt with "Copy prompt" and "Open Claude" buttons: the copy-and-paste stand-in for an
  AI call, used by the gift finder and the message writer.
*/
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { copyText } from "@/lib/clipboard";

export function PromptBox({ prompt }: { prompt: string }) {
  // Remember WHICH text was copied: if the prompt changes, the button goes back to "Copy prompt" by itself.
  const [copiedText, setCopiedText] = useState<string | null>(null);

  async function copy() {
    setCopiedText((await copyText(prompt)) ? prompt : null);
  }

  return (
    <>
      <pre className="max-h-48 overflow-auto rounded-card border border-line bg-surface p-4 font-mono text-small whitespace-pre-wrap text-muted">
        {prompt}
      </pre>
      <div className="flex flex-wrap gap-3">
        <Button onClick={copy}>{copiedText === prompt ? "Copied ✓" : "Copy prompt"}</Button>
        <a
          href="https://claude.ai/new"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-full border border-line px-5 py-3 font-semibold hover:border-muted"
        >
          Open Claude ↗
        </a>
      </div>
    </>
  );
}
