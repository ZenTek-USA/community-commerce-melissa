"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Trophy } from "lucide-react";
import {
  CARDINAL_CHRISTMAS_VOTE_CATEGORIES,
  CARDINAL_CHRISTMAS_VOTE_CONTESTANTS,
  type CardinalChristmasVoteCategoryKey,
} from "@/lib/cardinal-christmas-vote";

type VoteFormState = {
  name: string;
  company: string;
  email: string;
  phone: string;
} & Record<CardinalChristmasVoteCategoryKey, string>;

const emptyForm: VoteFormState = {
  name: "",
  company: "",
  email: "",
  phone: "",
  favoriteDisplay: "",
  christmasHumorAward: "",
  bestIncorporationIntoBusiness: "",
  bestChristmasTheme: "",
};

export default function CardinalChristmasVoteForm() {
  const [form, setForm] = useState<VoteFormState>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  const inputClass =
    "w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-600 focus:bg-white transition";
  const labelTextClass = "block text-xs font-bold text-slate-700 uppercase tracking-wider";
  const checkCardClass = (checked: boolean) =>
    `flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition ${
      checked
        ? "bg-red-50 border-red-600 text-slate-900 shadow-xs"
        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
    }`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await fetch("/api/events/cardinal-christmas/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not submit your vote.");
        setBusy(false);
        return;
      }
      setSubmittedMessage(
        data.message || "Thank you! Your Cardinal Christmas votes have been recorded.",
      );
    } catch {
      setError("Network error while submitting your vote. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (submittedMessage) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white shadow-sm p-6 sm:p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-red-600">
            SHOP LOCAL • FIND THE CARDINALS • CELEBRATE MELISSA
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-outfit uppercase text-slate-900">
            Votes recorded
          </h2>
          <p className="text-sm max-w-lg mx-auto leading-relaxed text-slate-600">{submittedMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-2 border-b border-slate-200/70 pb-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-red-600">
          <Trophy className="w-4 h-4" />
          Community Vote
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-outfit uppercase tracking-tight text-slate-900">
          Cast Your Cardinal Christmas Votes
        </h2>
        <p className="text-xs sm:text-sm italic font-semibold text-red-700">
          &ldquo;Cardinals Are Coming Home for Christmas.&rdquo;
        </p>
        <p className="text-xs text-slate-600">
          Choose one contestant in each category. Each email address may submit one ballot.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-4">
        <h3 className="text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide text-slate-900">
          Your Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block space-y-1">
            <span className={labelTextClass}>Name *</span>
            <input
              id="cc-vote-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className={labelTextClass}>Company</span>
            <input
              id="cc-vote-company"
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Optional"
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className={labelTextClass}>Email *</span>
            <input
              id="cc-vote-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className={labelTextClass}>Phone</span>
            <input
              id="cc-vote-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Optional"
              className={inputClass}
            />
          </label>
        </div>
      </section>

      {CARDINAL_CHRISTMAS_VOTE_CATEGORIES.map((category, index) => (
        <section
          key={category.key}
          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-3"
        >
          <h3 className="text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide text-slate-900">
            {index + 1}. {category.label} *
          </h3>
          <p className="text-xs text-slate-600">Select one contestant.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.map((contestant) => {
              const checked = form[category.key] === contestant.name;
              return (
                <label key={`${category.key}-${contestant.id}`} className={checkCardClass(checked)}>
                  <input
                    type="radio"
                    name={category.key}
                    required
                    checked={checked}
                    onChange={() => setForm({ ...form, [category.key]: contestant.name })}
                    className="mt-0.5 accent-red-600 shrink-0"
                  />
                  <span className="font-semibold leading-snug">
                    <span className="text-red-700 mr-1.5">{contestant.stop}.</span>
                    {contestant.name}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      ))}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          SHOP LOCAL • FIND THE CARDINALS • CELEBRATE MELISSA
        </p>
        <button
          id="cc-submit-vote"
          type="submit"
          disabled={busy}
          className="btn-red px-6 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg hover:scale-[1.01] transition disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{busy ? "Submitting Vote..." : "Submit Vote"}</span>
        </button>
      </div>
    </form>
  );
}
