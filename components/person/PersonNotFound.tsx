import { ButtonLink } from "@/components/ui/Button";

/** Shown when a page's person ID isn't in this browser's saved data. */
export function PersonNotFound() {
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
