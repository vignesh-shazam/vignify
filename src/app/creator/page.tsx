import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Eye,
  Image as ImageIcon,
  Plus,
  Sparkles,
} from "lucide-react";
import { customizationItems, formatPrice } from "@/lib/mock-data";

const creatorItems = customizationItems.slice(0, 4);
const statuses = ["Published", "Published", "In review", "Published"];

const stats = [
  { label: "Published content", value: "24", change: "+3 this month", Icon: ImageIcon },
  { label: "Profile views", value: "8.7K", change: "+12.8% this month", Icon: Eye },
  { label: "Downloads", value: "5.2K", change: "+8.4% this month", Icon: ArrowDownToLine },
  { label: "Featured items", value: "06", change: "Across 3 collections", Icon: Sparkles },
];

export default function CreatorPage() {
  return (
    <main className="v-web min-h-screen bg-[#090614] text-white">
      <div className="grid min-h-screen xl:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden border-r border-white/[0.08] bg-[#0c0916] px-5 py-7 xl:flex xl:flex-col">
          <Link href="/" className="mb-10 flex items-center gap-3" aria-label="Vignify home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c77dff] text-lg font-black text-[#100818]">
              V
            </span>
            <span className="text-xl font-bold tracking-tight">
              vignify<span className="text-[#c77dff]">.</span>
            </span>
          </Link>

          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/35 uppercase">
            CREATOR STUDIO
          </p>
          <nav aria-label="Creator navigation" className="grid gap-1.5">
            <Link
              href="/creator"
              aria-current="page"
              className="flex items-center gap-3 rounded-xl border border-[#c77dff]/20 bg-[#c77dff]/[0.11] px-3 py-3 text-sm font-medium text-[#d7a4ff]"
            >
              <ImageIcon size={17} />
              Overview
            </Link>
            <Link
              href="/creator/upload"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <Plus size={17} />
              Upload content
            </Link>
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/55 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <Eye size={17} />
              Public profile
            </Link>
          </nav>

          <div className="mt-auto rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
            <p className="text-sm font-semibold">Have a new idea?</p>
            <p className="mt-1 text-xs leading-5 text-white/45">
              Add your next creation to the community.
            </p>
            <Link
              href="/creator/upload"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c77dff] px-3 py-2.5 text-xs font-semibold text-[#100818] transition-colors hover:bg-[#d7a4ff]"
            >
              Upload content <ArrowUpRight size={14} />
            </Link>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="flex min-h-[72px] items-center justify-between border-b border-white/[0.08] px-5 sm:px-8">
            <div>
              <p className="text-xs text-white/40">Creator Studio</p>
              <h1 className="mt-1 text-lg font-semibold">Overview</h1>
            </div>
            <Link
              href="/creator/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-[#c77dff] px-4 py-2.5 text-sm font-semibold text-[#100818] transition-colors hover:bg-[#d7a4ff]"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Upload content</span>
              <span className="sm:hidden">Upload</span>
            </Link>
          </header>

          <div className="mx-auto max-w-[1480px] px-5 py-7 sm:px-8 sm:py-10">
            <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-[#c77dff] uppercase">
                  YOUR CREATOR SPACE
                </p>
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Create something <span className="text-[#c77dff]">great.</span>
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
                  Keep track of your content and see how the community connects with your work.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start rounded-full border border-[#c77dff]/20 bg-[#c77dff]/[0.07] px-3 py-1.5 text-xs text-[#d7a4ff] md:self-auto">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c77dff]" />
                Creator preview
              </div>
            </div>

            <div
              role="note"
              className="mb-6 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-xs leading-5 text-white/50"
            >
              Sample dashboard data from the local fixture catalog. Creator analytics and content status are illustrative only.
            </div>

            <section aria-label="Creator statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              {stats.map(({ label, value, change, Icon }) => (
                <article
                  key={label}
                  className="rounded-2xl border border-white/[0.08] bg-[#110d1b] p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-white/45">{label}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c77dff]/[0.1] text-[#c77dff]">
                      <Icon size={17} />
                    </span>
                  </div>
                  <p className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
                  <p className="mt-1 text-[11px] text-[#c99aff]">{change}</p>
                </article>
              ))}
            </section>

            <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#110d1b]">
              <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <h3 className="text-base font-semibold">Your content</h3>
                  <p className="mt-1 text-xs text-white/40">A sample view of recent marketplace items.</p>
                </div>
                <Link
                  href="/creator/upload"
                  className="inline-flex items-center gap-2 self-start text-xs font-medium text-[#d7a4ff] transition-colors hover:text-white sm:self-auto"
                >
                  Manage uploads <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {creatorItems.map((item, index) => (
                  <article
                    key={item.id}
                    className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 px-4 py-4 sm:grid-cols-[72px_minmax(0,1fr)_100px_100px] sm:gap-5 sm:px-6"
                  >
                    <Link
                      href={`/item/${item.id}`}
                      className="relative aspect-[4/5] overflow-hidden rounded-lg border border-white/10"
                    >
                      <Image src={item.image} alt="" fill sizes="72px" className="object-cover" />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/item/${item.id}`}
                        className="block truncate text-sm font-medium transition-colors hover:text-[#d7a4ff]"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 truncate text-xs text-white/40">
                        {item.category} · {item.style} · {formatPrice(item.price)}
                      </p>
                      <p className="mt-2 text-[10px] text-white/35 sm:hidden">
                        {statuses[index]} · Sample item
                      </p>
                    </div>
                    <span
                      className={`hidden w-fit rounded-full border px-2.5 py-1 text-[10px] font-medium sm:inline-flex ${
                        statuses[index] === "In review"
                          ? "border-amber-300/20 bg-amber-300/[0.07] text-amber-200"
                          : "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200"
                      }`}
                    >
                      {statuses[index]}
                    </span>
                    <span className="hidden text-right text-xs text-white/45 sm:block">
                      Sample item
                    </span>
                  </article>
                ))}
              </div>
            </section>

            <footer className="mt-8 border-t border-white/[0.08] pt-5 text-xs text-white/35">
              Vignify Creator Studio · Preview built with sample fixtures
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}
