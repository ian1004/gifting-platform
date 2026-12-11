"use client";
/* Placeholder for the Wish screen until the message writer is built (Phase 3). */
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAppData } from "@/lib/useAppData";

const COPY = {
  wish: {
    heading: (name: string) => `A message for ${name}`,
    body: "Soon you'll get a personal message written for them, in the tone you choose, ready to send on WhatsApp.",
    phase: "Message writer · coming in Phase 3",
  },
};

export function ComingSoon({ personId, kind }: { personId: string; kind: "wish" }) {
  const data = useAppData();
  if (data === null) return <div className="min-h-40" aria-busy="true" />;

  const person = data.people.find((p) => p.id === personId);
  const copy = COPY[kind];

  return (
    <Card className="flex flex-col items-start gap-4">
      <p className="font-mono text-small uppercase tracking-widest text-muted">{copy.phase}</p>
      <h1 className="text-title font-semibold tracking-tight">{copy.heading(person?.name ?? "them")}</h1>
      <p className="text-muted">{copy.body}</p>
      {person && (
        <ButtonLink href={`/people/${person.id}`} variant="secondary" className="mt-2">
          Add interests for better ideas
        </ButtonLink>
      )}
    </Card>
  );
}
