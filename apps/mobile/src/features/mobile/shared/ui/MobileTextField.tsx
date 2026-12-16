import type { InputHTMLAttributes, ReactNode } from "react";

type MobileTextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  leadingIcon?: ReactNode;
  trailingAction?: ReactNode;
  errorText?: string | null;
  helperText?: string | null;
};

export function MobileTextField({
  label,
  leadingIcon,
  trailingAction,
  errorText,
  helperText,
  id,
  className = "",
  ...rest
}: MobileTextFieldProps) {
  const inputId = id ?? `vm-field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className={`vm-field ${className}`.trim()}>
      <label className="vm-field-label" htmlFor={inputId}>
        {label}
      </label>
      <div className={`vm-field-box${errorText ? " has-error" : ""}`}>
        {leadingIcon && (
          <span className="shrink-0 opacity-75" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(errorText) || undefined}
          className="vm-field-input"
          {...rest}
        />
        {trailingAction}
      </div>
      {errorText ? (
        <p className="text-[11.5px] font-medium text-rose-400" role="alert">
          {errorText}
        </p>
      ) : helperText ? (
        <p className="text-[11.5px] text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
}
