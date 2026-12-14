"use client";
/*
  The gift finder screen. For now the "AI" step is done by hand (no paid AI calls):
    1. answer a quick quiz about the person (a pop-up), then choose budget and occasion;
    2. open Claude with the prompt we build already typed in, and press send;
    3. paste Claude's reply back here; we check it and show up to 3 picks.
  Later, steps 2–3 become one button that calls an AI for you. The prompt and the checking stay the same.
*/
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PromptBox } from "@/components/ai/PromptBox";
import { StepHeading } from "@/components/ai/StepHeading";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { SaveIdeaButton } from "@/components/catalogue/SaveIdeaButton";
import { PersonNotFound } from "@/components/person/PersonNotFound";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PillChoice } from "@/components/ui/PillChoice";
import { Textarea } from "@/components/ui/Textarea";
import { PRICE_BAND_LABELS, PRICE_BANDS, type PriceBand, type Product } from "@/lib/catalogue/types";
import { checkAnswer, type CheckedAnswer } from "@/lib/giftFinder/answer";
import { boughtProductIds, findProductRecord, recordProductPurchase, removeRecord } from "@/lib/giftRecords";
import { matchProducts } from "@/lib/giftFinder/match";
import { ageRangeFor, buildPrompt, offeredProducts, PICK_COUNT, shortlist } from "@/lib/giftFinder/prompt";
import { answerLines, rememberAnswers, startingAnswers, type QuizAnswers } from "@/lib/giftFinder/quiz";
import { countdownText, toCalendarDate, upcomingForPerson, type CalendarDate } from "@/lib/occasions";
import { updatePerson } from "@/lib/people";
import type { OccasionRef, PeopleList, Person } from "@/lib/types";
import { updateAppData, useAppData } from "@/lib/useAppData";
import { GiftQuiz } from "./GiftQuiz";

const BUDGET_OPTIONS = PRICE_BANDS.map((b) => ({ value: b, label: PRICE_BAND_LABELS[b] }));

export function GiftFinder({ personId, products }: { personId: string; products: Product[] }) {
  const data = useAppData();
  const { bfcacheId } = useRouter();
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const person = data.people.find((p) => p.id === personId);
  if (!person) return <PersonNotFound />;
  return (
    <Finder
      // Next.js keeps recent pages in memory. bfcacheId changes each time a link is followed here, so the
      // quiz opens again on every visit, while the browser's Back button still returns to where you were.
      key={`${person.id}-${bfcacheId}`}
      person={person}
      lists={data.lists}
      products={products}
      bought={boughtProductIds(data, person.id)}
    />
  );
}

type FinderProps = {
  person: Person;
  lists: PeopleList[];
  products: Product[];
  /** Products already bought for them: never suggested again. */
  bought: string[];
};

