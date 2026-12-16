import type { ReactNode } from "react";
import { AlertTriangle, RefreshCw, Sparkles, WifiOff } from "lucide-react";
import { MobileButton } from "./MobileButton.tsx";

type MobileStatusViewProps = {
  kind: "loading" | "empty" | "offline" | "timeout" | "error";
  title: string;
  description: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  customIcon?: ReactNode;
};

export function MobileStatusView({
  kind,
  title,
  description,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  customIcon,
}: MobileStatusViewProps) {
  const Icon =
    kind === "offline"
      ? WifiOff
      : kind === "empty"
        ? Sparkles
        : AlertTriangle;

  return (
    <section
      className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-10 text-center"
      role={kind === "error" || kind === "offline" ? "alert" : "status"}
    >
      <div className="grid h-14 w-14 place-items-center rounded-2xl border border-purple-400/30 bg-purple-500/15 text-[#c084fc]">
        {customIcon ?? <Icon size={26} aria-hidden="true" />}
      </div>
      <div className="max-w-xs space-y-1.5">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        <p className="text-xs leading-relaxed opacity-80">{description}</p>
      </div>
      {(primaryActionLabel || secondaryActionLabel) && (
        <div className="flex w-full max-w-xs flex-col gap-2.5 pt-1">
          {primaryActionLabel && onPrimaryAction && (
            <MobileButton
              type="button"
              variant="primary"
              fullWidth
              leadingIcon={<RefreshCw size={15} aria-hidden="true" />}
              onClick={onPrimaryAction}
            >
              {primaryActionLabel}
            </MobileButton>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <MobileButton
              type="button"
              variant="secondary"
              fullWidth
              onClick={onSecondaryAction}
            >
              {secondaryActionLabel}
            </MobileButton>
          )}
        </div>
      )}
    </section>
  );
}
