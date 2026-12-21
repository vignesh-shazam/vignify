import type { ReactNode } from "react";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";

type MobileHeaderBarProps = {
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: ReactNode;
};

export function MobileHeaderBar({
  title = "Vignify",
  rightSlot,
}: MobileHeaderBarProps) {
  return (
    <header className="vm-header-bar">
      <span className="inline-flex items-center gap-2 font-extrabold tracking-tight">
        <VignifyLogo size={22} />
        <h1 className="vignify-screen-title">{title}</h1>
      </span>

      <div className="flex min-w-[44px] items-center justify-end">
        {rightSlot}
      </div>
    </header>
  );
}
