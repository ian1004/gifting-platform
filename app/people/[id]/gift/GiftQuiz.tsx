"use client";
/*
  The gift quiz pop-up: one question per screen, then a box for anything else.
  The questions themselves are in lib/giftFinder/quiz.ts.

  It uses the browser's own <dialog>, which keeps the keyboard and screen readers inside the pop-up
  and closes on Escape. Closing early keeps whatever the answers were before.
*/
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { MAX_EXTRA_LENGTH, optionsFor, QUESTIONS, type Question, type QuizAnswers } from "@/lib/giftFinder/quiz";
import type { AgeRange } from "@/lib/types";

type Props = {
  name: string;
  ageRange: AgeRange | undefined;
  initial: QuizAnswers;
  onDone: (answers: QuizAnswers, remember: boolean) => void;
  onClose: () => void;
};

const STEP_COUNT = QUESTIONS.length + 1; // the questions, plus "anything else"

export function GiftQuiz({ name, ageRange, initial, onDone, onClose }: Props) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(initial);
  const [remember, setRemember] = useState(true);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question: Question | undefined = QUESTIONS[step]; // undefined on the last screen

  // Next.js hides pages rather than removing them, so close the pop-up whenever this page is left.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // On each new screen, move focus to its question so screen readers read it out.
  useEffect(() => headingRef.current?.focus(), [step]);

  function toggle(q: Question, value: string) {
    setAnswers((a) => {
      const chosen = a[q.key];
      if (q.max === 1) return { ...a, [q.key]: [value] };
      return { ...a, [q.key]: chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value] };
    });
  }

  function skip(q: Question) {
    setAnswers((a) => ({ ...a, [q.key]: [] }));
    setStep(step + 1);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question) setStep(step + 1);
    // Keep the extra details on one line, so they're one line in the notes and in the prompt.
    else onDone({ ...answers, extra: answers.extra.replace(/\s+/g, " ").trim() }, remember);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quiz-heading"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={
        "m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-surface p-6 text-foreground " +
        "backdrop:bg-black/70 sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:max-w-md sm:rounded-card sm:border sm:border-line"
      }
    >
      <form onSubmit={handleSubmit} className="flex min-h-full flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-small uppercase tracking-widest text-muted">
            <span className="text-accent">{step + 1}</span> of {STEP_COUNT}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 cursor-pointer place-items-center rounded-full text-heading text-muted hover:bg-surface-raised hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
          >
            ×
          </button>
        </div>

        <div>
          <h2 id="quiz-heading" ref={headingRef} tabIndex={-1} className="text-title font-semibold tracking-tight outline-none">
            {question ? question.title : "Anything else we should know?"}
          </h2>
          <p className="mt-1 text-muted">
            {!question
              ? "Optional. Add anything the questions missed."
              : question.max === 1
                ? `Pick the one that's most like ${name}.`
                : question.max >= question.options.length
                  ? "Pick any that apply."
                  : `Pick up to ${question.max}.`}
          </p>
        </div>

        {question ? (
          <Options
            key={question.key}
            question={question}
            ageRange={ageRange}
            chosen={answers[question.key]}
            onToggle={(value) => toggle(question, value)}
          />
        ) : (
          <div className="flex flex-col gap-5">
            <Textarea
              label="In your own words"
              placeholder="e.g. already has loads of candles, loves dogs, supports Leeds"
              maxLength={MAX_EXTRA_LENGTH}
              value={answers.extra}
              onChange={(e) => setAnswers((a) => ({ ...a, extra: e.target.value }))}
            />
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-accent"
              />
              <span className="flex flex-col">
                Remember for next time
                <span className="text-small text-muted">Saves their interests and these details to their profile.</span>
              </span>
            </label>
          </div>
        )}

        <div className="mt-auto flex items-center gap-3 pt-2">
          {step > 0 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          {question && (
            <button
              type="button"
              onClick={() => skip(question)}
              className="ml-auto cursor-pointer px-3 py-3 text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              Skip
            </button>
          )}
          <Button type="submit" className={question ? "" : "ml-auto"} disabled={question && answers[question.key].length === 0}>
            {question ? "Next" : "Done"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

type OptionsProps = {
  question: Question;
  ageRange: AgeRange | undefined;
  chosen: string[];
  onToggle: (value: string) => void;
};

/** The answers as big tappable boxes. Underneath they're real radio buttons or checkboxes (hidden). */
function Options({ question, ageRange, chosen, onToggle }: OptionsProps) {
  const single = question.max === 1;
  const full = !single && chosen.length >= question.max;
  return (
    <fieldset>
      <legend className="sr-only">{question.title}</legend>
      <div className={`grid gap-2.5 ${single ? "" : "grid-cols-2"}`}>
        {optionsFor(question, ageRange).map((option) => {
          const checked = chosen.includes(option.value);
          return (
            <label
              key={option.value}
              className={
                "flex min-h-12 cursor-pointer items-center rounded-field border border-line px-4 py-3 text-body transition-colors " +
                "hover:border-muted has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent " +
                "has-disabled:cursor-default has-disabled:opacity-40 " +
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              }
            >
              <input
                type={single ? "radio" : "checkbox"}
                name={`quiz-${question.key}`}
                checked={checked}
                disabled={full && !checked}
                onChange={() => onToggle(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
