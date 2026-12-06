"use client";
/*
  The quick-add form: name, birthday and relationship, aiming for about 10 seconds.
  "use client" because it reacts to typing and clicks, which happens in the browser.
*/
import { useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { MONTH_NAMES, formatDayMonth } from "@/lib/dates";
import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { addPerson, createPerson } from "@/lib/people";
import { MAX_NAME_LENGTH, validateQuickAdd, type QuickAddErrors, type QuickAddValues } from "@/lib/quickAdd";
import type { Person } from "@/lib/types";
import { RELATIONSHIPS } from "@/lib/types";
import { canSaveData, updateAppData, useAppData } from "@/lib/useAppData";

const EMPTY: QuickAddValues = { name: "", day: "", month: "", year: "", relationship: "" };

export function QuickAddForm() {
  const data = useAppData();
  const [values, setValues] = useState<QuickAddValues>(EMPTY);
  const [errors, setErrors] = useState<QuickAddErrors>({});
  const [added, setAdded] = useState<Person | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // Updates one field, and clears that field's error as soon as the user fixes it.
  function set(field: keyof QuickAddValues, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser reloading the page, which is what forms do by default
    const result = validateQuickAdd(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    const person = createPerson(result.person);
    updateAppData((d) => addPerson(d, person));
    setAdded(person);
  }

  function addAnother() {
    setValues(EMPTY);
    setErrors({});
    setAdded(null);
    // Wait for the form to reappear, then put the cursor in the name field.
    requestAnimationFrame(() => nameRef.current?.focus());
  }

  if (added) {
    return (
      <div className="flex flex-col gap-6" role="status">
        <Card>
          <p className="font-mono text-small uppercase tracking-widest text-muted">Added</p>
          <p className="mt-2 text-title font-semibold tracking-tight">{added.name}</p>
          <p className="mt-1 text-muted">
            {RELATIONSHIP_LABELS[added.relationship]} · Birthday {formatDayMonth(added.birthday)}
          </p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <ButtonLink href="/" variant="secondary">
            Done
          </ButtonLink>
          <Button onClick={addAnother}>Add another</Button>
        </div>
        {data && (
          <p className="text-center text-small text-muted">
            {data.people.length} {data.people.length === 1 ? "person" : "people"} saved so far
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
      {data && !canSaveData() && (
        <p className="rounded-field border border-line bg-surface px-4 py-3 text-small text-muted">
          Your browser is blocking storage (this can happen in private windows), so people you add will be
          forgotten when you close this page.
        </p>
      )}

      <Input
        ref={nameRef}
        label="Name"
        placeholder="e.g. Priya"
        autoComplete="off"
        autoCapitalize="words"
        maxLength={MAX_NAME_LENGTH}
        autoFocus
        value={values.name}
        onChange={(e) => set("name", e.target.value)}
        error={errors.name}
      />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-small font-medium">Birthday</legend>
        <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3">
          <Input
            label="Day"
            inputMode="numeric"
            placeholder="12"
            maxLength={2}
            value={values.day}
            onChange={(e) => set("day", e.target.value.replace(/\D/g, ""))}
            error={errors.day}
          />
          <Select
            label="Month"
            value={values.month}
            onChange={(e) => set("month", e.target.value)}
            error={errors.month}
          >
            <option value="" disabled>
              Choose…
            </option>
            {MONTH_NAMES.map((month, i) => (
              <option key={month} value={i + 1}>
                {month}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Year (optional)"
          inputMode="numeric"
          placeholder="e.g. 1996"
          maxLength={4}
          value={values.year}
          onChange={(e) => set("year", e.target.value.replace(/\D/g, ""))}
          error={errors.year}
          hint={errors.year ? undefined : "Helps with age-appropriate gift ideas."}
        />
      </fieldset>

      <fieldset aria-describedby={errors.relationship ? "relationship-error" : undefined}>
        <legend className="mb-3 text-small font-medium">How do you know them?</legend>
        <div className="flex flex-wrap gap-2">
          {RELATIONSHIPS.map((r) => (
            // Real radio buttons (hidden) inside pill-shaped labels: works with keyboard and screen readers.
            <label
              key={r}
              className={
                "cursor-pointer rounded-full border border-line px-4 py-2 text-body transition-colors " +
                "hover:border-muted has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent " +
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              }
            >
              <input
                type="radio"
                name="relationship"
                value={r}
                checked={values.relationship === r}
                onChange={() => set("relationship", r)}
                className="sr-only"
              />
              {RELATIONSHIP_LABELS[r]}
            </label>
          ))}
        </div>
        {errors.relationship && (
          <p id="relationship-error" className="mt-2 text-small text-danger">
            {errors.relationship}
          </p>
        )}
      </fieldset>

      <Button type="submit" className="w-full">
        Add person
      </Button>
    </form>
  );
}
