"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SmokeBackground } from "@/components/ui/smoke-background";

const timeSlots = [
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:30 PM",
  "06:00 PM",
];

export default function DemoPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [date, setDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const canSubmit = useMemo(() => {
    return Boolean(fullName && email && phone && date && selectedSlot);
  }, [date, email, fullName, phone, selectedSlot]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitted(true);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#130607] text-white">
      <div className="absolute inset-0">
        <SmokeBackground smokeColor="#f97316" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(253,186,116,0.24),transparent_35%),radial-gradient(circle_at_88%_76%,rgba(248,113,113,0.2),transparent_42%),linear-gradient(180deg,rgba(19,6,7,0.4)_0%,rgba(19,6,7,0.85)_70%,#130607_100%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 md:px-10 lg:px-14">
        <header className="mb-8 flex items-center justify-between">
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-black text-amber-100 md:text-4xl">Schedule a Demo</h1>
          <Link href="/" className="rounded-full border border-amber-200/70 bg-[#341b14]/65 px-5 py-2 text-sm font-semibold text-amber-50 hover:bg-[#4a251b]">
            Back to Home
          </Link>
        </header>

        <main className="grid flex-1 gap-6 lg:grid-cols-5">
          <section className="rounded-3xl border border-amber-900/60 bg-[#1e0d0a]/80 p-6 lg:col-span-2">
            <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Demo Experience</p>
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-black leading-tight text-amber-100 md:text-5xl">
              Meet your AI Sales Qualifier in action.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-amber-50/90">
              Pick a date, lock a call slot, and get a guided walkthrough tailored to your lead workflow.
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-amber-700/40 bg-[#2c130d]/70 p-4">
                <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">What you will see</p>
                <p className="mt-2 text-base text-amber-50/95">Voice lead capture, qualification scoring, and multilingual handling in one dashboard.</p>
              </div>
              <div className="rounded-2xl border border-amber-700/40 bg-[#2c130d]/70 p-4">
                <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">Duration</p>
                <p className="mt-2 text-base text-amber-50/95">30-minute focused product call with Q&A.</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-amber-800/60 bg-[#1c0d0a]/85 p-6 lg:col-span-3">
            <h2 className="text-3xl font-bold text-amber-100 md:text-4xl">Book your slot</h2>
            <p className="mt-2 text-base text-amber-50/80">Choose your preferred time and share your contact details.</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="text-sm font-medium text-amber-100">
                  Full Name
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Your full name"
                    className="mt-2 w-full rounded-xl border border-amber-700/60 bg-[#2a140f] px-4 py-3 text-base text-amber-50 outline-none ring-0 placeholder:text-amber-100/45 focus:border-amber-300"
                  />
                </label>
                <label className="text-sm font-medium text-amber-100">
                  Work Email
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@company.com"
                    className="mt-2 w-full rounded-xl border border-amber-700/60 bg-[#2a140f] px-4 py-3 text-base text-amber-50 outline-none ring-0 placeholder:text-amber-100/45 focus:border-amber-300"
                  />
                </label>
                <label className="text-sm font-medium text-amber-100">
                  Phone Number
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-2 w-full rounded-xl border border-amber-700/60 bg-[#2a140f] px-4 py-3 text-base text-amber-50 outline-none ring-0 placeholder:text-amber-100/45 focus:border-amber-300"
                  />
                </label>
                <label className="text-sm font-medium text-amber-100">
                  Company
                  <input
                    type="text"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="Your company"
                    className="mt-2 w-full rounded-xl border border-amber-700/60 bg-[#2a140f] px-4 py-3 text-base text-amber-50 outline-none ring-0 placeholder:text-amber-100/45 focus:border-amber-300"
                  />
                </label>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="text-sm font-medium text-amber-100">
                  Select Date
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-amber-700/60 bg-[#2a140f] px-4 py-3 text-base text-amber-50 outline-none ring-0 focus:border-amber-300"
                  />
                </label>

                <div>
                  <p className="text-sm font-medium text-amber-100">Select Time Slot</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {timeSlots.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                          selectedSlot === slot
                            ? "border-amber-200 bg-amber-200 text-[#37190f]"
                            : "border-amber-700/60 bg-[#2a140f] text-amber-100 hover:border-amber-400"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full rounded-xl border border-amber-200/60 bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 px-6 py-4 text-lg font-extrabold text-[#2d1209] shadow-[0_16px_30px_rgba(251,146,60,0.35)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Confirm Demo Call
              </button>

              {submitted ? (
                <div className="rounded-xl border border-emerald-300/60 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                  Demo scheduled for {date} at {selectedSlot}. We will contact you on {phone} shortly.
                </div>
              ) : null}
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}
