"use client";
/*
  "Coming up" on a person's profile: everything they have coming (birthday, personal dates,
  and occasions from lists they're in), plus adding and removing personal dates.
  Changes here save straight away; they're separate from the "Save changes" form above.
*/
import { useState, type FormEvent } from "react";
import { BirthdayFields } from "@/components/person/BirthdayFields";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PillChoice } from "@/components/ui/PillChoice";
import { MAX_LABEL_LENGTH, validateOccasion, type OccasionErrors, type OccasionValues } from "@/lib/occasionForm";
import { countdownText, formatCalendarDate, toCalendarDate, upcomingDetail, upcomingForPerson } from "@/lib/occasions";
import { updatePerson } from "@/lib/people";
import type { PeopleList, Person } from "@/lib/types";
import { updateAppData } from "@/lib/useAppData";

export function OccasionsSection({ person, lists }: { person: Person; lists: PeopleList[] }) {
  const [adding, setAdding] = useState(false);
  const upcoming = upcomingForPerson(person, lists, toCalendarDate(new Date()));

  function removeOccasion(occasionId: string) {
    updateAppData((d) =>
      updatePerson(d, person.id, { occasions: person.occasions.filter((o) => o.id !== occasionId) }),
    );
  }

  return (
    <section className="flex flex-col gap-5" aria-labelledby="upcoming-heading">
      <h2 id="upcoming-heading" className="font-mono text-small uppercase tracking-widest text-muted">
        Coming up
      </h2>

      <ul className="flex flex-col">
        {upcoming.map((item) => {
          const detail = upcomingDetail(item);
          // Only the person's own dates can be removed here; birthdays and list occasions can't.
          const removableId = item.occasion.kind === "personal" ? item.occasion.occasionId : null;
          return (
            <li key={item.key} className="flex items-center gap-4 border-t border-line py-3.5 last:border-b">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{item.label}</span>
                <span className="text-small text-muted">
                  {formatCalendarDate(item.date, { withYear: item.daysUntil > 300 })}
                  {detail && ` · ${detail}`}
                </span>
              </div>
              <span
                className={`shrink-0 font-mono text-small tabular-nums ${item.daysUntil <= 10 ? "text-accent" : "text-muted"}`}
              >
                {countdownText(item.daysUntil)}
              </span>
              {removableId && (
                <button
                  type="button"
                  onClick={() => removeOccasion(removableId)}
                  aria-label={`Remove ${item.label}`}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface-raised hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                >
                  ×
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <AddOccasionForm person={person} onDone={() => setAdding(false)} />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="self-start cursor-pointer text-small font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          + Add an anniversary or other date
        </button>
      )}
      <p className="text-small text-muted">
        Christmas, Eid, Diwali and other shared occasions appear here when this person is in a list tied to them.
      </p>
    </section>
  );
}

const EMPTY: OccasionValues = { type: "anniversary", label: "", day: "", month: "", year: "", repeatsYearly: true };
const TYPE_OPTIONS = [
  { value: "anniversary", label: "Anniversary" },
  { value: "other", label: "Something else" },
] as const;

function AddOccasionForm({ person, onDone }: { person: Person; onDone: () => void }) {
  const [values, setValues] = useState<OccasionValues>(EMPTY);
  const [errors, setErrors] = useState<OccasionErrors>({});
  const oneOff = values.type === "other" && !values.repeatsYearly;

  function set<K extends keyof OccasionValues>(field: K, value: OccasionValues[K]) {
    setValues((v) => ({ ...v, [field]: value }));
    if (field in errors) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateOccasion(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    updateAppData((d) => updatePerson(d, person.id, { occasions: [...person.occasions, result.occasion] }));
    onDone();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Add an occasion"
      className="flex flex-col gap-6 rounded-card border border-line bg-surface p-5"
    >
      <PillChoice
        legend="What is it?"
        name="occasion-type"
        options={TYPE_OPTIONS}
        value={values.type}
        onChange={(type) => {
          setValues((v) => ({ ...v, type, repeatsYearly: type === "anniversary" ? true : v.repeatsYearly }));
          setErrors({});
        }}
      />

      <Input
        label={values.type === "anniversary" ? "Occasion name (optional)" : "Occasion name"}
        placeholder={values.type === "anniversary" ? "e.g. Wedding anniversary" : "e.g. Graduation"}
        maxLength={MAX_LABEL_LENGTH}
        value={values.label}
        onChange={(e) => set("label", e.target.value)}
        error={errors.label}
      />

      {values.type === "other" && (
        <label className="flex cursor-pointer items-center gap-3 text-body">
          <input
            type="checkbox"
            checked={values.repeatsYearly}
            onChange={(e) => set("repeatsYearly", e.target.checked)}
            className="size-5 cursor-pointer accent-accent"
          />
          Happens every year
        </label>
      )}

      <BirthdayFields
        legend="Date"
        day={values.day}
        month={values.month}
        year={values.year}
        onChange={(field, value) => set(field, value)}
        errors={errors}
        yearLabel={oneOff ? "Year" : "Year it started (optional)"}
        yearHint={oneOff ? "When it's happening, e.g. 2027." : "Lets the app say which anniversary it is."}
      />

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">Add date</Button>
      </div>
    </form>
  );
}
