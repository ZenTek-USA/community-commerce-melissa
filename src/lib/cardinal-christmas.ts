export const CARDINAL_CHRISTMAS_INFO_HREF = "/events/cardinal-christmas/info";
export const CARDINAL_CHRISTMAS_PROGRAM_DOCX_HREF =
  "/events/Melissa-Cardinal-Christmas-Program-Guide.docx";
export const CARDINAL_CHRISTMAS_PRINTABLE_FORM_DOCX_HREF =
  "/events/Melissa-Cardinal-Christmas-Registration-Form.docx";

export const CARDINAL_PARTICIPANT_TYPES = [
  "Retail Business",
  "Restaurant/Food Service",
  "Professional Service",
  "Nonprofit Organization",
  "Church/Faith Organization",
  "School/Student Organization",
  "City/Public Organization",
  "Other",
] as const;

export const CARDINAL_DISPLAY_TYPES = [
  "Storefront Window Display",
  "Indoor Display",
  "Outdoor Display",
  "Christmas Light Display",
  "Handmade Cardinal Display",
  "Interactive Display",
  "Other",
] as const;

export const CARDINAL_DISPLAY_ATTRIBUTES = [
  "Easy to spot",
  "Hidden within the display",
  "Part of a Christmas scene",
  "Incorporated into our business theme",
  "Handmade/original",
  "Created with assistance from students/youth",
] as const;

export const CARDINAL_COMPETITION_CATEGORIES = [
  "Cardinal’s Choice Award – Best Overall Display",
  "Clark Griswold Award – Best Use of Christmas Lights",
  "Christmas Humor Award – Most Humorous Christmas Display",
  "Best Business Theme – Best Integration of Business/Product",
  "Best Christmas Story – Best Christmas Story Creation",
  "Best Nonprofit/Church Display",
  "Best School/Youth Display",
] as const;

export const CARDINAL_PROGRAM_COMMITMENTS = [
  "Create a family-friendly Christmas display incorporating a Cardinal.",
  "Have the display completed by the official Cardinal Christmas Trail opening date.",
  "Keep the display available throughout the published program dates.",
  "Allow our business/organization name, address, Cardinal name, and display photograph to appear on official program materials.",
  "Participate as a Cardinal Christmas Passport/Scavenger Hunt location.",
  "Provide a scavenger-hunt question with an answer that visitors can determine by viewing our display.",
  "Follow applicable City of Melissa regulations and property requirements.",
  "Maintain a welcoming and family-friendly display.",
] as const;

export const CARDINAL_OPTIONAL_PARTICIPATION = [
  "Being a Presenting Sponsor - $2,500",
  "Hosting a special Cardinal Christmas activity",
  "Partnering with Melissa ISD students",
  "Volunteering",
] as const;

export const CARDINAL_STORE_DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
] as const;

export type CardinalStoreDayKey = (typeof CARDINAL_STORE_DAYS)[number]["key"];

export type CardinalStoreHours = Record<CardinalStoreDayKey, string>;

export type CardinalChristmasFormDetails = {
  organizationName: string;
  contactPerson: string;
  displayAddress: string;
  phone: string;
  email: string;
  websiteOrSocial: string;
  participantTypes: string[];
  participantTypeOther: string;
  cardinalName: string;
  cardinalTheme: string;
  cardinalDescription: string;
  displayTypes: string[];
  displayTypeOther: string;
  cardinalAttributes: string[];
  scavengerQuestion: string;
  scavengerAnswer: string;
  storeHours: CardinalStoreHours;
  viewableAfterHours: boolean;
  competitionCategories: string[];
  programCommitments: string[];
  optionalParticipation: string[];
  prizeOrSponsorshipDonation: string;
  authorizedName: string;
  signature: string;
  signatureDate: string;
};

export function emptyCardinalStoreHours(): CardinalStoreHours {
  return {
    monday: "",
    tuesday: "",
    wednesday: "",
    thursday: "",
    friday: "",
    saturday: "",
    sunday: "",
  };
}

