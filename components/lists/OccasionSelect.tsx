import { Select } from "@/components/ui/Select";
import { CALENDAR_OCCASION_LABELS } from "@/lib/occasions";
import { CALENDAR_OCCASIONS, type CalendarOccasion } from "@/lib/types";

type Props = {
  value: CalendarOccasion | "";
  onChange: (value: CalendarOccasion | "") => void;
};

/** "Tied to an occasion" dropdown, with "No occasion" as the first choice. */
export function OccasionSelect({ value, onChange }: Props) {
  return (
    <Select
      label="Tied to an occasion (optional)"
      value={value}
      onChange={(e) => onChange(e.target.value as CalendarOccasion | "")}
    >
      <option value="">No occasion</option>
      {CALENDAR_OCCASIONS.map((o) => (
        <option key={o} value={o}>
          {CALENDAR_OCCASION_LABELS[o]}
        </option>
      ))}
    </Select>
  );
}
