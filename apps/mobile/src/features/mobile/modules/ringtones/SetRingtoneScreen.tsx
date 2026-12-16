import { useState } from "react";
import {
  AlarmClock,
  ArrowLeft,
  BellRing,
  Download,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import {
  RINGTONE_SET_GUIDES,
  evaluateRingtoneEntitlement,
  formatAudioDuration,
  type RingtoneDetailRecord,
  type SetRingtoneTarget,
} from "../../core/domain/ringtoneModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";

type SetRingtoneScreenProps = {
  ringtone: RingtoneDetailRecord;
  currentUserId?: string | null;
  onBack: () => void;
  onOpenDownload: (detail: RingtoneDetailRecord) => void;
};

export function SetRingtoneScreen({
  ringtone,
  currentUserId,
  onBack,
  onOpenDownload,
}: SetRingtoneScreenProps) {
  const [targetSlot, setTargetSlot] = useState<SetRingtoneTarget>("ringtone");
  const [expandedGuideId, setExpandedGuideId] = useState<string>("stock");

  const entitlement = evaluateRingtoneEntitlement({
    isFree: ringtone.isFree,
    priceInr: ringtone.priceInr,
    creatorId: ringtone.creatorId,
    currentUserId,
    isOwnedOrDownloaded:
      ringtone.isOwned || hasPaidLocalPurchase(ringtone.id),
  });

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Set Ringtone Instructions"
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Set Sound on Android
          </h1>
          <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
            Assign as Ringtone, Notification, or Alarm
          </p>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border p-3"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <div
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white"
          style={{ background: ringtone.accentGradient }}
        >
          <PhoneCall size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-extrabold">
            {ringtone.title}
          </strong>
          <span
            className="block text-xs"
            style={{ color: "var(--mobile-muted)" }}
          >
            {formatAudioDuration(ringtone.durationSeconds)} ·{" "}
            {ringtone.formatLabel} {ringtone.bitrateKbps} kbps
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold tracking-wide uppercase opacity-75">
          Target Sound Slot
        </span>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "ringtone", label: "Ringtone", Icon: PhoneCall },
              { id: "notification", label: "Alert", Icon: BellRing },
              { id: "alarm", label: "Alarm", Icon: AlarmClock },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = targetSlot === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setTargetSlot(id)}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-extrabold ${
                  active
                    ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                    : ""
                }`}
                style={
                  active
                    ? undefined
                    : {
                        background: "var(--mobile-surface)",
                        borderColor: "var(--mobile-border)",
                      }
                }
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs"
        style={{
          background: "var(--mobile-surface-raised)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" />
        <div className="space-y-1">
          <strong className="block font-extrabold">
            System Permission & Safety Check
          </strong>
          <p className="leading-relaxed opacity-85">
            Instead of requesting invasive Android{" "}
            <code>WRITE_SETTINGS</code> permissions, Vignify saves standard
            playable audio to Music/Vignify so you assign{" "}
            <strong>
              {targetSlot === "ringtone"
                ? "Phone Ringtone"
                : targetSlot === "notification"
                  ? "Notification Alert"
                  : "Alarm Sound"}
            </strong>{" "}
            directly in Android Settings.
          </p>
        </div>
      </div>

      <MobileButton
        type="button"
        variant="primary"
        fullWidth
        disabled={!entitlement.canDownloadDirect}
        leadingIcon={<Download size={16} />}
        onClick={() => onOpenDownload(ringtone)}
      >
        {entitlement.canDownloadDirect
          ? "Download Playable Track First"
          : entitlement.ctaLabel}
      </MobileButton>

      <div className="flex flex-col gap-2 pt-1">
        <h2 className="text-sm font-extrabold">Android Set Instructions</h2>

        {RINGTONE_SET_GUIDES.map((guide) => {
          const open = expandedGuideId === guide.id;
          return (
            <div
              key={guide.id}
              className="overflow-hidden rounded-2xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setExpandedGuideId(open ? "" : guide.id)}
                className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3.5 text-left"
              >
                <div className="min-w-0">
                  <strong className="block truncate text-xs font-extrabold">
                    {guide.oem}
                  </strong>
                  <span className="text-[10.5px] font-semibold text-[#c084fc]">
                    {guide.badge}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-bold text-[#c084fc]">
                  {open ? "Hide" : "Steps"}
                </span>
              </button>

              {open && (
                <div className="flex flex-col gap-2 border-t border-white/10 px-3.5 py-3 text-xs">
                  <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed opacity-90">
                    {guide.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  <p
                    className="rounded-xl bg-black/25 p-2 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {guide.permissionNote}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
