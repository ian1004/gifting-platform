type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  /** The question above the pills, e.g. "How do you know them?" */
  legend: string;
  /** Groups the radio buttons; must be unique on the page. */
  name: string;
  options: readonly Option<T>[];
  value: string;
  onChange: (value: T) => void;
  error?: string;
};

/**
 * Pick one of several options, shown as tappable pills.
 * Underneath they're real radio buttons (hidden), so keyboards and screen readers work normally.
 */
export function PillChoice<T extends string>({ legend, name, options, value, onChange, error }: Props<T>) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset aria-describedby={errorId}>
      <legend className="mb-3 text-small font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={
              "cursor-pointer rounded-full border border-line px-4 py-2 text-body transition-colors " +
              "hover:border-muted has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent " +
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            }
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-small text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
