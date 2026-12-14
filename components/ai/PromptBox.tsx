"use client";
/*
  Shows a prompt with "Copy prompt" and "Open Claude" buttons: the stand-in for an AI call, used by
  the gift finder and the message writer. With `prefill`, the Claude button comes first and opens a
  chat with the prompt already typed in.
*/
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { claudeLink } from "@/lib/ai/claudeLink";
import { copyText } from "@/lib/clipboard";

export function PromptBox({ prompt, prefill = false }: { prompt: string; prefill?: boolean }) {
  // Remember WHICH text was copied: if the prompt changes, the button goes back to "Copy prompt" by itself.
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const link = prefill ? claudeLink(prompt) : { href: "https://claude.ai/new", filled: false };

  async function copy() {
    setCopiedText((await copyText(prompt)) ? prompt : null);
  }

  return (
    <>
      <pre className="max-h-48 overflow-auto rounded-card border border-line bg-surface p-4 font-mono text-small whitespace-pre-wrap text-muted">
        {prompt}
      </pre>
      <div className="flex flex-wrap gap-3">
        <Button variant={link.filled ? "secondary" : "primary"} onClick={copy}>{copiedText === prompt ? "Copied ✓" : "Copy prompt"}</Button>
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={
            "inline-flex items-center rounded-full px-5 py-3 font-semibold " +
            (link.filled ? "order-first bg-accent text-on-accent hover:bg-accent/90" : "border border-line hover:border-muted")
          }
        >
          {link.filled ? "Ask Claude ↗" : "Open Claude ↗"}
        </a>
      </div>
      {prefill && !link.filled && (
        <p className="text-small text-muted">This one is too long to fill in for you, so copy it and paste it into Claude.</p>
      )}
    </>
  );
}
