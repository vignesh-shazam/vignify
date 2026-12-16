import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";

type MobileHeaderBarProps = {
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: ReactNode;
};

export function MobileHeaderBar({
  title = "Vignify",
  onBack,
  backLabel = "Go back",
  rightSlot,
}: MobileHeaderBarProps) {
  return (
    <header className="vm-header-bar">
      {onBack ? (
        <button
          type="button"
          className="vm-icon-btn"
          onClick={onBack}
          aria-label={backLabel}
        >
          <ArrowLeft size={19} />
        </button>
      ) : (
        <span className="inline-flex items-center gap-2 font-extrabold tracking-tight">
          <VignifyLogo size={26} />
          <span className="text-base">{title}</span>
        </span>
      )}

      {onBack && (
        <span className="inline-flex items-center gap-2 text-sm font-bold tracking-wide">
          <VignifyLogo size={20} />
          <span>{title}</span>
        </span>
      )}

      <div className="flex min-w-[44px] items-center justify-end">
        {rightSlot}
      </div>
    </header>
  );
}
