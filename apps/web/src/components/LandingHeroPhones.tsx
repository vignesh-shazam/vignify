"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BatteryFull,
  Camera,
  CloudSun,
  Compass,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Music2,
  Palette,
  Pause,
  Phone,
  Play,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Wifi,
} from "lucide-react";

type LivePhoneClock = {
  time: string;
  date: string;
  tz: string;
  hourDeg: number;
  minuteDeg: number;
  secondDeg: number;
};

function readLocalPhoneClock(): LivePhoneClock {
  const now = new Date();
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const date = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(now);

  const tzPart = new Intl.DateTimeFormat(undefined, {
    timeZoneName: "short",
  })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")?.value;

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  return {
    time,
    date,
    tz: tzPart ?? "",
    hourDeg: ((hours % 12) + minutes / 60) * 30,
    minuteDeg: (minutes + seconds / 60) * 6,
    secondDeg: seconds * 6,
  };
}

export function LandingHeroPhones() {
  const [activePhone, setActivePhone] = useState<"left" | "center" | "right" | null>(
    null,
  );
  const [musicPlaying, setMusicPlaying] = useState(true);
  const [clock, setClock] = useState<LivePhoneClock | null>(null);

  useEffect(() => {
    const syncClock = () => setClock(readLocalPhoneClock());
    syncClock();
    const timer = window.setInterval(syncClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const displayTime = clock?.time ?? "10:08";
  const displayDate = clock
    ? clock.tz
      ? `${clock.date} • ${clock.tz}`
      : clock.date
    : "Wed, Jan 29";
  const hourDeg = clock?.hourDeg ?? -48;
  const minuteDeg = clock?.minuteDeg ?? 58;
  const secondDeg = clock?.secondDeg ?? 180;

  return (
    <div
      className="v-hero-stage"
      aria-label="Interactive Android customization previews"
    >
      {/* Glowing Neon Cyan + Magenta Circular Halo Ring */}
      <div className="v-hero-halo" aria-hidden="true">
        <div className="v-hero-halo__ring" />
        <div className="v-hero-halo__sweep" />
        <div className="v-hero-halo__floor-glow" />
      </div>

      <div className="v-phones-group">
        {/* LEFT PHONE — Dark Cyber Theme Preview */}
        <div
          className={`v-phone v-phone--left${activePhone === "left" ? " is-focused" : ""}`}
          onMouseEnter={() => setActivePhone("left")}
          onMouseLeave={() => setActivePhone(null)}
        >
          <div className="v-phone__bezel">
            <div className="v-phone__flash" aria-hidden="true" />
            <div className="v-phone__screen v-phone__screen--left">
              <Image
                src="/images/landing/cyber-phone-art.jpg"
                alt="Cyber dark theme phone preview"
                fill
                sizes="190px"
                className="object-cover opacity-85"
                priority
              />
              <div className="v-phone__scrim" />

              {/* Status Bar */}
              <div className="v-phone__statusbar">
                <span suppressHydrationWarning>{displayTime}</span>
                <span className="v-phone__notch-mini" />
                <span className="flex items-center gap-0.5">
                  <Wifi size={8} />
                  <BatteryFull size={9} />
                </span>
              </div>

              {/* Top Widget Bar */}
              <div className="relative z-10 mt-1 px-2">
                <div className="rounded-lg border border-purple-400/30 bg-[#120b2e]/80 px-2 py-1 backdrop-blur-md">
                  <div className="flex items-center justify-between text-[7px] font-semibold text-purple-200">
                    <span>Widgets</span>
                    <span className="text-cyan-300">AMOLED</span>
                  </div>
                </div>
              </div>

              {/* 3 Mini Theme Chips */}
              <div className="relative z-10 mt-1.5 grid grid-cols-3 gap-1 px-2">
                {[
                  { label: "Themes", Icon: Palette, bg: "from-fuchsia-500/80 to-purple-700/80" },
                  { label: "Clock", Icon: Layers, bg: "from-violet-500/80 to-indigo-700/80" },
                  { label: "Gallery", Icon: ImageIcon, bg: "from-cyan-500/80 to-blue-700/80" },
                ].map(({ label, Icon, bg }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-0.5 rounded-lg border border-white/15 bg-black/40 py-1 backdrop-blur-sm"
                  >
                    <span className={`grid h-4 w-4 place-items-center rounded-md bg-gradient-to-br ${bg} text-white`}>
                      <Icon size={8} />
                    </span>
                    <span className="text-[6px] text-slate-200">{label}</span>
                  </div>
                ))}
              </div>

              {/* Bottom Dock */}
              <div className="relative z-10 mt-auto p-1.5">
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/15 bg-black/55 p-1.5 backdrop-blur-md">
                  {[
                    { Icon: Palette, bg: "bg-fuchsia-500/85" },
                    { Icon: Compass, bg: "bg-cyan-500/85" },
                    { Icon: Layers, bg: "bg-indigo-500/85" },
                    { Icon: Camera, bg: "bg-purple-500/85" },
                  ].map(({ Icon, bg }, idx) => (
                    <span
                      key={idx}
                      className={`grid h-5 w-full place-items-center rounded-md ${bg} text-white shadow`}
                    >
                      <Icon size={9} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <span className="v-phone__shadow" aria-hidden="true" />
        </div>

        {/* CENTER HERO PHONE — 10:08 Wed, Jan 29 + Sunset Peaks + Themes/Wallpapers/Widgets */}
        <div
          className={`v-phone v-phone--center${activePhone === "center" ? " is-focused" : ""}`}
          onMouseEnter={() => setActivePhone("center")}
          onMouseLeave={() => setActivePhone(null)}
        >
          <div className="v-phone__bezel v-phone__bezel--center">
            <div className="v-phone__flash" aria-hidden="true" />
            <div className="v-phone__screen v-phone__screen--center">
              <Image
                src="/images/landing/sunset-peaks.jpg"
                alt="Aurora Sunset Peaks wallpaper preview"
                fill
                sizes="230px"
                className="object-cover"
                priority
              />
              <div className="v-phone__center-scrim" />

              {/* Status Bar */}
              <div className="v-phone__statusbar v-phone__statusbar--center">
                <span suppressHydrationWarning>{displayTime}</span>
                <span className="v-phone__dynamic-island" />
                <span className="flex items-center gap-1">
                  <Wifi size={9} />
                  <BatteryFull size={10} />
                </span>
              </div>

              {/* Lock/Home Clock */}
              <div className="relative z-10 mt-3 text-center">
                <div
                  suppressHydrationWarning
                  className="text-[30px] font-light leading-none tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)]"
                >
                  {displayTime}
                </div>
                <div
                  suppressHydrationWarning
                  className="mt-1 text-[9.5px] font-medium text-white/90 drop-shadow"
                >
                  {displayDate}
                </div>
              </div>

              {/* 3 Interactive Feature Tiles */}
              <div className="relative z-10 mt-auto space-y-2 px-2.5 pb-2.5">
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    {
                      label: "Themes",
                      href: "/explore/themes",
                      Icon: Palette,
                      grad: "from-[#a855f7]/90 to-[#7e22ce]/90",
                    },
                    {
                      label: "Wallpapers",
                      href: "/explore/wallpapers",
                      Icon: ImageIcon,
                      grad: "from-[#d946ef]/90 to-[#9333ea]/90",
                    },
                    {
                      label: "Widgets",
                      href: "/explore/widgets",
                      Icon: Layers,
                      grad: "from-[#38bdf8]/90 to-[#6366f1]/90",
                    },
                  ].map(({ label, href, Icon, grad }) => (
                    <Link
                      key={label}
                      href={href}
                      className="v-phone-tile group flex flex-col items-center gap-1 rounded-xl border border-white/25 bg-[#120b2d]/65 p-1.5 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-cyan-300/75 hover:bg-[#1e1248]/85 active:scale-90"
                    >
                      <span
                        className={`grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br ${grad} text-white shadow-[0_4px_12px_rgba(168,85,247,0.45)]`}
                      >
                        <Icon size={13} />
                      </span>
                      <span className="text-[7px] font-semibold text-white">
                        {label}
                      </span>
                    </Link>
                  ))}
                </div>

                {/* Bottom 4-Icon Glass Dock */}
                <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-white/20 bg-[#0d0822]/75 p-1.5 backdrop-blur-md">
                  {[
                    { label: "Phone", Icon: Phone, href: "/explore/setups", bg: "from-cyan-400 to-blue-600" },
                    { label: "Messages", Icon: MessageSquare, href: "/about", bg: "from-fuchsia-500 to-purple-600" },
                    { label: "Browser", Icon: Compass, href: "/explore/themes", bg: "from-violet-500 to-indigo-600" },
                    { label: "Gallery", Icon: ImageIcon, href: "/explore/wallpapers", bg: "from-pink-500 to-purple-700" },
                  ].map(({ label, Icon, href, bg }) => (
                    <Link
                      key={label}
                      href={href}
                      title={label}
                      className="flex flex-col items-center gap-0.5 transition hover:scale-105 active:scale-90"
                    >
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br ${bg} text-white shadow-sm`}
                      >
                        <Icon size={11} />
                      </span>
                      <span className="text-[5.5px] font-medium text-white/80">
                        {label}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <span className="v-phone__shadow v-phone__shadow--center" aria-hidden="true" />
        </div>

        {/* RIGHT PHONE — Analog Clock, Weather 22°C, Music Player & Widgets */}
        <div
          className={`v-phone v-phone--right${activePhone === "right" ? " is-focused" : ""}`}
          onMouseEnter={() => setActivePhone("right")}
          onMouseLeave={() => setActivePhone(null)}
        >
          <div className="v-phone__bezel">
            <div className="v-phone__flash" aria-hidden="true" />
            <div className="v-phone__screen v-phone__screen--right">
              <div className="v-phone__statusbar">
                <span suppressHydrationWarning>{displayTime}</span>
                <span className="v-phone__notch-mini" />
                <span className="flex items-center gap-0.5">
                  <Wifi size={8} />
                  <BatteryFull size={9} />
                </span>
              </div>

              <div className="relative z-10 flex flex-1 flex-col gap-1.5 px-2 pb-1.5 pt-1">
                {/* Analog Clock + Weather Row */}
                <div className="grid grid-cols-2 gap-1.5">
                  {/* Analog Purple Neon Clock */}
                  <div className="flex aspect-square items-center justify-center rounded-xl border border-purple-400/35 bg-[#1b0e3f]/80 p-1 shadow-inner">
                    <div className="relative grid h-12 w-12 place-items-center rounded-full border border-fuchsia-400/60 bg-[radial-gradient(circle,rgba(168,85,247,0.35),rgba(13,8,34,0.9))] shadow-[0_0_12px_rgba(217,70,239,0.45)]">
                      <span className="h-1 w-1 rounded-full bg-white" />
                      <span
                        className="v-clock-hour"
                        style={{ transform: `translateX(-50%) rotate(${hourDeg}deg)` }}
                      />
                      <span
                        className="v-clock-minute"
                        style={{ transform: `translateX(-50%) rotate(${minuteDeg}deg)` }}
                      />
                      <span
                        className="v-clock-second"
                        style={{ transform: `translateX(-50%) rotate(${secondDeg}deg)` }}
                      />
                    </div>
                  </div>

                  {/* Weather 22°C Clear */}
                  <div className="flex flex-col items-center justify-center rounded-xl border border-cyan-400/30 bg-[#13143c]/85 p-1 text-center">
                    <CloudSun size={14} className="text-amber-300" />
                    <span className="mt-0.5 text-[11px] font-bold leading-none text-white">
                      22°C
                    </span>
                    <span className="text-[6.5px] text-cyan-200/80">Clear</span>
                  </div>
                </div>

                {/* Music Player Bar */}
                <div className="rounded-xl border border-purple-400/30 bg-[#160f36]/85 p-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="grid h-4 w-4 shrink-0 place-items-center rounded-md bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white">
                        <Music2 size={8} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[6.5px] font-bold text-white">
                          Midnight Pulse
                        </p>
                        <div className="mt-0.5 flex items-end gap-0.5 h-2">
                          {[0, 1, 2, 3, 4].map((bar) => (
                            <span
                              key={bar}
                              className={`w-0.5 rounded-full bg-cyan-300 ${
                                musicPlaying ? "v-eq-bar" : "h-1 opacity-50"
                              }`}
                              style={{ animationDelay: `${bar * 120}ms` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-white/85">
                      <SkipBack size={8} />
                      <button
                        type="button"
                        onClick={() => setMusicPlaying((p) => !p)}
                        aria-label={musicPlaying ? "Pause widget" : "Play widget"}
                        className="grid h-4 w-4 place-items-center rounded-full bg-purple-500/80 text-white transition active:scale-90"
                      >
                        {musicPlaying ? <Pause size={7} /> : <Play size={7} />}
                      </button>
                      <SkipForward size={8} />
                    </div>
                  </div>
                </div>

                {/* Quick Controls Row */}
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-indigo-400/25 bg-[#120d30]/80 p-1">
                  {[
                    "bg-purple-500",
                    "bg-cyan-400",
                    "bg-fuchsia-500",
                    "bg-indigo-400",
                  ].map((dot, idx) => (
                    <span
                      key={idx}
                      className="flex h-3.5 items-center justify-center rounded-md bg-white/10"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                    </span>
                  ))}
                </div>

                {/* App Icons Grid */}
                <div className="mt-auto grid grid-cols-4 gap-1">
                  {[
                    { Icon: Palette, bg: "from-fuchsia-500 to-purple-700" },
                    { Icon: ImageIcon, bg: "from-violet-500 to-indigo-700" },
                    { Icon: SlidersHorizontal, bg: "from-cyan-400 to-blue-600" },
                    { Icon: Settings, bg: "from-pink-500 to-rose-600" },
                    { Icon: Compass, bg: "from-indigo-500 to-purple-700" },
                    { Icon: Layers, bg: "from-sky-400 to-cyan-600" },
                    { Icon: Music2, bg: "from-purple-500 to-pink-600" },
                    { Icon: Camera, bg: "from-blue-500 to-indigo-700" },
                  ].map(({ Icon, bg }, idx) => (
                    <span
                      key={idx}
                      className={`grid h-5 place-items-center rounded-md bg-gradient-to-br ${bg} text-white shadow`}
                    >
                      <Icon size={9} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <span className="v-phone__shadow" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
