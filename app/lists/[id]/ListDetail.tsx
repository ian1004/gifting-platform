"use client";
/*
  One list: who's in it (tick people in or out; saves straight away), its name and occasion
  (saved with a button), and deleting it.
*/
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { OccasionSelect } from "@/components/lists/OccasionSelect";
import { summariseOccasion } from "@/components/lists/occasionSummary";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { MAX_LIST_NAME_LENGTH, deleteList, setMembership, updateList, validateListName } from "@/lib/lists";
import { toCalendarDate } from "@/lib/occasions";
import { sortByName } from "@/lib/profile";
import type { CalendarOccasion, PeopleList } from "@/lib/types";
import type { AppData } from "@/lib/storage";
import { updateAppData, useAppData } from "@/lib/useAppData";

export function ListDetail({ id }: { id: string }) {
  const data = useAppData();
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const list = data.lists.find((l) => l.id === id);
  if (!list) {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="text-title font-semibold tracking-tight">Not found</h1>
        <p className="text-muted">This list isn&apos;t saved in this browser. It may have been deleted.</p>
        <ButtonLink href="/lists">See all lists</ButtonLink>
      </div>
    );
  }
  return <ListView key={list.id} list={list} data={data} />;
}

function ListView({ list, data }: { list: PeopleList; data: AppData }) {
  const router = useRouter();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const summary = list.occasion ? summariseOccasion(list.occasion, toCalendarDate(new Date())) : null;
  const people = sortByName(data.people);

  function handleDelete() {
    updateAppData((d) => deleteList(d, list.id));
    router.push("/lists");
  }

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-title font-semibold tracking-tight break-words">{list.name}</h1>
        {summary ? (
          <p className="text-muted">
            {summary.label}
            {summary.dateText ? (
              <>
                {" · "}
                {summary.dateText} ·{" "}
                <span className={summary.daysUntil !== null && summary.daysUntil <= 10 ? "text-accent" : ""}>
                  {summary.countdown}
                </span>
                {summary.approximate && <span className="block text-small">Expected date, may move by a day.</span>}
              </>
            ) : (
              " · date not known yet"
            )}
          </p>
        ) : (
          <p className="text-muted">Not tied to an occasion.</p>
        )}
      </header>

      <section className="flex flex-col gap-4" aria-labelledby="members-heading">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="members-heading" className="font-mono text-small uppercase tracking-widest text-muted">
            Who&apos;s in it
          </h2>
          {people.length > 0 && (
            <span className="text-small text-muted">
              {list.personIds.length} of {people.length}
            </span>
          )}
        </div>

        {people.length === 0 ? (
          <div className="flex flex-col items-start gap-4">
            <p className="text-muted">You haven&apos;t added anyone yet.</p>
            <ButtonLink href="/people/new">Add someone</ButtonLink>
          </div>
        ) : (
          <ul className="flex flex-col">
            {people.map((person) => {
              const inList = list.personIds.includes(person.id);
              return (
                <li key={person.id} className="border-t border-line last:border-b">
                  <label className="flex cursor-pointer items-center justify-between gap-4 px-1 py-3.5 hover:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-accent">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold">{person.name}</span>
                      <span className="text-small text-muted">{RELATIONSHIP_LABELS[person.relationship]}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={inList}
                      onChange={(e) => updateAppData((d) => setMembership(d, list.id, person.id, e.target.checked))}
                      className="size-5 shrink-0 cursor-pointer accent-accent"
                    />
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ListSettings list={list} lists={data.lists} />

      <section className="flex flex-col gap-4 border-t border-line pt-8" aria-label="Delete list">
        {confirmingDelete ? (
          <div className="flex flex-col gap-4" role="alertdialog" aria-labelledby="delete-list-question">
            <p id="delete-list-question">
              Delete the {list.name} list? The people in it won&apos;t be deleted.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setConfirmingDelete(false)} autoFocus>
                Cancel
              </Button>
              <Button onClick={handleDelete} className="bg-danger text-background hover:bg-danger/90">
                Delete list
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="self-start cursor-pointer text-small text-danger hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Delete this list
          </button>
        )}
      </section>
    </div>
  );
}

/** Rename the list or change its occasion. */
function ListSettings({ list, lists }: { list: PeopleList; lists: PeopleList[] }) {
  const [name, setName] = useState(list.name);
  const [occasion, setOccasion] = useState<CalendarOccasion | "">(list.occasion ?? "");
  const [error, setError] = useState<string>();
  const [justSaved, setJustSaved] = useState(false);
  const hasChanges = name.trim() !== list.name || occasion !== (list.occasion ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateListName(name, lists, list.id);
    if (problem) {
      setError(problem);
      return;
    }
    updateAppData((d) => updateList(d, list.id, { name, occasion: occasion || undefined }));
    setName(name.trim());
    setJustSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5" aria-labelledby="settings-heading">
      <h2 id="settings-heading" className="font-mono text-small uppercase tracking-widest text-muted">
        Settings
      </h2>
      <Input
        label="List name"
        maxLength={MAX_LIST_NAME_LENGTH}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError(undefined);
          setJustSaved(false);
        }}
        error={error}
      />
      <OccasionSelect
        value={occasion}
        onChange={(value) => {
          setOccasion(value);
          setJustSaved(false);
        }}
      />
      <div className="flex items-center gap-4">
        <Button type="submit" variant="secondary" disabled={!hasChanges}>
          Save settings
        </Button>
        <p role="status" className="text-small text-muted">
          {justSaved ? "Saved" : ""}
        </p>
      </div>
    </form>
  );
}
