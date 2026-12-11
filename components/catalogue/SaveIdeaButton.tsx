"use client";
/* "Save idea" / "Saved ✓" toggle for a product, for one person. Saves straight away. */
import { Button } from "@/components/ui/Button";
import { findProductIdea, removeIdea, saveProductIdea } from "@/lib/giftIdeas";
import { updateAppData, useAppData } from "@/lib/useAppData";

export function SaveIdeaButton({ personId, productId }: { personId: string; productId: string }) {
  const data = useAppData();
  const saved = data ? findProductIdea(data, personId, productId) : undefined;

  function toggle() {
    updateAppData((d) => {
      const existing = findProductIdea(d, personId, productId);
      return existing ? removeIdea(d, existing.id) : saveProductIdea(d, personId, productId);
    });
  }

  return (
    <Button
      variant={saved ? "primary" : "secondary"}
      className="px-4 py-2 text-small"
      // aria-pressed tells screen readers this is an on/off button, and whether it's on.
      aria-pressed={saved !== undefined}
      disabled={data === null}
      onClick={toggle}
    >
      {saved ? "Saved ✓" : "Save idea"}
    </Button>
  );
}