export function createInitialCardinalChristmasForm(defaults?: {
  organizationName?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  websiteOrSocial?: string;
  signatureDate?: string;
}): CardinalChristmasFormDetails {
  const todayIso = defaults?.signatureDate || new Date().toISOString().slice(0, 10);
  return {
    organizationName: defaults?.organizationName || "",
    contactPerson: defaults?.contactPerson || "",
    displayAddress: "",
    phone: defaults?.phone || "",
    email: defaults?.email || "",
    websiteOrSocial: defaults?.websiteOrSocial || "",
    participantTypes: [],
    participantTypeOther: "",
    cardinalName: "",
    cardinalTheme: "",
    cardinalDescription: "",
    displayTypes: [],
    displayTypeOther: "",
    cardinalAttributes: [],
    scavengerQuestion: "",
    scavengerAnswer: "",
    storeHours: emptyCardinalStoreHours(),
    viewableAfterHours: false,
    competitionCategories: [],
    programCommitments: [],
    optionalParticipation: [],
    prizeOrSponsorshipDonation: "",
    authorizedName: defaults?.contactPerson || "",
    signature: "",
    signatureDate: todayIso,
  };
}

function cleanStringList(raw: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(raw)) return [];
  const allowedSet = new Set(allowed);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const val = String(item ?? "").trim();
    if (allowedSet.has(val) && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

export function validateCardinalChristmasForm(
  raw: unknown,
): { ok: true; value: CardinalChristmasFormDetails } | { ok: false; error: string } {
  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const nested =
    body.cardinalChristmas && typeof body.cardinalChristmas === "object"
      ? (body.cardinalChristmas as Record<string, unknown>)
      : body;

  const organizationName = String(
    nested.organizationName ?? body.company ?? body.businessName ?? "",
  ).trim();
  const contactPerson = String(
    nested.contactPerson ?? body.name ?? body.fullName ?? "",
  ).trim();
  const displayAddress = String(nested.displayAddress ?? "").trim();
  const phone = String(nested.phone ?? body.phone ?? "").trim();
  const email = String(nested.email ?? body.email ?? "")
    .trim()
    .toLowerCase();
  const websiteOrSocial = String(nested.websiteOrSocial ?? "").trim().slice(0, 300);

  if (!organizationName) {
    return { ok: false, error: "Enter your Business or Organization Name." };
  }
  if (organizationName.length > 200) {
    return { ok: false, error: "Business or Organization Name is too long." };
  }
  if (!contactPerson) {
    return { ok: false, error: "Enter a Contact Person name." };
  }
  if (contactPerson.length > 120) {
    return { ok: false, error: "Contact Person name is too long." };
  }
  if (!displayAddress) {
    return { ok: false, error: "Enter your Business Address / Display Location." };
  }
  if (displayAddress.length > 300) {
    return { ok: false, error: "Display location address is too long." };
  }
  if (!phone) {
    return { ok: false, error: "Enter a contact phone number." };
  }
  if (phone.length > 50) {
    return { ok: false, error: "Phone number is too long." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { ok: false, error: "Enter a valid email address." };
  }

  const participantTypes = cleanStringList(nested.participantTypes, CARDINAL_PARTICIPANT_TYPES);
  const participantTypeOther = String(nested.participantTypeOther ?? "").trim().slice(0, 150);
  if (participantTypes.length === 0) {
    return { ok: false, error: "Select at least one Participant Type." };
  }
  if (participantTypes.includes("Other") && !participantTypeOther) {
    return { ok: false, error: "Please specify your Participant Type under 'Other'." };
  }

  const cardinalName = String(nested.cardinalName ?? "").trim().slice(0, 150);
  const cardinalTheme = String(nested.cardinalTheme ?? "").trim().slice(0, 200);
  const cardinalDescription = String(nested.cardinalDescription ?? "").trim().slice(0, 1500);

  const displayTypes = cleanStringList(nested.displayTypes, CARDINAL_DISPLAY_TYPES);
  const displayTypeOther = String(nested.displayTypeOther ?? "").trim().slice(0, 150);
  if (displayTypes.length === 0) {
    return {
      ok: false,
      error: "Select at least one option under 'Our display will primarily be'.",
    };
  }
  if (displayTypes.includes("Other") && !displayTypeOther) {
    return { ok: false, error: "Please describe your display type under 'Other'." };
  }

  const cardinalAttributes = cleanStringList(
    nested.cardinalAttributes,
    CARDINAL_DISPLAY_ATTRIBUTES,
  );

  const scavengerQuestion = String(nested.scavengerQuestion ?? "").trim().slice(0, 300);
  const scavengerAnswer = String(nested.scavengerAnswer ?? "").trim().slice(0, 300);

  const rawHours =
    nested.storeHours && typeof nested.storeHours === "object"
      ? (nested.storeHours as Record<string, unknown>)
      : {};
  const storeHours: CardinalStoreHours = {
    monday: String(rawHours.monday ?? "").trim().slice(0, 120),
    tuesday: String(rawHours.tuesday ?? "").trim().slice(0, 120),
    wednesday: String(rawHours.wednesday ?? "").trim().slice(0, 120),
    thursday: String(rawHours.thursday ?? "").trim().slice(0, 120),
    friday: String(rawHours.friday ?? "").trim().slice(0, 120),
    saturday: String(rawHours.saturday ?? "").trim().slice(0, 120),
    sunday: String(rawHours.sunday ?? "").trim().slice(0, 120),
  };
  const viewableAfterHours = Boolean(nested.viewableAfterHours);

  const competitionCategories = cleanStringList(
    nested.competitionCategories,
    CARDINAL_COMPETITION_CATEGORIES,
  );

  const programCommitments = cleanStringList(
    nested.programCommitments,
    CARDINAL_PROGRAM_COMMITMENTS,
  );
  if (programCommitments.length < CARDINAL_PROGRAM_COMMITMENTS.length) {
    return {
      ok: false,
      error:
        "Please check all 8 Program Commitment items to register your display on the Cardinal Christmas Trail.",
    };
  }

  const optionalParticipation = cleanStringList(
    nested.optionalParticipation,
    CARDINAL_OPTIONAL_PARTICIPATION,
  );
  const prizeOrSponsorshipDonation = String(
    nested.prizeOrSponsorshipDonation ?? "",
  )
    .trim()
    .slice(0, 500);

  const authorizedName = String(nested.authorizedName ?? "").trim();
  const signature = String(nested.signature ?? "").trim();
  const signatureDate = String(nested.signatureDate ?? "").trim().slice(0, 40);

  if (!authorizedName) {
    return { ok: false, error: "Enter the Participant Name in the Authorization section." };
  }
  if (authorizedName.length > 120) {
    return { ok: false, error: "Authorized Participant Name is too long." };
  }
  if (!signature) {
    return { ok: false, error: "Type your signature in the Authorization section." };
  }
  if (signature.length > 120) {
    return { ok: false, error: "Signature is too long." };
  }
  if (!signatureDate) {
    return { ok: false, error: "Select or enter the Authorization Date." };
  }

  return {
    ok: true,
    value: {
      organizationName,
      contactPerson,
      displayAddress,
      phone,
      email,
      websiteOrSocial,
      participantTypes,
      participantTypeOther: participantTypes.includes("Other") ? participantTypeOther : "",
      cardinalName,
      cardinalTheme,
      cardinalDescription,
      displayTypes,
      displayTypeOther: displayTypes.includes("Other") ? displayTypeOther : "",
      cardinalAttributes,
      scavengerQuestion,
      scavengerAnswer,
      storeHours,
      viewableAfterHours,
      competitionCategories,
      programCommitments,
      optionalParticipation,
      prizeOrSponsorshipDonation,
      authorizedName,
      signature,
      signatureDate,
    },
  };
}

export function formatStoreHoursLine(hours: CardinalStoreHours, viewableAfterHours: boolean): string {
  const dayPairs = CARDINAL_STORE_DAYS.map(({ key, label }) => {
    const val = hours[key]?.trim();
    return val ? `${label.slice(0, 3)}: ${val}` : "";
  }).filter(Boolean);

  const base = dayPairs.length > 0 ? dayPairs.join("; ") : "Hours not specified";
  return viewableAfterHours ? `${base} (Viewable outside after hours)` : base;
}

export function formatCardinalChristmasNotesSummary(d: CardinalChristmasFormDetails): string {
  const pTypes = d.participantTypes
    .map((t) => (t === "Other" && d.participantTypeOther ? `Other (${d.participantTypeOther})` : t))
    .join(", ");
  const dTypes = d.displayTypes
    .map((t) => (t === "Other" && d.displayTypeOther ? `Other (${d.displayTypeOther})` : t))
    .join(", ");

  const parts: string[] = [
    `Location: ${d.displayAddress}`,
    `Type: ${pTypes}`,
  ];
  if (d.websiteOrSocial) parts.push(`Web/Social: ${d.websiteOrSocial}`);
  if (d.cardinalName || d.cardinalTheme) {
    parts.push(
      `Cardinal: ${d.cardinalName || "Unnamed"}${d.cardinalTheme ? ` (${d.cardinalTheme})` : ""}`,
    );
  }
  if (d.cardinalDescription) parts.push(`About Display: ${d.cardinalDescription}`);
  parts.push(`Display Type: ${dTypes}`);
  if (d.cardinalAttributes.length > 0) {
    parts.push(`Cardinal Placement: ${d.cardinalAttributes.join(", ")}`);
  }
  if (d.scavengerQuestion || d.scavengerAnswer) {
    parts.push(
      `Scavenger Q: ${d.scavengerQuestion || "TBD"} | A: ${d.scavengerAnswer || "TBD"}`,
    );
  }
  parts.push(`Viewing Hours: ${formatStoreHoursLine(d.storeHours, d.viewableAfterHours)}`);
  if (d.competitionCategories.length > 0) {
    parts.push(`Categories: ${d.competitionCategories.join(", ")}`);
  }
  if (d.optionalParticipation.length > 0) {
    parts.push(`Optional Participation: ${d.optionalParticipation.join(", ")}`);
  }
  if (d.prizeOrSponsorshipDonation) {
    parts.push(`Prize/Sponsorship Donation: ${d.prizeOrSponsorshipDonation}`);
  }
  parts.push(`Authorized: ${d.authorizedName} (Signed: ${d.signature} on ${d.signatureDate})`);

  return parts.join(" · ").slice(0, 4000);
}

export function formatCardinalChristmasEmailDetails(
  d: CardinalChristmasFormDetails,
): Record<string, string> {
  const pTypes = d.participantTypes
    .map((t) => (t === "Other" && d.participantTypeOther ? `Other: ${d.participantTypeOther}` : t))
    .join(", ");
  const dTypes = d.displayTypes
    .map((t) => (t === "Other" && d.displayTypeOther ? `Other: ${d.displayTypeOther}` : t))
    .join(", ");

  return {
    "Business / Organization Name": d.organizationName,
    "Contact Person": d.contactPerson,
    "Business Address / Display Location": d.displayAddress,
    Phone: d.phone,
    Email: d.email,
    "Website / Social Media": d.websiteOrSocial || "N/A",
    "Participant Type": pTypes,
    "Name of Your Cardinal": d.cardinalName || "TBD",
    "Cardinal Theme": d.cardinalTheme || "TBD",
    "About Cardinal / Display": d.cardinalDescription || "N/A",
    "Primary Display Type": dTypes,
    "Cardinal Characteristics": d.cardinalAttributes.length
      ? d.cardinalAttributes.join(", ")
      : "None selected",
    "Scavenger Hunt Question": d.scavengerQuestion || "TBD",
    "Scavenger Hunt Answer": d.scavengerAnswer || "TBD",
    "Monday Hours": d.storeHours.monday || "—",
    "Tuesday Hours": d.storeHours.tuesday || "—",
    "Wednesday Hours": d.storeHours.wednesday || "—",
    "Thursday Hours": d.storeHours.thursday || "—",
    "Friday Hours": d.storeHours.friday || "—",
    "Saturday Hours": d.storeHours.saturday || "—",
    "Sunday Hours": d.storeHours.sunday || "—",
    "Viewable Outside After Hours": d.viewableAfterHours ? "Yes" : "No",
    "Competition Categories": d.competitionCategories.length
      ? `${d.competitionCategories.join("; ")} (plus automatic Golden Cardinal – Grand Champion consideration)`
      : "Golden Cardinal – Grand Champion consideration",
    "Program Commitments Confirmed": `All ${d.programCommitments.length} program commitments agreed`,
    "Optional Community Participation": d.optionalParticipation.length
      ? d.optionalParticipation.join("; ")
      : "None selected",
    "Prize / Sponsorship Donation": d.prizeOrSponsorshipDonation || "None",
    "Authorized Participant Name": d.authorizedName,
    Signature: d.signature,
    "Authorization Date": d.signatureDate,
  };
}
