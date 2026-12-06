import { PillChoice } from "@/components/ui/PillChoice";
import { RELATIONSHIP_LABELS } from "@/lib/labels";
import { RELATIONSHIPS, type Relationship } from "@/lib/types";

const OPTIONS = RELATIONSHIPS.map((r) => ({ value: r, label: RELATIONSHIP_LABELS[r] }));

type Props = {
  value: string;
  onChange: (value: Relationship) => void;
  error?: string;
};

/** "How do you know them?" as tappable pills. Used by quick-add and the profile. */
export function RelationshipPicker({ value, onChange, error }: Props) {
  return (
    <PillChoice
      legend="How do you know them?"
      name="relationship"
      options={OPTIONS}
      value={value}
      onChange={onChange}
      error={error}
    />
  );
}
