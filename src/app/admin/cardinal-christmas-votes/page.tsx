"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { KeyRound, Loader2, Search, Trophy } from "lucide-react";
import {
  CARDINAL_CHRISTMAS_VOTE_CATEGORIES,
  type CardinalChristmasVoteRecord,
  type CardinalChristmasVoteTotals,
} from "@/lib/cardinal-christmas-vote";

const STORAGE_KEY = "ccm-internal-api-secret";

function authHeaders(secret: string): HeadersInit {
  return secret ? { Authorization: `Bearer ${secret}` } : {};
}

function formatSubmittedAt(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export default function AdminCardinalChristmasVotesPage() {
  const [secretInput, setSecretInput] = useState("");
  const [activeSecret, setActiveSecret] = useState("");
  const [votes, setVotes] = useState<CardinalChristmasVoteRecord[]>([]);
  const [totals, setTotals] = useState<CardinalChristmasVoteTotals | null>(null);
  const [query, setQuery] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loadVotes = async (nextSecret: string) => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const res = await fetch("/api/admin/cardinal-christmas-votes", {
        headers: authHeaders(nextSecret),
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setUnlocked(false);
        setVotes([]);
        setTotals(null);
        setErrorMessage(nextSecret ? "That admin password is incorrect." : "An admin password is required.");
        return false;
      }
      if (res.status === 503) {
        setUnlocked(true);
        setActiveSecret(nextSecret);
        setVotes([]);
        setTotals(data.totals || null);
        setErrorMessage(data?.error || "Vote storage is not configured.");
        return true;
      }
      if (!res.ok) throw new Error(data?.error || "Could not load Cardinal Christmas votes.");
      setUnlocked(true);
      setActiveSecret(nextSecret);
      setVotes(Array.isArray(data.votes) ? data.votes : []);
      setTotals(data.totals || null);
      return true;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not load Cardinal Christmas votes.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const unlock = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextSecret = secretInput.trim() || window.sessionStorage.getItem(STORAGE_KEY) || "";
    try {
      await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: nextSecret }),
      });
    } catch {
      // loadVotes reports auth failures
    }
    const ok = await loadVotes(nextSecret);
    if (ok) window.sessionStorage.setItem(STORAGE_KEY, nextSecret);
  };

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) || "" : "";
    if (!saved) return;
    const timer = window.setTimeout(() => {
      void loadVotes(saved);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {
      // Ignore
    }
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
    setUnlocked(false);
    setActiveSecret("");
    setVotes([]);
    setTotals(null);
  };

  const filteredVotes = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return votes;
    return votes.filter((vote) =>
      [
        vote.name,
        vote.company,
        vote.email,
        vote.phone,
        vote.favoriteDisplay,
        vote.christmasHumorAward,
        vote.bestIncorporationIntoBusiness,
        vote.bestChristmasTheme,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [votes, query]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-white">
      <header className="border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-outfit font-extrabold text-sm uppercase tracking-wider">Cardinal Christmas Votes</p>
            <p className="text-[11px] text-slate-400 uppercase tracking-widest">Admin results</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link href="/admin" className="text-slate-300 hover:text-white">
              Admin Events
            </Link>
            <Link href="/admin/members" className="text-slate-300 hover:text-white">
              Members
            </Link>
            <Link href="/admin/newsletter" className="text-slate-300 hover:text-white">
              Newsletter
            </Link>
            <Link href="/" className="text-slate-300 hover:text-white">
              Back to site
            </Link>
            {unlocked && (
              <button onClick={() => void handleSignOut()} className="text-red-400 hover:text-red-300 font-semibold cursor-pointer">
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {!unlocked ? (
          <form onSubmit={unlock} className="max-w-md bg-[#151922] border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/30 text-red-300 font-bold text-[10px] uppercase tracking-widest">
              <KeyRound className="w-3.5 h-3.5" />
              Staff only
            </div>
            <h1 className="text-2xl font-extrabold font-outfit uppercase">Cardinal Christmas vote results</h1>
            <p className="text-sm text-slate-400">
              Enter the admin password. Ballots are not shown on the public site.
            </p>
            <input
              type="password"
              value={secretInput}
              onChange={(e) => setSecretInput(e.target.value)}
              className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg px-3 py-2.5 text-sm"
              placeholder="Admin password"
            />
            {errorMessage && <p className="text-xs text-red-200">{errorMessage}</p>}
            <button type="submit" disabled={isLoading} className="btn-red w-full py-3 rounded-lg text-xs font-bold uppercase">
              {isLoading ? "Checking…" : "Unlock"}
            </button>
          </form>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/10 text-slate-200 font-bold text-[10px] uppercase tracking-widest mb-2">
                  <Trophy className="w-3.5 h-3.5" />
                  {votes.length} {votes.length === 1 ? "ballot" : "ballots"}
                </div>
                <h1 className="text-3xl font-extrabold font-outfit uppercase">Cardinal Christmas vote results</h1>
                <p className="text-sm text-slate-400 mt-2 max-w-2xl">
                  Every saved ballot and the contestant totals for each award category.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadVotes(activeSecret)}
                disabled={isLoading}
                className="px-4 py-2 rounded-lg border border-white/10 text-xs font-bold uppercase tracking-wider text-slate-200 hover:text-white"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin inline" /> : "Refresh"}
              </button>
            </div>

            {errorMessage && <p className="text-xs text-red-200">{errorMessage}</p>}

            {totals && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CARDINAL_CHRISTMAS_VOTE_CATEGORIES.map((category) => (
                  <section key={category.key} className="bg-[#151922] border border-white/10 rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-extrabold font-outfit uppercase tracking-wide">{category.label}</h2>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[11px] uppercase tracking-wider text-slate-400">
                          <th className="text-left font-bold py-1">Contestant</th>
                          <th className="text-right font-bold py-1">Votes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(totals[category.key] || []).map((row) => (
                          <tr key={`${category.key}-${row.contestant}`} className="border-t border-white/5">
                            <td className="py-2 text-slate-200">{row.contestant}</td>
                            <td className="py-2 text-right font-bold">{row.votes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                ))}
              </div>
            )}

            <section className="bg-[#151922] border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                <h2 className="text-sm font-extrabold font-outfit uppercase tracking-wide">Every ballot</h2>
                <label className="relative block sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search ballots"
                    className="w-full bg-[#0B0E14] border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-sm"
                  />
                </label>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[960px]">
                  <thead className="bg-[#0B0E14] text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="text-left font-bold px-4 py-3">Name</th>
                      <th className="text-left font-bold px-4 py-3">Company</th>
                      <th className="text-left font-bold px-4 py-3">Email</th>
                      <th className="text-left font-bold px-4 py-3">Phone</th>
                      <th className="text-left font-bold px-4 py-3">Favorite Display</th>
                      <th className="text-left font-bold px-4 py-3">Christmas Humor Award</th>
                      <th className="text-left font-bold px-4 py-3">Best Incorporation into Business</th>
                      <th className="text-left font-bold px-4 py-3">Best Christmas Theme</th>
                      <th className="text-left font-bold px-4 py-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVotes.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                          No ballots saved yet.
                        </td>
                      </tr>
                    ) : (
                      filteredVotes.map((vote) => (
                        <tr key={vote.id} className="border-t border-white/5 align-top">
                          <td className="px-4 py-3 font-semibold">{vote.name}</td>
                          <td className="px-4 py-3 text-slate-300">{vote.company || "—"}</td>
                          <td className="px-4 py-3 text-slate-300">{vote.email}</td>
                          <td className="px-4 py-3 text-slate-300">{vote.phone || "—"}</td>
                          <td className="px-4 py-3">{vote.favoriteDisplay}</td>
                          <td className="px-4 py-3">{vote.christmasHumorAward}</td>
                          <td className="px-4 py-3">{vote.bestIncorporationIntoBusiness}</td>
                          <td className="px-4 py-3">{vote.bestChristmasTheme}</td>
                          <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{formatSubmittedAt(vote.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
