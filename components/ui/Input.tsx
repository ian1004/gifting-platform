import { useId, type ComponentProps } from "react";

type InputProps = ComponentProps<"input"> & {
  /** Text shown above the field. Always visible, so people know what to type. */
  label: string;
  /** Optional small text below the field, e.g. "Year is optional." */
  hint?: string;
  /** If set, the field is marked as wrong and this message is shown under it. */
  error?: string;
};

export const fieldClasses =
  "w-full rounded-field border bg-surface-raised px-3.5 py-3 text-body text-foreground " +
  "placeholder:text-muted outline-none transition-colors focus:border-accent";

export function Input({ label, hint, error, id, className = "", ...props }: InputProps) {
  // useId gives each field a unique id, which links the label, hint and error to the input
  // so screen readers announce them together.
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={inputId} className="text-small font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={`${fieldClasses} ${error ? "border-danger" : "border-line"} ${className}`}
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-small text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
