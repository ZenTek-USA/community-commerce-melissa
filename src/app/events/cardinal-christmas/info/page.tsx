"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Gift,
  HeartHandshake,
  MapPin,
  Sparkles,
  Store,
  Trophy,
  ZoomIn,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LaunchBanner from "@/components/LaunchBanner";
import MemberModal from "@/components/MemberModal";
import ImageLightboxModal from "@/components/ImageLightboxModal";
import PageTitle from "@/components/PageTitle";
import {
  CARDINAL_CHRISTMAS_PRINTABLE_FORM_DOCX_HREF,
  CARDINAL_CHRISTMAS_PROGRAM_DOCX_HREF,
} from "@/lib/cardinal-christmas";

const AWARD_CATEGORIES = [
  {
    award: "Cardinal's Choice Award",
    description: "Favorite overall incorporation display.",
  },
  {
    award: "Clark Griswold Award",
    description: "Most spectacular use of lights display.",
  },
  {
    award: "Christmas Humor Award",
    description: "Most humorous display.",
  },
  {
    award: "Best Business Theme",
    description: "Best incorporation of the Cardinal in business/product.",
  },
  {
    award: "Best Christmas Story",
    description: "Best display telling the Christmas story.",
  },
  {
    award: "Best Nonprofit/Church Display",
    description: "Community organization division.",
  },
  {
    award: "Best School/Youth Display",
    description: "Student/youth organization division.",
  },
];

