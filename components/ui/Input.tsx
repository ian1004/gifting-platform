import { useId, type ComponentProps } from "react";

type InputProps = ComponentProps<"input"> & {
  /** Text shown above the field. Always visible, so people know what to type. */
  label: string;
  /** Optional small text below the field, e.g. "Year is optional." */
  hint?: string;
};

export function Input({ label, hint, id, className = "", ...props }: InputProps) {
  // useId gives each field a unique id, which links the label (and hint) to the input
  // so screen readers announce them together.
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-small font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-describedby={hintId}
        className={
          "rounded-field border border-line bg-surface-raised px-3.5 py-3 text-body text-foreground " +
          "placeholder:text-muted outline-none transition-colors focus:border-accent " +
          className
        }
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-small text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
