import { useId, type ComponentProps } from "react";
import { fieldClasses } from "./Input";

type SelectProps = ComponentProps<"select"> & {
  label: string;
  error?: string;
};

/** A dropdown with a label, styled to match Input. Put <option> elements inside it. */
export function Select({ label, error, id, className = "", children, ...props }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = error ? `${selectId}-error` : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={selectId} className="text-small font-medium">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={`${fieldClasses} cursor-pointer ${error ? "border-danger" : "border-line"} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="text-small text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
