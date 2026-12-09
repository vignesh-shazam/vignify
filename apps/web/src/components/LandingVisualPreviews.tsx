import {
  Bell,
  Camera,
  Clock,
  Compass,
  Folder,
  Globe,
  Home,
  Mail,
  MessageSquare,
  Music,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

/**
 * Classic green Android mascot head icon for the hero marketplace pill badge.
 */
export function AndroidHeadIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Antennae */}
      <path
        d="M7.5 6.8L5.4 3.6M16.5 6.8L18.6 3.6"
        stroke="#a3e635"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Head dome */}
      <path
        d="M4.5 14.5C4.5 9.8 7.8 6.5 12 6.5C16.2 6.5 19.5 9.8 19.5 14.5V16.2C19.5 17 18.8 17.6 18 17.6H6C5.2 17.6 4.5 17 4.5 16.2V14.5Z"
        fill="#a3e635"
      />
      {/* Eyes */}
      <circle cx="9.2" cy="12.2" r="1.2" fill="#09071b" />
      <circle cx="14.8" cy="12.2" r="1.2" fill="#09071b" />
    </svg>
  );
}

/**
 * Bracketed 4-square icon matching the "Icons" category card in the mockup.
 */
export function BracketGridIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 3.5H5C3.9 3.5 3 4.4 3 5.5V7.5M17 3.5H19C20.1 3.5 21 4.4 21 5.5V7.5M3 16.5V18.5C3 19.6 3.9 20.5 5 20.5H7M21 16.5V18.5C21 19.6 20.1 20.5 19 20.5H17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="6.5" y="6.5" width="4.2" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13.3" y="6.5" width="4.2" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.7" />
      <rect x="6.5" y="13.3" width="4.2" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13.3" y="13.3" width="4.2" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

/**
 * Vector-sharp preview for "Minimal Icons Pack" in Trending Now.
 */
export function MinimalIconsPackArtwork() {
  const icons = [
    { Icon: Mail, tone: "border-cyan-400/55 text-cyan-300 bg-cyan-500/10" },
    { Icon: Clock, tone: "border-sky-400/55 text-sky-300 bg-sky-500/10" },
    { Icon: Camera, tone: "border-indigo-400/55 text-indigo-300 bg-indigo-500/10" },
    { Icon: Compass, tone: "border-cyan-400/55 text-cyan-300 bg-cyan-500/10" },
    { Icon: Music, tone: "border-purple-400/55 text-purple-300 bg-purple-500/10" },
    { Icon: Home, tone: "border-sky-400/55 text-sky-300 bg-sky-500/10" },
    { Icon: MessageSquare, tone: "border-cyan-400/55 text-cyan-300 bg-cyan-500/10" },
    { Icon: Globe, tone: "border-indigo-400/55 text-indigo-300 bg-indigo-500/10" },
    { Icon: Folder, tone: "border-teal-400/55 text-teal-300 bg-teal-500/10" },
    { Icon: Settings, tone: "border-purple-400/55 text-purple-300 bg-purple-500/10" },
  ];

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_0%,rgba(34,211,238,0.16),transparent_65%),linear-gradient(160deg,#080c24_0%,#050714_100%)] p-3"
      aria-hidden="true"
    >
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {icons.map(({ Icon, tone }, idx) => (
          <span
            key={idx}
            className={`grid h-6 w-6 place-items-center rounded-lg border shadow-[0_0_10px_rgba(34,211,238,0.16)] transition-transform duration-300 group-hover:scale-105 ${tone}`}
          >
            <Icon size={12} strokeWidth={1.9} />
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Vector-sharp preview for "Minimal Icons" in Featured Collections.
 */
export function MinimalIconsCollectionArtwork() {
  const tiles = [
    { Icon: Compass, tone: "from-sky-500/35 to-cyan-500/20 border-cyan-400/60 text-cyan-200" },
    { Icon: Home, tone: "from-blue-500/35 to-indigo-500/20 border-sky-400/60 text-sky-200" },
    { Icon: ShieldCheck, tone: "from-cyan-500/30 to-teal-500/20 border-teal-300/60 text-teal-200" },
    { Icon: Bell, tone: "from-indigo-500/35 to-purple-500/25 border-indigo-400/55 text-indigo-200" },
    { Icon: Sparkles, tone: "from-purple-500/35 to-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-200" },
    { Icon: Settings, tone: "from-cyan-500/30 to-blue-600/25 border-cyan-400/55 text-cyan-200" },
  ];

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.22),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(168,85,247,0.22),transparent_60%),linear-gradient(155deg,#081433_0%,#090a22_100%)] p-4"
      aria-hidden="true"
    >
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map(({ Icon, tone }, idx) => (
          <span
            key={idx}
            className={`grid h-10 w-10 place-items-center rounded-xl border bg-gradient-to-br shadow-[0_8px_18px_rgba(0,0,0,0.45),0_0_16px_rgba(34,211,238,0.16)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${tone}`}
          >
            <Icon size={18} strokeWidth={1.85} />
          </span>
        ))}
      </div>
    </div>
  );
}
