"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";

export default function AdminUnauthorizedPage() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080f1a] px-6 py-16 text-white">
      <section className="w-full max-w-md rounded-2xl border border-rose-400/25 bg-[#0e1726]/90 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
          <ShieldAlert size={28} aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
          403 · Access Restricted
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Administrator access required
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-300">
          Your signed-in account does not have Vignify administrator privileges
          (<code className="text-cyan-300">app_metadata.role = &quot;admin&quot;</code>).
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500/90 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
          >
            <LogOut size={16} aria-hidden="true" />
            {signingOut ? "Signing out..." : "Sign out & switch account"}
          </button>

          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to login
          </Link>
        </div>
      </section>
    </main>
  );
}
