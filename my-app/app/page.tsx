import Link from "next/link";
import { SmokeBackground } from "@/components/ui/smoke-background";

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#130607] text-white">
      <section className="relative flex min-h-screen w-full items-center overflow-hidden">
        <div className="absolute inset-0">
          <SmokeBackground smokeColor="#ef4444" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(254,202,202,0.24),transparent_34%),radial-gradient(circle_at_86%_78%,rgba(248,113,113,0.18),transparent_38%),linear-gradient(180deg,rgba(19,6,7,0.32)_0%,rgba(19,6,7,0.84)_67%,#130607_100%)]" />

        <div className="relative z-10 w-full px-6 py-12 md:px-14 md:py-16 lg:px-20">
          <div className="mb-6 inline-flex rounded-full border border-red-500/60 bg-[#2a0d10]/70 px-5 py-2 text-sm font-semibold tracking-wide text-red-100 backdrop-blur-md">
            MULTILINGUAL AI SALES QUALIFICATION
          </div>
          <h1 className="font-[family-name:var(--font-heading)] max-w-5xl bg-gradient-to-r from-rose-100 via-red-300 to-red-700 bg-clip-text text-6xl font-black leading-[0.95] tracking-tight text-transparent md:text-8xl">
            LEAD SAARTHI
          </h1>
          <p className="mt-5 max-w-4xl text-xl leading-relaxed text-rose-50/95 md:text-3xl">
            Your multilingual AI assistant for sales lead qualification. Capture buyer intent, timeline, authority, and need through natural voice conversations.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/trial"
              className="inline-flex items-center justify-center rounded-full border border-rose-300/70 bg-gradient-to-r from-red-600 via-red-500 to-rose-500 px-8 py-4 text-lg font-extrabold text-white shadow-[0_14px_30px_rgba(239,68,68,0.35)] transition hover:scale-[1.02]"
            >
              Start Free Trial
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center rounded-full border border-rose-200/70 bg-[#2f1213]/55 px-8 py-4 text-lg font-bold text-rose-100 backdrop-blur-md transition hover:bg-[#452021]/65"
            >
              Start a Demo Call
            </Link>
          </div>

          <div className="mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-red-900/70 bg-[#1b0b0c]/70 p-5 backdrop-blur-sm">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-300">Response Time</p>
              <p className="mt-2 text-4xl font-extrabold text-rose-100">&lt; 2s</p>
            </div>
            <div className="rounded-2xl border border-red-900/70 bg-[#1b0b0c]/70 p-5 backdrop-blur-sm">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-300">Language Coverage</p>
              <p className="mt-2 text-4xl font-extrabold text-rose-100">9+</p>
            </div>
            <div className="rounded-2xl border border-red-900/70 bg-[#1b0b0c]/70 p-5 backdrop-blur-sm">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-300">Qualification View</p>
              <p className="mt-2 text-4xl font-extrabold text-rose-100">Live</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
