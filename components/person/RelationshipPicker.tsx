import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { RELATIONSHIPS } from "@/lib/types";

type Props = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

/** "How do you know them?" as tappable pills. Used by quick-add and the profile. */
export function RelationshipPicker({ value, onChange, error }: Props) {
  return (
    <fieldset aria-describedby={error ? "relationship-error" : undefined}>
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
              checked={value === r}
              onChange={() => onChange(r)}
              className="sr-only"
            />
            {RELATIONSHIP_LABELS[r]}
          </label>
        ))}
      </div>
      {error && (
        <p id="relationship-error" className="mt-2 text-small text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
