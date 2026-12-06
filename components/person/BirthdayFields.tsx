import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { MONTH_NAMES } from "@/lib/dates";

type Props = {
  day: string;
  month: string;
  year: string;
  onChange: (field: "day" | "month" | "year", value: string) => void;
  errors: { day?: string; month?: string; year?: string };
  /** Heading above the fields. Defaults to "Birthday". */
  legend?: string;
  yearLabel?: string;
  yearHint?: string;
};

/** Day + month, then a year. Used for birthdays (quick-add, profile) and other occasions. */
export function BirthdayFields({
  day,
  month,
  year,
  onChange,
  errors,
  legend = "Birthday",
  yearLabel = "Year (optional)",
  yearHint = "Helps with age-appropriate gift ideas.",
}: Props) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-small font-medium">{legend}</legend>
      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3">
        <Input
          label="Day"
          inputMode="numeric"
          placeholder="12"
          maxLength={2}
          value={day}
          // Only keep digits, so letters can't be typed in.
          onChange={(e) => onChange("day", e.target.value.replace(/\D/g, ""))}
          error={errors.day}
        />
        <Select label="Month" value={month} onChange={(e) => onChange("month", e.target.value)} error={errors.month}>
          <option value="" disabled>
            Choose…
          </option>
          {MONTH_NAMES.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </Select>
      </div>
      <Input
        label={yearLabel}
        inputMode="numeric"
        placeholder="e.g. 1996"
        maxLength={4}
        value={year}
        onChange={(e) => onChange("year", e.target.value.replace(/\D/g, ""))}
        error={errors.year}
        hint={errors.year ? undefined : yearHint}
      />
    </fieldset>
  );
}
