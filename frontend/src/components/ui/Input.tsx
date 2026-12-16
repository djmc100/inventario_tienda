import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id;
  const errorId = error && inputId ? `${inputId}-error` : undefined;
  const baseClasses =
    "block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
  const stateClasses = error
    ? "border-red-300 bg-red-50 focus-visible:ring-red-500 focus:border-red-400"
    : "border-slate-200 bg-white focus-visible:ring-indigo-500 focus:border-indigo-400";
  const classes = [baseClasses, stateClasses, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={classes}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
