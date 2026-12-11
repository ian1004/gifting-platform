"use client";
/*
  A person's profile: view and edit their details, or delete them.
*/
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Product } from "@/lib/catalogue/types";
import { BirthdayFields } from "@/components/person/BirthdayFields";
import { RelationshipPicker } from "@/components/person/RelationshipPicker";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { formatDayMonth } from "@/lib/dates";
import { AGE_RANGE_LABELS, RELATIONSHIP_LABELS } from "@/lib/labels";
import { deletePerson, updatePerson } from "@/lib/people";
import { MAX_NOTES_LENGTH, toProfileValues, validateProfile, type ProfileErrors, type ProfileValues } from "@/lib/profile";
import { MAX_NAME_LENGTH } from "@/lib/quickAdd";
import { countdownText, daysBetween, formatCalendarDate, nextYearly, toCalendarDate } from "@/lib/occasions";
import type { Person } from "@/lib/types";
import { AGE_RANGES } from "@/lib/types";
import type { AppData } from "@/lib/storage";
import { updateAppData, useAppData } from "@/lib/useAppData";
import { InterestsField } from "./InterestsField";
import { OccasionsSection } from "./OccasionsSection";
import { PersonLists } from "./PersonLists";
import { GiftHistory } from "./GiftHistory";
import { SavedIdeas } from "./SavedIdeas";

export function PersonProfile({ id, products }: { id: string; products: Product[] }) {
  const data = useAppData();

  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const person = data.people.find((p) => p.id === id);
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

  // `key` makes React start the form fresh if we ever switch to a different person.
  return <ProfileForm key={person.id} person={person} data={data} products={products} />;
}

function ProfileForm({ person, data, products }: { person: Person; data: AppData; products: Product[] }) {
  const lists = data.lists;
  const router = useRouter();
  // `saved` is what's currently stored; `values` is what's in the form. If they differ, there are unsaved edits.
  const [saved, setSaved] = useState<ProfileValues>(() => toProfileValues(person));
  const [values, setValues] = useState<ProfileValues>(saved);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [justSaved, setJustSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const hasChanges = JSON.stringify(values) !== JSON.stringify(saved);
  const today = toCalendarDate(new Date());
  const nextBirthday = nextYearly(person.birthday, today);
  const daysToBirthday = daysBetween(today, nextBirthday);

  function set<K extends keyof ProfileValues>(field: K, value: ProfileValues[K]) {
    setValues((v) => ({ ...v, [field]: value }));
    setJustSaved(false);
    if (errors[field as keyof ProfileErrors]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateProfile(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    updateAppData((d) => updatePerson(d, person.id, result.changes));
    // Show the tidied-up version (trimmed name and notes, age range cleared if a year was added).
    const tidied = toProfileValues({ ...person, ...result.changes });
    setSaved(tidied);
    setValues(tidied);
    setJustSaved(true);
  }

  function handleDelete() {
    updateAppData((d) => deletePerson(d, person.id));
    router.push("/people");
  }

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-semibold tracking-tight break-words">{saved.name}</h1>
        <p className="text-muted">
          {RELATIONSHIP_LABELS[person.relationship]} · Birthday {formatDayMonth(person.birthday, { withYear: true })}
        </p>
        <p className="mt-3 flex items-baseline gap-3">
          <span className="text-heading font-semibold text-accent tabular-nums">
            {daysToBirthday === 0 ? "Birthday today" : countdownText(daysToBirthday)}
          </span>
          <span className="text-small text-muted">
            {formatCalendarDate(nextBirthday)}
            {person.birthday.year !== undefined && ` · turns ${nextBirthday.year - person.birthday.year}`}
          </span>
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
        <section className="flex flex-col gap-7" aria-labelledby="basics-heading">
          <h2 id="basics-heading" className="font-mono text-small uppercase tracking-widest text-muted">
            Basics
          </h2>
          <Input
            label="Name"
            autoComplete="off"
            autoCapitalize="words"
            maxLength={MAX_NAME_LENGTH}
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            error={errors.name}
          />
          <BirthdayFields
            day={values.day}
            month={values.month}
            year={values.year}
            onChange={(field, value) => set(field, value)}
            errors={errors}
          />
          <RelationshipPicker
            value={values.relationship}
            onChange={(r) => set("relationship", r)}
            error={errors.relationship}
          />
        </section>

        <section className="flex flex-col gap-7" aria-labelledby="about-heading">
          <h2 id="about-heading" className="font-mono text-small uppercase tracking-widest text-muted">
            About them
          </h2>
          {/* Only ask for an age range when there's no birth year to work it out from. */}
          {values.year.trim() === "" && (
            <Select
              label="Age range (optional)"
              value={values.ageRange}
              onChange={(e) => set("ageRange", e.target.value)}
              error={errors.ageRange}
            >
              <option value="">Not sure</option>
              {AGE_RANGES.map((range) => (
                <option key={range} value={range}>
                  {AGE_RANGE_LABELS[range]}
                </option>
              ))}
            </Select>
          )}
          <InterestsField interests={values.interests} onChange={(list) => set("interests", list)} />
          <Textarea
            label="Notes"
            placeholder="e.g. wants to get into climbing, has a new puppy, prefers experiences to things"
            maxLength={MAX_NOTES_LENGTH}
            value={values.notes}
            onChange={(e) => set("notes", e.target.value)}
            error={errors.notes}
            hint="Anything that might help choose a gift."
          />
        </section>

        <div className="flex items-center gap-4">
          <Button type="submit" disabled={!hasChanges}>
            Save changes
          </Button>
          <p role="status" className="text-small text-muted">
            {justSaved ? "Saved" : hasChanges ? "Unsaved changes" : ""}
          </p>
        </div>
      </form>

      <PersonLists person={person} lists={lists} />

      <OccasionsSection person={person} lists={lists} />

      <SavedIdeas person={person} data={data} products={products} />

      <GiftHistory person={person} data={data} products={products} />

      <section className="flex flex-col gap-4 border-t border-line pt-8" aria-label="Delete">
        {confirmingDelete ? (
          <div className="flex flex-col gap-4" role="alertdialog" aria-labelledby="delete-question">
            <p id="delete-question" className="text-body">
              Delete {saved.name}? Their saved gift ideas, gift history and sent messages will be deleted too. This can&apos;t be
              undone.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setConfirmingDelete(false)} autoFocus>
                Cancel
              </Button>
              <Button onClick={handleDelete} className="bg-danger text-background hover:bg-danger/90">
                Delete
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="self-start cursor-pointer text-small text-danger hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Delete {saved.name}
          </button>
        )}
      </section>
    </div>
  );
}
