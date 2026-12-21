"use client";

import React, { useState } from "react";
import { MapPin, Sparkles, ZoomIn } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LaunchBanner from "@/components/LaunchBanner";
import MemberModal from "@/components/MemberModal";
import ImageLightboxModal from "@/components/ImageLightboxModal";
import PageTitle from "@/components/PageTitle";
import CardinalChristmasVoteForm from "@/components/CardinalChristmasVoteForm";
import {
  CARDINAL_CHRISTMAS_CLUE_SHEET_HREF,
  CARDINAL_CHRISTMAS_ROUTE_MAP_HREF,
  CARDINAL_CHRISTMAS_VOTE_CONTESTANTS,
} from "@/lib/cardinal-christmas-vote";

export default function CardinalChristmasVotePage() {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  return (
    <div className="min-h-screen bg-[#E5E9EE] flex flex-col font-sans">
      <PageTitle title="Cardinal Christmas Voting" />
      <LaunchBanner onOpenJoinModal={() => setIsJoinModalOpen(true)} />
      <Navbar onOpenJoinModal={() => setIsJoinModalOpen(true)} />

      <section className="bg-[#0B0E14] text-white py-12 sm:py-16 border-b border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-900/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 relative z-10">
          <p className="text-xs font-extrabold uppercase tracking-widest text-red-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            City of Melissa&apos;s First Annual Cardinal Christmas
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-outfit uppercase tracking-tight leading-tight">
            Vote for Your Favorite <span className="text-red-500">Cardinal Displays</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Seven businesses. Seven hidden Cardinals. Pick one contestant in each award category after you visit the hunt stops.
          </p>
        </div>
      </section>

      <main className="py-10 sm:py-14 flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-red-700">
                <MapPin className="w-4 h-4" />
                Hunt Route &amp; Clues
              </div>
              <h2 className="text-2xl font-extrabold font-outfit uppercase text-slate-900">
                Contestants on the Cardinal Trail
              </h2>
              <p className="text-sm text-slate-600">
                Use the official route map and clue sheet to revisit each stop before you vote.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                {
                  src: CARDINAL_CHRISTMAS_ROUTE_MAP_HREF,
                  title: "Cardinal Christmas Route Map",
                  alt: "Cardinal Christmas scavenger hunt route map with seven Melissa contestant stops",
                },
                {
                  src: CARDINAL_CHRISTMAS_CLUE_SHEET_HREF,
                  title: "Cardinal Christmas Clue Sheet",
                  alt: "Cardinal Christmas clue and verification sheet listing the seven contestant businesses",
                },
              ].map((image) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => setLightbox({ src: image.src, title: image.title })}
                  className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-slate-900 cursor-pointer group text-left"
                  title={`Click to enlarge ${image.title}`}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-auto group-hover:scale-[1.02] transition duration-500"
                  />
                  <div className="absolute bottom-3 right-3 bg-black/70 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm border border-white/20">
                    <ZoomIn className="w-3.5 h-3.5" />
                    Enlarge
                  </div>
                </button>
              ))}
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CARDINAL_CHRISTMAS_VOTE_CONTESTANTS.map((contestant) => (
                <li
                  key={contestant.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm flex items-start gap-3"
                >
                  <span className="w-7 h-7 rounded-full bg-red-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {contestant.stop}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">{contestant.name}</p>
                    <p className="text-xs text-slate-600">{contestant.address}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <CardinalChristmasVoteForm />
        </div>
      </main>

      <Footer />
      <MemberModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} />
      <ImageLightboxModal
        isOpen={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        imageSrc={lightbox?.src || ""}
        title={lightbox?.title}
      />
    </div>
  );
}
