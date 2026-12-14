"use client";
/*
  The quick-add form: name, birthday and relationship, aiming for about 10 seconds.
  "use client" because it reacts to typing and clicks, which happens in the browser.
*/
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { BirthdayFields } from "@/components/person/BirthdayFields";
import { RelationshipPicker } from "@/components/person/RelationshipPicker";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatDayMonth } from "@/lib/dates";
import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { addPerson, createPerson } from "@/lib/people";
import { MAX_NAME_LENGTH, validateQuickAdd, type QuickAddErrors, type QuickAddValues } from "@/lib/quickAdd";
import type { Person } from "@/lib/types";
import { canSaveData, updateAppData, useAppData } from "@/lib/useAppData";

const EMPTY: QuickAddValues = { name: "", day: "", month: "", year: "", relationship: "" };

export function QuickAddForm() {
  const data = useAppData();
  const [values, setValues] = useState<QuickAddValues>(EMPTY);
  const [errors, setErrors] = useState<QuickAddErrors>({});
  const [added, setAdded] = useState<Person | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // Next.js keeps this page in memory after you leave it. Once someone has been added, clear it on the
  // way out so the next visit starts with an empty form. A half-filled form is kept.
  const addedRef = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!addedRef.current) return;
      addedRef.current = false;
      setValues(EMPTY);
      setErrors({});
      setAdded(null);
    },
    [],
  );

  // Updates one field, and clears that field's error as soon as the user changes it.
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
    addedRef.current = true;
  }

  function addAnother() {
    setValues(EMPTY);
    setErrors({});
    setAdded(null);
    addedRef.current = false;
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
          <Link
            href={`/people/${added.id}`}
            className="mt-4 inline-block text-small font-medium text-accent hover:underline"
          >
            Add interests and notes →
          </Link>
        </Card>
        <ButtonLink href={`/people/${added.id}/gift`}>Find them a gift</ButtonLink>
        <div className="grid grid-cols-2 gap-3">
          <ButtonLink href="/people" variant="secondary">
            Done
          </ButtonLink>
          <Button variant="secondary" onClick={addAnother}>
            Add another
          </Button>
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

      <BirthdayFields day={values.day} month={values.month} year={values.year} onChange={set} errors={errors} />

      <RelationshipPicker
        value={values.relationship}
        onChange={(r) => set("relationship", r)}
        error={errors.relationship}
      />

      <Button type="submit" className="w-full">
        Add person
      </Button>
    </form>
  );
}
