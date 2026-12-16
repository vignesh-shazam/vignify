import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type MobileButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type MobileButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: MobileButtonVariant;
  busy?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

export function MobileButton({
  variant = "primary",
  busy = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  disabled,
  className = "",
  children,
  ...rest
}: MobileButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`vm-btn vm-btn-${variant} ${fullWidth ? "w-full" : ""} ${className}`.trim()}
    >
      {busy ? <Loader2 size={17} className="vm-spin" aria-hidden="true" /> : leadingIcon}
      <span>{children}</span>
      {!busy && trailingIcon}
    </button>
  );
}
