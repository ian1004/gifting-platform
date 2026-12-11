"use client";
/*
  The gift finder screen. For now the "AI" step is done by hand (no paid AI calls):
    1. choose budget, occasion and vibe;
    2. copy the prompt we build and paste it into Claude;
    3. paste Claude's reply back here; we check it and show up to 3 picks.
  Later, steps 2–3 become one button that calls an AI for you. The prompt and the checking stay the same.
*/
import { useRef, useState } from "react";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { SaveIdeaButton } from "@/components/catalogue/SaveIdeaButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PillChoice } from "@/components/ui/PillChoice";
import { Textarea } from "@/components/ui/Textarea";
import { PRICE_BAND_LABELS, PRICE_BANDS, VIBES, type PriceBand, type Product, type Vibe } from "@/lib/catalogue/types";
import { checkAnswer, type CheckedAnswer } from "@/lib/giftFinder/answer";
import { boughtProductIds, findProductRecord, recordProductPurchase, removeRecord } from "@/lib/giftRecords";
import { ageRangeFor, buildPrompt, PICK_COUNT, shortlist } from "@/lib/giftFinder/prompt";
import { countdownText, toCalendarDate, upcomingForPerson, type CalendarDate } from "@/lib/occasions";
import type { OccasionRef, PeopleList, Person } from "@/lib/types";
import { updateAppData, useAppData } from "@/lib/useAppData";

const BUDGET_OPTIONS = PRICE_BANDS.map((b) => ({ value: b, label: PRICE_BAND_LABELS[b] }));
const VIBE_OPTIONS = VIBES.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));

export function GiftFinder({ personId, products }: { personId: string; products: Product[] }) {
  const data = useAppData();
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const person = data.people.find((p) => p.id === personId);
  if (!person) {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="text-title font-semibold tracking-tight">Not found</h1>
        <p className="text-muted">
          This person isn&apos;t saved in this browser. They may have been deleted, or added on another device.
        </p>
        <ButtonLink href="/people">See everyone</ButtonLink>
      </div>
    );
  }
  return (
    <Finder
      key={person.id}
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
  const [vibe, setVibe] = useState<Vibe>("thoughtful");
  const [occasionKey, setOccasionKey] = useState(upcoming[0].key);
  const [reply, setReply] = useState("");
  const [answer, setAnswer] = useState<CheckedAnswer | null>(null);
  const [copied, setCopied] = useState(false);
  // IDs already shown for the current choices, left out of the next prompt ("Show different ones").
  const [seen, setSeen] = useState<string[]>([]);
  const askRef = useRef<HTMLElement>(null);

  const occasion = upcoming.find((u) => u.key === occasionKey) ?? upcoming[0];
  const choices = { budget, vibe, occasionLabel: occasion.label };
  const candidates = shortlist(products, person, ageRange, choices, [...seen, ...bought]);
  const prompt = buildPrompt(person, ageRange, choices, candidates);

  // A new prompt means any reply pasted for the old one no longer applies.
  function resetReply() {
    setReply("");
    setAnswer(null);
    setCopied(false);
  }

  // A new choice starts fresh, including the list of gifts already shown.
  function choose(change: () => void) {
    change();
    setSeen([]);
    resetReply();
  }

  function showDifferent() {
    if (!answer?.ok) return;
    setSeen((s) => [...s, ...answer.picks.map((p) => p.product.id)]);
    resetReply();
    // Take them back to step 2, where the new prompt is waiting to be copied.
    askRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      // Some browsers block clipboard access; the prompt box is still there to select by hand.
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-10">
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
        <PillChoice
          legend="Budget"
          name="budget"
          options={BUDGET_OPTIONS}
          value={budget}
          onChange={(v) => choose(() => setBudget(v))}
        />
        {upcoming.length > 1 && (
          <PillChoice
            legend="Occasion"
            name="occasion"
            options={upcoming.map((u) => ({ value: u.key, label: u.label }))}
            value={occasionKey}
            onChange={(v) => choose(() => setOccasionKey(v))}
          />
        )}
        <PillChoice legend="Vibe" name="vibe" options={VIBE_OPTIONS} value={vibe} onChange={(v) => choose(() => setVibe(v))} />
      </section>

      {candidates.length < PICK_COUNT ? (
        <Card variant="plain" className="flex flex-col items-start gap-2">
          {seen.length > 0 ? (
            <>
              <p className="font-semibold">You&apos;ve seen every idea that fits</p>
              <p className="text-muted">
                There aren&apos;t enough new gifts left at {PRICE_BAND_LABELS[budget]}. Try another budget or vibe, or start
                over.
              </p>
              <Button variant="secondary" className="mt-2" onClick={() => choose(() => {})}>
                Start over
              </Button>
            </>
          ) : (
            <>
              <p className="font-semibold">Not enough gifts in this budget</p>
              <p className="text-muted">
                {candidates.length === 0 ? "None" : `Only ${candidates.length}`} of our products suit them at{" "}
                {PRICE_BAND_LABELS[budget]}. Try another budget.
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
              Copy this and paste it into a new chat at claude.ai. It describes {person.name} without their name, and lists{" "}
              {candidates.length} of our gifts to choose from
              {seen.length > 0 && ` (leaving out the ${seen.length} you've already seen)`}.
            </p>
            <pre className="max-h-48 overflow-auto rounded-card border border-line bg-surface p-4 font-mono text-small whitespace-pre-wrap text-muted">
              {prompt}
            </pre>
            <div className="flex flex-wrap gap-3">
              <Button onClick={copyPrompt}>{copied ? "Copied ✓" : "Copy prompt"}</Button>
              <a
                href="https://claude.ai/new"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-line px-5 py-3 font-semibold hover:border-muted"
              >
                Open Claude ↗
              </a>
            </div>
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
              onClick={() => setAnswer(checkAnswer(reply, candidates))}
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

function StepHeading({ id, n, children }: { id: string; n: number; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-mono text-small uppercase tracking-widest text-muted">
      <span className="text-accent">{n}</span> · {children}
    </h2>
  );
}
