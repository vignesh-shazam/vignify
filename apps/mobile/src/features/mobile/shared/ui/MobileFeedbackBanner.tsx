import {
  AlertCircle,
  CheckCircle2,
  Info,
  WifiOff,
} from "lucide-react";

export type BannerTone = "error" | "success" | "warning" | "info" | "offline";

export function MobileFeedbackBanner({
  tone,
  message,
}: {
  tone: BannerTone;
  message: string;
}) {
  const Icon =
    tone === "success"
      ? CheckCircle2
      : tone === "offline"
        ? WifiOff
        : tone === "info"
          ? Info
          : AlertCircle;

  return (
    <div
      className={`vm-banner is-${tone}`}
      role={tone === "error" || tone === "offline" ? "alert" : "status"}
    >
      <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