function Finder({ person, lists, products, bought }: FinderProps) {
  const today = toCalendarDate(new Date());
  const upcoming = upcomingForPerson(person, lists, today);
  const ageRange = ageRangeFor(person, today);

  const [budget, setBudget] = useState<PriceBand>("15-30");
  const [answers, setAnswers] = useState<QuizAnswers>(() => startingAnswers(person));
  const [quizOpen, setQuizOpen] = useState(true);
  const [savedMessage, setSavedMessage] = useState("");
  const [occasionKey, setOccasionKey] = useState(upcoming[0].key);
  const [reply, setReply] = useState("");
  const [answer, setAnswer] = useState<CheckedAnswer | null>(null);
  // IDs already shown for the current choices, left out of the next prompt ("Show different ones").
  const [seen, setSeen] = useState<string[]>([]);
  const askRef = useRef<HTMLElement>(null);

  const occasion = upcoming.find((u) => u.key === occasionKey) ?? upcoming[0];
  const choices = { budget, answers, occasion: occasion.occasion, occasionLabel: occasion.label };
  // Every gift that suits the person at a budget, split into ones that match the answers and the rest.
  const matchesAt = (band: PriceBand) =>
    matchProducts(shortlist(products, person, ageRange, { ...choices, budget: band }, [...seen, ...bought]), answers);
  const offered = offeredProducts(person, answers, matchesAt(budget));
  const prompt = buildPrompt(person, ageRange, choices, offered);
  const matchCount = offered.best.length;
  const betterBudgets = PRICE_BANDS.map((band) => ({ band, count: matchesAt(band).best.length })).filter(
    ({ band, count }) => band !== budget && count > matchCount,
  );

  const summary = [...answerLines(answers).map((line) => line.slice(2)), ...(answers.extra ? [`Also: ${answers.extra}`] : [])];

  // A new prompt means any reply pasted for the old one no longer applies.
  function resetReply() {
    setReply("");
    setAnswer(null);
  }

  // A new choice starts fresh, including the list of gifts already shown.
  function choose(change: () => void) {
    change();
    setSeen([]);
    resetReply();
  }

  function finishQuiz(next: QuizAnswers, remember: boolean) {
    choose(() => setAnswers(next));
    setQuizOpen(false);
    setSavedMessage("");
    if (!remember) return;
    const { changes, notesFull } = rememberAnswers(person, next);
    updateAppData((d) => updatePerson(d, person.id, changes));
    setSavedMessage(
      notesFull
        ? "Their profile notes are full, so your extra details are only used for this search."
        : "Saved to their profile.",
    );
  }

  function showDifferent() {
    if (!answer?.ok) return;
    setSeen((s) => [...s, ...answer.picks.map((p) => p.product.id)]);
    resetReply();
    // Take them back to step 2, where the new prompt is waiting to be copied.
    askRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-10">
      {quizOpen && (
        <GiftQuiz
          name={person.name}
          ageRange={ageRange}
          initial={answers}
          onDone={finishQuiz}
          onClose={() => setQuizOpen(false)}
        />
      )}
      <header className="flex flex-col gap-2">
        <h1 className="text-title font-semibold tracking-tight break-words">A gift for {person.name}</h1>
        <p className="text-muted">
          {occasion.label} · {countdownText(occasion.daysUntil)}
        </p>
      </header>

      <section className="flex flex-col gap-7" aria-labelledby="choose-heading">
        <StepHeading id="choose-heading" n={1}>
          Choose
        </StepHeading>
        <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface p-4">
          {summary.length > 0 ? (
            <ul className="flex flex-col gap-1 text-small break-words text-muted">
              {summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">A few quick questions about {person.name} will get you better ideas.</p>
          )}
          <Button variant="secondary" className="px-4 py-2 text-small" onClick={() => setQuizOpen(true)}>
            {summary.length > 0 ? "Change answers" : "Answer the questions"}
          </Button>
          <p role="status" className="text-small text-muted empty:hidden">
            {savedMessage}
          </p>
        </div>
        <PillChoice
          legend="Budget"
          name="budget"
          options={BUDGET_OPTIONS}
          value={budget}
          onChange={(v) => choose(() => setBudget(v))}
        />
        {matchCount < PICK_COUNT && seen.length === 0 && betterBudgets.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-small text-muted">
              {matchCount === 0 ? "No gifts" : `Only ${matchCount} ${matchCount === 1 ? "gift" : "gifts"}`} at{" "}
              {PRICE_BAND_LABELS[budget]} {matchCount === 1 ? "matches" : "match"} your answers. There are more at:
            </p>
            <div className="flex flex-wrap gap-2">
              {betterBudgets.map(({ band, count }) => (
                <Button
                  key={band}
                  variant="secondary"
                  className="px-4 py-2 text-small"
                  onClick={() => choose(() => setBudget(band))}
                >
                  {PRICE_BAND_LABELS[band]} ({count})
                </Button>
              ))}
            </div>
          </div>
        )}
        {upcoming.length > 1 && (
          <PillChoice
            legend="Occasion"
            name="occasion"
            options={upcoming.map((u) => ({ value: u.key, label: u.label }))}
            value={occasionKey}
            onChange={(v) => choose(() => setOccasionKey(v))}
          />
        )}
      </section>

      {matchCount === 0 ? (
        <Card variant="plain" className="flex flex-col items-start gap-2">
          {seen.length > 0 ? (
            <>
              <p className="font-semibold">You&apos;ve seen every idea that fits</p>
              <p className="text-muted">
                There are no more matching gifts at {PRICE_BAND_LABELS[budget]}. Try another budget, or start
                over.
              </p>
              <Button variant="secondary" className="mt-2" onClick={() => choose(() => {})}>
                Start over
              </Button>
            </>
          ) : (
            <>
              <p className="font-semibold">Nothing matches in this budget</p>
              <p className="text-muted">
                None of our gifts at {PRICE_BAND_LABELS[budget]} match your answers. Try another budget, or change your
                answers.
              </p>
            </>
          )}
        </Card>
      ) : (
        <>
          <section ref={askRef} className="flex scroll-mt-6 flex-col gap-4" aria-labelledby="ask-heading">
            <StepHeading id="ask-heading" n={2}>
              Ask Claude
            </StepHeading>
            <p className="text-muted">
              Open this in Claude, press send, then copy the reply. It describes {person.name} without their name, and lists{" "}
              the {matchCount} {matchCount === 1 ? "gift that matches" : "gifts that match"} your answers
              {seen.length > 0 && ` (leaving out the ${seen.length} you've already seen)`}.
            </p>
            <PromptBox prompt={prompt} prefill />
          </section>

          <section className="flex flex-col gap-4" aria-labelledby="paste-heading">
            <StepHeading id="paste-heading" n={3}>
              Paste the reply
            </StepHeading>
            <Textarea
              label="Claude's reply"
              hint="Paste the whole answer. We only show gifts from our own catalogue."
              value={reply}
              onChange={(e) => {
                setReply(e.target.value);
                setAnswer(null);
              }}
              error={answer && !answer.ok ? answer.error : undefined}
            />
            <Button
              variant="secondary"
              className="self-start"
              disabled={reply.trim() === ""}
              onClick={() => setAnswer(checkAnswer(reply, [...offered.best, ...offered.others]))}
            >
              Show gift ideas
            </Button>
          </section>
        </>
      )}

      {answer?.ok && (
        <section className="flex flex-col gap-4" aria-labelledby="picks-heading" aria-live="polite">
          <h2 id="picks-heading" className="text-heading font-semibold">
            Ideas for {person.name}
          </h2>
          {answer.dropped > 0 && (
            <p className="text-small text-muted">
              {answer.dropped} suggestion{answer.dropped === 1 ? " wasn't" : "s weren't"} from our catalogue, so we left{" "}
              {answer.dropped === 1 ? "it" : "them"} out.
            </p>
          )}
          <div className="flex flex-col gap-4">
            {answer.picks.map(({ product, reason }) => (
              <ProductCard key={product.id} product={product}>
                {reason && <p className="text-body">{reason}</p>}
                <PickActions personId={person.id} productId={product.id} occasion={occasion.occasion} today={today} />
              </ProductCard>
            ))}
          </div>
          <Button variant="secondary" className="self-start" onClick={showDifferent}>
            Show different ones
          </Button>
        </section>
      )}
    </div>
  );
}

/** "Save idea" and "I bought this" under a pick. Once bought, saving it as an idea no longer makes sense. */
function PickActions(props: { personId: string; productId: string; occasion: OccasionRef; today: CalendarDate }) {
  const { personId, productId, occasion, today } = props;
  const data = useAppData();
  const record = data ? findProductRecord(data, personId, productId) : undefined;

  function toggleBought() {
    updateAppData((d) => {
      const existing = findProductRecord(d, personId, productId);
      return existing ? removeRecord(d, existing.id) : recordProductPurchase(d, personId, productId, occasion, today);
    });
  }

  return (
    <div className="flex flex-wrap gap-2 pt-1">
      {!record && <SaveIdeaButton personId={personId} productId={productId} />}
      <Button
        variant={record ? "primary" : "secondary"}
        className="px-4 py-2 text-small"
        aria-pressed={record !== undefined}
        disabled={data === null}
        onClick={toggleBought}
      >
        {record ? "Bought ✓" : "I bought this"}
      </Button>
    </div>
  );
}