export default function CardinalChristmasInfoPage() {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#E5E9EE] flex flex-col font-sans">
      <PageTitle title="Melissa Cardinal Christmas Program Guide — Community Commerce Melissa" />
      <LaunchBanner onOpenJoinModal={() => setIsJoinModalOpen(true)} />
      <Navbar onOpenJoinModal={() => setIsJoinModalOpen(true)} />

      {/* Hero Header */}
      <section className="bg-[#0B0E14] text-white py-12 sm:py-16 border-b border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-900/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 relative z-10">
          <div className="flex flex-wrap items-center gap-4 text-xs font-extrabold uppercase tracking-wider text-slate-400">
            <Link
              href="/events/cardinal-christmas"
              className="inline-flex items-center gap-2 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4 text-red-500" />
              Back to Cardinal Christmas Registration
            </Link>
            <span className="text-slate-600">·</span>
            <Link href="/events" className="hover:text-white transition">
              All Events
            </Link>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-widest text-red-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Community Commerce - Melissa Presents a Cardinal Christmas
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-outfit uppercase tracking-tight leading-tight">
              Find the Cardinal. Feel the Christmas Spirit.{" "}
              <span className="text-red-500">Shop Melissa.</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
              Community Commerce Melissa invites businesses, schools, nonprofits, churches, neighborhoods, and community organizations throughout Melissa to create a Christmas display featuring the Melissa Cardinal.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/events/cardinal-christmas#register"
              className="btn-red px-5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider shadow-lg hover:scale-[1.02] transition inline-flex items-center gap-2"
            >
              <span>Register Your Display</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={CARDINAL_CHRISTMAS_PROGRAM_DOCX_HREF}
              download
              className="px-4 py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-red-400" />
              <span>Download Program Guide (.docx)</span>
            </a>

            <a
              href={CARDINAL_CHRISTMAS_PRINTABLE_FORM_DOCX_HREF}
              download
              className="px-4 py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-slate-300" />
              <span>Printable Registration Form (.docx)</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="py-10 sm:py-14 flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Top Overview + Flyer Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Program Overview & Cardinal Hunt */}
            <div className="lg:col-span-7 space-y-6">
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-red-700">
                  <Store className="w-4 h-4" />
                  How the Program Works
                </div>
                <h2 className="text-2xl font-extrabold font-outfit uppercase text-slate-900">
                  A Citywide Melissa Holiday Tradition
                </h2>
                <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                  <p>
                    Participating locations and businesses register their location and create a Christmas storefront or window display that incorporates a <strong>Cardinal</strong> somewhere in the design. Businesses are encouraged to incorporate their own personality, products, services, or industry into the display!
                  </p>
                  <p>
                    Displays remain on view from <strong>Thanksgiving weekend through December 31</strong>, with the Cardinal Christmas Trail officially opening on <strong>Black Friday</strong>.
                  </p>
                  <p>
                    Community Commerce Melissa publishes an official <strong>Melissa Cardinal Christmas Trail Map</strong> highlighting every participating location across our community.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                    <div className="font-extrabold uppercase text-red-700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Trail Dates
                    </div>
                    <p className="text-slate-700 font-semibold">
                      Opens Black Friday · Runs Thanksgiving Weekend – Dec 31
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
                    <div className="font-extrabold uppercase text-red-700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      Who Can Participate
                    </div>
                    <p className="text-slate-700 font-semibold">
                      Businesses, Schools, Churches, Nonprofits &amp; Community Groups
                    </p>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-red-700">
                  <Gift className="w-4 h-4" />
                  The Cardinal Hunt &amp; Passport
                </div>
                <h2 className="text-2xl font-extrabold font-outfit uppercase text-slate-900">
                  The Cardinals Have Landed!
                </h2>
                <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                  <p>
                    Families can pick up a <strong>Cardinal Christmas Passport</strong> and Trail Map from participating businesses or online at Community Commerce Melissa. Businesses can hand out Passports directly or request copies from Community Commerce Melissa.
                  </p>
                  <p>
                    Each business features a unique Cardinal incorporated into its Christmas display. Visitors stop by each location, find the Cardinal, and either answer a scavenger-hunt question, record the Cardinal&apos;s name, collect a stamp, or scan a QR code.
                  </p>
                </div>

                <div className="rounded-xl bg-red-50/80 border border-red-200 p-4 space-y-1.5 text-sm">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-red-800">
                    Passport Example — Stop #7: Find Charlie Cardinal
                  </p>
                  <p className="text-slate-800 font-semibold">
                    Question: &ldquo;What is Charlie holding?&rdquo;
                  </p>
                  <p className="text-slate-600 text-xs">
                    The family writes <strong>&ldquo;Candy Cane&rdquo;</strong> in its passport and moves on to the next location!
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-sm text-emerald-950">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    <strong>Passport Reward:</strong> Completed passports shown at participating business locations earn a commemorative <strong>Melissa Cardinal Christmas Ornament</strong> provided by Community Commerce Melissa!
                  </p>
                </div>
              </section>
            </div>

            {/* Right: Official Flyer & Quick Links */}
            <div className="lg:col-span-5 space-y-5">
              <div
                onClick={() => setLightboxOpen(true)}
                className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-slate-900 cursor-pointer group"
                title="Click to enlarge flyer"
              >
                <img
                  src="/events/melissa-cardinal-christmas.png"
                  alt="Melissa Cardinal Christmas Flyer"
                  className="w-full h-auto group-hover:scale-[1.02] transition duration-500"
                />
                <div className="absolute bottom-3 right-3 bg-black/70 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm border border-white/20">
                  <ZoomIn className="w-3.5 h-3.5" />
                  Enlarge Flyer
                </div>
              </div>

              <div className="bg-[#0B0E14] text-white rounded-2xl border border-white/10 p-6 space-y-4 shadow-lg">
                <p className="text-xs font-extrabold uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  Grand Champion Trophy
                </p>
                <h3 className="text-xl font-extrabold font-outfit uppercase">
                  The Golden Cardinal — Grand Champion / Most Votes (2026)
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong>The Golden Cardinal</strong> is an actual traveling trophy that the winning business displays for the following year — along with a <strong>donut and coffee breakfast for all employees</strong>!
                </p>
                <p className="text-xs text-slate-400 border-t border-white/10 pt-3">
                  Winners in each individual category also receive an official award and certificate to display at their location.
                </p>
              </div>
            </div>
          </div>

          {/* Storefront Competition Categories Table */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-red-700">
                <Award className="w-4 h-4" />
                Storefront Competition
              </div>
              <h2 className="text-2xl font-extrabold font-outfit uppercase text-slate-900">
                Awards &amp; Recognition Categories
              </h2>
              <p className="text-sm text-slate-600">
                Participating locations are featured on the official Trail Map and may enter any of the following categories:
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-extrabold">Award Category</th>
                    <th className="py-3.5 px-4 font-extrabold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {AWARD_CATEGORIES.map((row) => (
                    <tr key={row.award} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{row.award}</td>
                      <td className="py-3.5 px-4 text-slate-600">{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Social Media + Presenting Sponsorship Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-red-700">
                <Camera className="w-4 h-4" />
                Social Media &amp; Foot Traffic
              </div>
              <h3 className="text-xl font-extrabold font-outfit uppercase text-slate-900">
                Every Display Featured Online
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5">
                <li>Every Cardinal Christmas display will be photographed and featured online by Community Commerce Melissa.</li>
                <li>Residents and families are encouraged to post selfies with the Cardinals they discover along the Trail.</li>
                <li>Every scavenger-hunt stop creates a new opportunity for neighbors to photograph, tag, visit, and shop local at your business!</li>
              </ul>
            </section>

            <section className="bg-white rounded-2xl border border-amber-300/80 shadow-sm p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-amber-700">
                <HeartHandshake className="w-4 h-4" />
                Sponsorship Opportunity
              </div>
              <h3 className="text-xl font-extrabold font-outfit uppercase text-slate-900">
                Presenting Sponsorship — $2,500
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Presenting sponsors receive premier community-wide visibility throughout the holiday season, including:
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                <li>Logo placement on official <strong>Cardinal Passports &amp; Trail Maps</strong></li>
                <li>Logo placement on commemorative <strong>prize ornaments</strong></li>
                <li>Dedicated <strong>social media recognition</strong> across CCM channels</li>
              </ul>
              <p className="text-xs text-slate-500 pt-1">
                You can indicate interest in Presenting Sponsorship directly on the registration form or contact{" "}
                <a
                  href="mailto:info@communitycommercemelissa.org"
                  className="text-red-700 font-bold underline"
                >
                  info@communitycommercemelissa.org
                </a>
                .
              </p>
            </section>
          </div>

          {/* Why This Works in Melissa + Bottom CTA */}
          <section className="bg-[#0B0E14] text-white rounded-2xl border border-white/10 p-6 sm:p-10 space-y-6">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-widest text-red-400">
                Serving Melissa Together
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-outfit uppercase">
                Why Cardinal Christmas Matters in Melissa
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Melissa is experiencing rapid growth while working to preserve its small-town community identity. Community Commerce Melissa believes in serving our community and maintaining genuine hometown relationships as our population and business community grow.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#151922] border border-white/10 p-4 space-y-1.5">
                <h3 className="text-sm font-extrabold uppercase text-red-400">
                  1. Community Tradition
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Create something distinctly Melissa that families look forward to experiencing together every December.
                </p>
              </div>
              <div className="rounded-xl bg-[#151922] border border-white/10 p-4 space-y-1.5">
                <h3 className="text-sm font-extrabold uppercase text-red-400">
                  2. Economic Development
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Give residents a fun, memorable reason to physically visit local Melissa businesses instead of simply driving past them.
                </p>
              </div>
              <div className="rounded-xl bg-[#151922] border border-white/10 p-4 space-y-1.5">
                <h3 className="text-sm font-extrabold uppercase text-red-400">
                  3. Community Identity
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Make the Cardinal a shared symbol of hometown pride extending beyond school athletics into the broader Melissa community.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-base sm:text-lg italic font-serif text-amber-200">
                &ldquo;Cardinals Are Coming Home for Christmas.&rdquo;
              </p>
              <Link
                href="/events/cardinal-christmas#register"
                className="btn-red px-6 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg hover:scale-[1.02] transition inline-flex items-center justify-center gap-2 shrink-0"
              >
                <span>Register Your Display Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <MemberModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} />
      <ImageLightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        imageSrc="/events/melissa-cardinal-christmas.png"
        title="Melissa Cardinal Christmas"
      />
    </div>
  );
}
