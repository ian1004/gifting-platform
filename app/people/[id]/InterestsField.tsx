"use client";
import { useId, useState, type KeyboardEvent } from "react";
import { fieldClasses } from "@/components/ui/Input";
import { MAX_INTEREST_LENGTH, MAX_INTERESTS, addInterest } from "@/lib/profile";

type Props = {
  interests: string[];
  onChange: (interests: string[]) => void;
};

/** Type an interest and press Enter (or comma, or "Add") to turn it into a chip. Tap × to remove. */
export function InterestsField({ interests, onChange }: Props) {
  const [draft, setDraft] = useState("");
  const inputId = useId();
  const full = interests.length >= MAX_INTERESTS;

  function commit() {
    onChange(addInterest(interests, draft));
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault(); // Enter would otherwise submit the whole form
      commit();
    } else if (event.key === "Backspace" && draft === "" && interests.length > 0) {
      onChange(interests.slice(0, -1)); // quick way to remove the last chip
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-small font-medium">
        Interests
      </label>

      {interests.length > 0 && (
        <ul className="mb-1.5 flex flex-wrap gap-2" aria-label="Current interests">
          {interests.map((interest) => (
            <li
              key={interest}
              className="flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 py-1 pr-1 pl-3 text-body"
            >
              {interest}
              <button
                type="button"
                onClick={() => onChange(interests.filter((i) => i !== interest))}
                aria-label={`Remove ${interest}`}
                className="grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-raised hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_INTEREST_LENGTH}
          disabled={full}
          placeholder={full ? "That's the maximum" : "e.g. climbing, coffee, crime novels"}
          autoComplete="off"
          className={`${fieldClasses} border-line`}
        />
        <button
          type="button"
          onClick={commit}
          disabled={full || draft.trim() === ""}
          className="shrink-0 cursor-pointer rounded-full border border-line px-4 text-body font-semibold hover:border-muted disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-accent"
        >
          Add
        </button>
      </div>
      <p className="text-small text-muted">Press Enter after each one. These guide the gift ideas.</p>
    </div>
  );
}
