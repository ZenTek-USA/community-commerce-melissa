"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  HelpCircle,
  Info,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Trophy,
} from "lucide-react";
import TermsAgreement from "@/components/TermsAgreement";
import {
  CARDINAL_CHRISTMAS_INFO_HREF,
  CARDINAL_CHRISTMAS_PRINTABLE_FORM_DOCX_HREF,
  CARDINAL_COMPETITION_CATEGORIES,
  CARDINAL_DISPLAY_ATTRIBUTES,
  CARDINAL_DISPLAY_TYPES,
  CARDINAL_OPTIONAL_PARTICIPATION,
  CARDINAL_PARTICIPANT_TYPES,
  CARDINAL_PROGRAM_COMMITMENTS,
  CARDINAL_STORE_DAYS,
  createInitialCardinalChristmasForm,
  type CardinalChristmasFormDetails,
  type CardinalStoreDayKey,
} from "@/lib/cardinal-christmas";

interface CardinalChristmasRegistrationFormProps {
  variant?: "light" | "dark";
  memberDefaults?: {
    email?: string;
    businessName?: string;
    ownerName?: string;
  };
  onSuccess?: (message: string) => void;
}

export default function CardinalChristmasRegistrationForm({
  variant = "light",
  memberDefaults,
  onSuccess,
}: CardinalChristmasRegistrationFormProps) {
  const isDark = variant === "dark";

  const [form, setForm] = useState<CardinalChristmasFormDetails>(() =>
    createInitialCardinalChristmasForm({
      organizationName: memberDefaults?.businessName || "",
      contactPerson: memberDefaults?.ownerName || "",
      email: memberDefaults?.email || "",
    }),
  );
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  const toggleItem = (
    field:
      | "participantTypes"
      | "displayTypes"
      | "cardinalAttributes"
      | "competitionCategories"
      | "programCommitments"
      | "optionalParticipation",
    value: string,
  ) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      const next = exists
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value];
      return { ...prev, [field]: next };
    });
  };

  const updateStoreHour = (day: CardinalStoreDayKey, value: string) => {
    setForm((prev) => ({
      ...prev,
      storeHours: {
        ...prev.storeHours,
        [day]: value,
      },
    }));
  };

  const copyMondayToWeekdays = () => {
    const mon = form.storeHours.monday.trim();
    if (!mon) return;
    setForm((prev) => ({
      ...prev,
      storeHours: {
        ...prev.storeHours,
        tuesday: mon,
        wednesday: mon,
        thursday: mon,
        friday: mon,
      },
    }));
  };

  const allCommitmentsChecked =
    form.programCommitments.length === CARDINAL_PROGRAM_COMMITMENTS.length;

  const toggleAllCommitments = () => {
    setForm((prev) => ({
      ...prev,
      programCommitments: allCommitmentsChecked ? [] : [...CARDINAL_PROGRAM_COMMITMENTS],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: "cardinal-christmas",
          path: "participant",
          cardinalChristmas: form,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not submit your Cardinal Christmas registration.");
        setBusy(false);
        return;
      }

      const msg =
        data.message ||
        "Welcome to the Melissa Cardinal Christmas Trail! Your registration has been received.";
      setSubmittedMessage(msg);
      if (onSuccess) onSuccess(msg);
    } catch {
      setError("Network error while submitting registration. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const inputClass = isDark
    ? "w-full bg-[#151922] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-red-500 transition"
    : "w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-600 focus:bg-white transition";

  const sectionCardClass = isDark
    ? "rounded-2xl border border-white/10 bg-[#111620] p-4 sm:p-5 space-y-4"
    : "rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-4";

  const labelTextClass = isDark
    ? "block text-xs font-bold text-slate-200 uppercase tracking-wider"
    : "block text-xs font-bold text-slate-700 uppercase tracking-wider";

  const subTextClass = isDark ? "text-xs text-slate-400" : "text-xs text-slate-600";

  const checkCardClass = (checked: boolean) =>
    isDark
      ? `flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition ${
          checked
            ? "bg-red-700/20 border-red-500 text-white"
            : "bg-[#151922] border-slate-700/80 text-slate-300 hover:border-slate-500"
        }`
      : `flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition ${
          checked
            ? "bg-red-50 border-red-600 text-slate-900 shadow-xs"
            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
        }`;

  if (submittedMessage) {
    return (
      <div
        className={
          isDark
            ? "rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-6 sm:p-8 text-center space-y-5"
            : "rounded-2xl border border-emerald-200 bg-white shadow-sm p-6 sm:p-8 text-center space-y-5"
        }
      >
        <div
          className={
            isDark
              ? "w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto"
              : "w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto"
          }
        >
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-red-600">
            SHOP LOCAL • FIND THE CARDINALS • CELEBRATE MELISSA
          </p>
          <h3
            className={`text-2xl sm:text-3xl font-extrabold font-outfit uppercase ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            Welcome to the Cardinal Christmas Trail!
          </h3>
          <p
            className={`text-sm max-w-lg mx-auto leading-relaxed ${
              isDark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {submittedMessage}
          </p>
        </div>

        <div
          className={
            isDark
              ? "bg-[#151922] border border-white/10 rounded-xl p-4 text-left text-xs space-y-2 max-w-lg mx-auto text-slate-300"
              : "bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2 max-w-lg mx-auto text-slate-700"
          }
        >
          <div>
            <strong>Organization:</strong> {form.organizationName}
          </div>
          <div>
            <strong>Display Location:</strong> {form.displayAddress}
          </div>
          {form.cardinalName && (
            <div>
              <strong>Cardinal Name:</strong> {form.cardinalName}
            </div>
          )}
          <div>
            <strong>Confirmation Sent To:</strong> {form.email}
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={CARDINAL_CHRISTMAS_INFO_HREF}
            className="btn-red px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:scale-[1.02] transition inline-flex items-center gap-2"
          >
            <Info className="w-4 h-4" />
            <span>Program Guide &amp; More Info</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        isDark
          ? "space-y-5"
          : "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
      }
    >
      {/* Form Top Header */}
      <div className="space-y-2 border-b border-slate-200/70 dark:border-white/10 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-red-600">
            <Sparkles className="w-4 h-4" />
            Business &amp; Organization Registration Form
          </span>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              href={CARDINAL_CHRISTMAS_INFO_HREF}
              className={`font-bold inline-flex items-center gap-1 underline underline-offset-2 ${
                isDark ? "text-amber-300 hover:text-amber-200" : "text-red-700 hover:text-red-800"
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              More Information
            </Link>
            <a
              href={CARDINAL_CHRISTMAS_PRINTABLE_FORM_DOCX_HREF}
              download
              className={`font-semibold inline-flex items-center gap-1 ${
                isDark ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Printable Form (.docx)
            </a>
          </div>
        </div>

        <h2
          className={`text-2xl sm:text-3xl font-extrabold font-outfit uppercase tracking-tight ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          Melissa Cardinal Christmas Registration
        </h2>
        <p className={`text-xs sm:text-sm italic font-semibold ${isDark ? "text-red-300" : "text-red-700"}`}>
          &ldquo;Cardinals Are Coming Home for Christmas.&rdquo;
        </p>
        <p className={subTextClass}>
          Join businesses, organizations, schools, churches, and community groups throughout Melissa in creating a Christmas tradition that celebrates our community, supports local businesses, and brings families together. Free to register your display!
        </p>
      </div>

      {/* SECTION 1: PARTICIPANT INFORMATION */}
      <section className={sectionCardClass}>
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-red-600 shrink-0" />
          <h3
            className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            1. Participant Information
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block space-y-1 sm:col-span-2">
            <span className={labelTextClass}>Business / Organization Name *</span>
            <input
              id="cc-org-name"
              type="text"
              required
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
              placeholder="Your Melissa business, school, church, or organization"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className={labelTextClass}>Contact Person *</span>
            <input
              id="cc-contact-person"
              type="text"
              required
              value={form.contactPerson}
              onChange={(e) => {
                const val = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  contactPerson: val,
                  authorizedName: prev.authorizedName || val,
                }));
              }}
              placeholder="Full name"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className={labelTextClass}>Phone *</span>
            <input
              id="cc-phone"
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="(972) 555-0199"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className={labelTextClass}>Business Address / Display Location *</span>
            <input
              id="cc-display-address"
              type="text"
              required
              value={form.displayAddress}
              onChange={(e) => setForm({ ...form, displayAddress: e.target.value })}
              placeholder="Street address or display location in Melissa, TX"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className={labelTextClass}>Email *</span>
            <input
              id="cc-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@organization.com"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className={labelTextClass}>Website / Social Media</span>
            <input
              id="cc-website"
              type="text"
              value={form.websiteOrSocial}
              onChange={(e) => setForm({ ...form, websiteOrSocial: e.target.value })}
              placeholder="https://... or @handle"
              className={inputClass}
            />
          </label>
        </div>

        <div className="space-y-2 pt-1">
          <span className={labelTextClass}>Participant Type *</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CARDINAL_PARTICIPANT_TYPES.map((pType) => {
              const checked = form.participantTypes.includes(pType);
              return (
                <label key={pType} className={checkCardClass(checked)}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem("participantTypes", pType)}
                    className="mt-0.5 accent-red-600 rounded shrink-0"
                  />
                  <span className="font-semibold leading-snug">{pType}</span>
                </label>
              );
            })}
          </div>
          {form.participantTypes.includes("Other") && (
            <input
              id="cc-participant-type-other"
              type="text"
              required
              value={form.participantTypeOther}
              onChange={(e) => setForm({ ...form, participantTypeOther: e.target.value })}
              placeholder="Please specify participant type *"
              className={inputClass}
            />
          )}
        </div>
      </section>

      {/* SECTION 2: MEET YOUR CARDINAL */}
      <section className={sectionCardClass}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-600 shrink-0" />
            <h3
              className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              2. Meet Your Cardinal
            </h3>
          </div>
          <p className={subTextClass}>
            Every participating location is encouraged to give its Cardinal a unique name and personality.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block space-y-1">
            <span className={labelTextClass}>Name of Your Cardinal</span>
            <input
              id="cc-cardinal-name"
              type="text"
              value={form.cardinalName}
              onChange={(e) => setForm({ ...form, cardinalName: e.target.value })}
              placeholder="e.g., Charlie Cardinal"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className={labelTextClass}>Cardinal Theme</span>
            <input
              id="cc-cardinal-theme"
              type="text"
              value={form.cardinalTheme}
              onChange={(e) => setForm({ ...form, cardinalTheme: e.target.value })}
              placeholder="e.g., Santa's Workshop, Classic Hometown Christmas"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className={labelTextClass}>
              Tell us a little about your Cardinal or display
            </span>
            <textarea
              id="cc-cardinal-description"
              rows={3}
              value={form.cardinalDescription}
              onChange={(e) => setForm({ ...form, cardinalDescription: e.target.value })}
              placeholder="Share your Cardinal's backstory, personality, or how your display showcases your business or organization..."
              className={inputClass}
            />
          </label>
        </div>
      </section>

      {/* SECTION 3: CARDINAL CHRISTMAS DISPLAY */}
      <section className={sectionCardClass}>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-red-600 shrink-0" />
          <h3
            className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            3. Cardinal Christmas Display
          </h3>
        </div>

        <div className="space-y-2">
          <span className={labelTextClass}>Our display will primarily be: *</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CARDINAL_DISPLAY_TYPES.map((dType) => {
              const checked = form.displayTypes.includes(dType);
              return (
                <label key={dType} className={checkCardClass(checked)}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem("displayTypes", dType)}
                    className="mt-0.5 accent-red-600 rounded shrink-0"
                  />
                  <span className="font-semibold leading-snug">{dType}</span>
                </label>
              );
            })}
          </div>
          {form.displayTypes.includes("Other") && (
            <input
              id="cc-display-type-other"
              type="text"
              required
              value={form.displayTypeOther}
              onChange={(e) => setForm({ ...form, displayTypeOther: e.target.value })}
              placeholder="Please describe your display type *"
              className={inputClass}
            />
          )}
        </div>

        <div className="space-y-2 pt-1">
          <span className={labelTextClass}>Our Cardinal will be:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CARDINAL_DISPLAY_ATTRIBUTES.map((attr) => {
              const checked = form.cardinalAttributes.includes(attr);
              return (
                <label key={attr} className={checkCardClass(checked)}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem("cardinalAttributes", attr)}
                    className="mt-0.5 accent-red-600 rounded shrink-0"
                  />
                  <span className="font-semibold leading-snug">{attr}</span>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: CARDINAL CHRISTMAS SCAVENGER HUNT */}
      <section className={sectionCardClass}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-red-600 shrink-0" />
            <h3
              className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              4. Cardinal Christmas Scavenger Hunt
            </h3>
          </div>
          <p className={subTextClass}>
            Each participating location will serve as a stop on the Cardinal Christmas Trail. Visitors will be challenged to locate the Cardinal and answer a simple question about the display.
          </p>
        </div>

        <div
          className={
            isDark
              ? "rounded-xl bg-red-950/30 border border-red-500/30 p-3 text-xs text-red-200"
              : "rounded-xl bg-red-50/80 border border-red-200 p-3 text-xs text-red-900"
          }
        >
          <strong>Create Your Scavenger Hunt Question</strong> — Example:{" "}
          <em>&ldquo;What is our Cardinal holding?&rdquo;</em> (Answer: <em>&ldquo;Candy Cane&rdquo;</em>)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block space-y-1 sm:col-span-2">
            <span className={labelTextClass}>Our Question</span>
            <input
              id="cc-scavenger-question"
              type="text"
              value={form.scavengerQuestion}
              onChange={(e) => setForm({ ...form, scavengerQuestion: e.target.value })}
              placeholder="e.g., What is Charlie Cardinal holding? (or enter 'TBD' if still designing)"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 sm:col-span-2">
            <span className={labelTextClass}>Correct Answer</span>
            <input
              id="cc-scavenger-answer"
              type="text"
              value={form.scavengerAnswer}
              onChange={(e) => setForm({ ...form, scavengerAnswer: e.target.value })}
              placeholder="e.g., A Candy Cane"
              className={inputClass}
            />
          </label>
        </div>

        <p className={subTextClass}>
          Please keep the answer visible without requiring participants to enter restricted areas or make a purchase.
        </p>
      </section>

      {/* SECTION 5: STORE HOURS */}
      <section className={sectionCardClass}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-600 shrink-0" />
              <h3
                className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                5. Store Hours
              </h3>
            </div>
            <p className={subTextClass}>
              Please list the best times for visitors to view your display.
            </p>
          </div>

          {form.storeHours.monday.trim() && (
            <button
              type="button"
              onClick={copyMondayToWeekdays}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold transition ${
                isDark
                  ? "border-slate-700 bg-[#151922] text-slate-200 hover:border-red-500"
                  : "border-slate-300 bg-white text-slate-700 hover:border-red-600"
              }`}
            >
              <Copy className="w-3 h-3 text-red-600" />
              Copy Monday to Tue–Fri
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CARDINAL_STORE_DAYS.map(({ key, label }) => (
            <label key={key} className="block space-y-1">
              <span className={labelTextClass}>{label}</span>
              <input
                id={`cc-hours-${key}`}
                type="text"
                value={form.storeHours[key]}
                onChange={(e) => updateStoreHour(key, e.target.value)}
                placeholder={key === "sunday" ? "e.g., Closed or 12:00 PM - 5:00 PM" : "e.g., 9:00 AM - 6:00 PM"}
                className={inputClass}
              />
            </label>
          ))}
        </div>

        <label className={checkCardClass(form.viewableAfterHours)}>
          <input
            id="cc-after-hours"
            type="checkbox"
            checked={form.viewableAfterHours}
            onChange={(e) => setForm({ ...form, viewableAfterHours: e.target.checked })}
            className="mt-0.5 accent-red-600 rounded shrink-0"
          />
          <span className="font-semibold">
            Our display can be viewed from outside after business hours.
          </span>
        </label>
      </section>

      {/* SECTION 6: COMPETITION CATEGORIES */}
      <section className={sectionCardClass}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-red-600 shrink-0" />
            <h3
              className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              6. Competition Categories
            </h3>
          </div>
          <p className={subTextClass}>
            Please select the categories for which you would like your display considered.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {CARDINAL_COMPETITION_CATEGORIES.map((category) => {
            const checked = form.competitionCategories.includes(category);
            return (
              <label key={category} className={checkCardClass(checked)}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem("competitionCategories", category)}
                  className="mt-0.5 accent-red-600 rounded shrink-0"
                />
                <span className="font-semibold leading-snug">{category}</span>
              </label>
            );
          })}
        </div>

        <div
          className={
            isDark
              ? "rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200 flex items-center gap-2.5"
              : "rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 flex items-center gap-2.5"
          }
        >
          <Award className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            All eligible displays will automatically be considered for the{" "}
            <strong>Golden Cardinal – Grand Champion Award</strong>!
          </span>
        </div>
      </section>

      {/* SECTION 7: PROGRAM COMMITMENT */}
      <section className={sectionCardClass}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-red-600 shrink-0" />
              <h3
                className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                7. Program Commitment *
              </h3>
            </div>
            <p className={subTextClass}>By registering, our organization agrees to:</p>
          </div>

          <button
            type="button"
            onClick={toggleAllCommitments}
            className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold transition ${
              isDark
                ? "border-slate-700 bg-[#151922] text-slate-200 hover:border-red-500"
                : "border-slate-300 bg-white text-slate-700 hover:border-red-600"
            }`}
          >
            {allCommitmentsChecked ? "Uncheck All" : "Check All 8 Commitments"}
          </button>
        </div>

        <div className="space-y-2">
          {CARDINAL_PROGRAM_COMMITMENTS.map((commitment) => {
            const checked = form.programCommitments.includes(commitment);
            return (
              <label key={commitment} className={checkCardClass(checked)}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem("programCommitments", commitment)}
                  className="mt-0.5 accent-red-600 rounded shrink-0"
                />
                <span className="leading-snug font-medium">{commitment}</span>
              </label>
            );
          })}
        </div>

        <p className={`text-xs font-bold ${isDark ? "text-red-300" : "text-red-800"}`}>
          Note: No purchase may be required to participate in the Cardinal Christmas Passport or Scavenger Hunt.
        </p>
      </section>

      {/* SECTION 8: OPTIONAL COMMUNITY PARTICIPATION */}
      <section className={sectionCardClass}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-600 shrink-0" />
            <h3
              className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              8. Optional Community Participation
            </h3>
          </div>
          <p className={subTextClass}>We would also be interested in:</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {CARDINAL_OPTIONAL_PARTICIPATION.map((opt) => {
            const checked = form.optionalParticipation.includes(opt);
            return (
              <label key={opt} className={checkCardClass(checked)}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem("optionalParticipation", opt)}
                  className="mt-0.5 accent-red-600 rounded shrink-0"
                />
                <span className="font-semibold leading-snug">{opt}</span>
              </label>
            );
          })}
        </div>

        <label className="block space-y-1 pt-1">
          <span className={labelTextClass}>Prize / Sponsorship Donation</span>
          <input
            id="cc-prize-donation"
            type="text"
            value={form.prizeOrSponsorshipDonation}
            onChange={(e) => setForm({ ...form, prizeOrSponsorshipDonation: e.target.value })}
            placeholder="Optional — describe any prize, gift card, ornament, or sponsorship contribution"
            className={inputClass}
          />
        </label>
      </section>

      {/* SECTION 9: AUTHORIZATION */}
      <section className={sectionCardClass}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-red-600 shrink-0" />
            <h3
              className={`text-sm sm:text-base font-extrabold font-outfit uppercase tracking-wide ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              9. Authorization *
            </h3>
          </div>
          <p className={subTextClass}>
            I understand the purpose and requirements of the Melissa Cardinal Christmas program and authorize the information provided above to be used for program administration and promotion.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <label className="block space-y-1 sm:col-span-1">
            <span className={labelTextClass}>Participant Name *</span>
            <input
              id="cc-auth-name"
              type="text"
              required
              value={form.authorizedName}
              onChange={(e) => setForm({ ...form, authorizedName: e.target.value })}
              placeholder="Printed name"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 sm:col-span-1">
            <span className={labelTextClass}>Signature (Type Full Name) *</span>
            <input
              id="cc-signature"
              type="text"
              required
              value={form.signature}
              onChange={(e) => setForm({ ...form, signature: e.target.value })}
              placeholder="Electronic signature"
              className={`${inputClass} italic font-serif`}
            />
          </label>

          <label className="block space-y-1 sm:col-span-1">
            <span className={labelTextClass}>Date *</span>
            <input
              id="cc-signature-date"
              type="date"
              required
              value={form.signatureDate}
              onChange={(e) => setForm({ ...form, signatureDate: e.target.value })}
              className={inputClass}
            />
          </label>
        </div>

        <div className="pt-1">
          <TermsAgreement
            checked={agreedTerms}
            onChange={setAgreedTerms}
            variant={isDark ? "dark" : "light"}
            id={isDark ? "cc-terms-modal" : "cc-terms-page"}
          />
        </div>
      </section>

      {error && (
        <div
          className={
            isDark
              ? "p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs font-semibold"
              : "p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold"
          }
        >
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <p className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
          SHOP LOCAL • FIND THE CARDINALS • CELEBRATE MELISSA
        </p>
        <button
          id="cc-submit-registration"
          type="submit"
          disabled={busy || !agreedTerms}
          className="btn-red px-6 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg hover:scale-[1.01] transition disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{busy ? "Submitting Registration..." : "Submit Cardinal Christmas Registration"}</span>
        </button>
      </div>
    </form>
  );
}
