// language: JavaScript (ES Module), file: sites/visa-desk/js/visa-data.js, runtime: Browser
// Global public entry requirement rules covering 40 passports and 18 destinations.
// Zero backend required; all policy checks run deterministically in the browser.

export const PASSPORTS = [
  { code: "ID", name: "Indonesia", bloc: "ASEAN" },
  { code: "MY", name: "Malaysia", bloc: "ASEAN_STRONG" },
  { code: "SG", name: "Singapore", bloc: "TIER1" },
  { code: "TH", name: "Thailand", bloc: "ASEAN" },
  { code: "VN", name: "Vietnam", bloc: "ASEAN" },
  { code: "PH", name: "Philippines", bloc: "ASEAN" },
  { code: "BN", name: "Brunei", bloc: "ASEAN_STRONG" },
  { code: "JP", name: "Japan", bloc: "TIER1" },
  { code: "KR", name: "South Korea", bloc: "TIER1" },
  { code: "CN", name: "China", bloc: "STANDARD" },
  { code: "TW", name: "Taiwan", bloc: "TIER1" },
  { code: "HK", name: "Hong Kong", bloc: "TIER1" },
  { code: "IN", name: "India", bloc: "STANDARD" },
  { code: "PK", name: "Pakistan", bloc: "STANDARD" },
  { code: "BD", name: "Bangladesh", bloc: "STANDARD" },
  { code: "AU", name: "Australia", bloc: "TIER1" },
  { code: "NZ", name: "New Zealand", bloc: "TIER1" },
  { code: "US", name: "United States", bloc: "TIER1" },
  { code: "CA", name: "Canada", bloc: "TIER1" },
  { code: "MX", name: "Mexico", bloc: "MID" },
  { code: "BR", name: "Brazil", bloc: "MID" },
  { code: "AR", name: "Argentina", bloc: "MID" },
  { code: "GB", name: "United Kingdom", bloc: "TIER1" },
  { code: "DE", name: "Germany", bloc: "EU" },
  { code: "FR", name: "France", bloc: "EU" },
  { code: "NL", name: "Netherlands", bloc: "EU" },
  { code: "IT", name: "Italy", bloc: "EU" },
  { code: "ES", name: "Spain", bloc: "EU" },
  { code: "PT", name: "Portugal", bloc: "EU" },
  { code: "CH", name: "Switzerland", bloc: "EU" },
  { code: "SE", name: "Sweden", bloc: "EU" },
  { code: "NO", name: "Norway", bloc: "EU" },
  { code: "PL", name: "Poland", bloc: "EU" },
  { code: "IE", name: "Ireland", bloc: "EU" },
  { code: "TR", name: "Turkey", bloc: "MID" },
  { code: "AE", name: "United Arab Emirates", bloc: "TIER1" },
  { code: "SA", name: "Saudi Arabia", bloc: "MID" },
  { code: "QA", name: "Qatar", bloc: "MID" },
  { code: "ZA", name: "South Africa", bloc: "MID" },
  { code: "EG", name: "Egypt", bloc: "STANDARD" },
];

export const DESTINATIONS = [
  { code: "JP", name: "Japan (Kyoto & Tokyo)", region: "EAST_ASIA", currency: "JPY", validityNote: "Passport must remain valid for the duration of your stay." },
  { code: "ID", name: "Indonesia (Ubud, Bali)", region: "ASEAN", currency: "IDR", validityNote: "Passport requires at least 6 months validity from arrival." },
  { code: "SG", name: "Singapore", region: "ASEAN", currency: "SGD", validityNote: "Passport requires at least 6 months validity from arrival." },
  { code: "TH", name: "Thailand (Bangkok & Chiang Mai)", region: "ASEAN", currency: "THB", validityNote: "Passport requires at least 6 months validity from arrival." },
  { code: "VN", name: "Vietnam (Hoi An & Hanoi)", region: "ASEAN", currency: "VND", validityNote: "Passport requires at least 6 months validity from arrival." },
  { code: "MY", name: "Malaysia (Penang & Kuala Lumpur)", region: "ASEAN", currency: "MYR", validityNote: "Passport requires at least 6 months validity from arrival." },
  { code: "KR", name: "South Korea (Seoul & Gyeongju)", region: "EAST_ASIA", currency: "KRW", validityNote: "Passport must be valid for stay; 6 months recommended." },
  { code: "PT", name: "Portugal (Lisbon & Porto)", region: "SCHENGEN", currency: "EUR", validityNote: "Passport must be valid 3 months beyond Schengen departure." },
  { code: "FR", name: "France (Paris & Provence)", region: "SCHENGEN", currency: "EUR", validityNote: "Passport must be valid 3 months beyond Schengen departure." },
  { code: "IT", name: "Italy (Florence & Rome)", region: "SCHENGEN", currency: "EUR", validityNote: "Passport must be valid 3 months beyond Schengen departure." },
  { code: "ES", name: "Spain (Seville & Barcelona)", region: "SCHENGEN", currency: "EUR", validityNote: "Passport must be valid 3 months beyond Schengen departure." },
  { code: "CH", name: "Switzerland (Lucerne & Zurich)", region: "SCHENGEN", currency: "CHF", validityNote: "Passport must be valid 3 months beyond Schengen departure." },
  { code: "GB", name: "United Kingdom (London & Edinburgh)", region: "UK", currency: "GBP", validityNote: "Passport must remain valid for the full length of stay." },
  { code: "AU", name: "Australia (Melbourne & Sydney)", region: "OCEANIA", currency: "AUD", validityNote: "Passport requires 6 months validity recommended." },
  { code: "NZ", name: "New Zealand (Queenstown & Auckland)", region: "OCEANIA", currency: "NZD", validityNote: "Passport must be valid 3 months beyond departure." },
  { code: "AE", name: "United Arab Emirates (Dubai & Abu Dhabi)", region: "GULF", currency: "AED", validityNote: "Passport requires at least 6 months validity from arrival." },
  { code: "TR", name: "Turkey (Istanbul & Cappadocia)", region: "EURASIA", currency: "TRY", validityNote: "Passport requires at least 150 days validity from arrival." },
  { code: "US", name: "United States (New York & California)", region: "NORTH_AMERICA", currency: "USD", validityNote: "Passport must be valid for stay or 6 months beyond." },
];

const ASEAN_CODES = new Set(["ID", "MY", "SG", "TH", "VN", "PH", "BN"]);

const OVERRIDES = {
  "ID->JP": {
    status: "Visa Waiver (JAVES ePassport) or Short Term Visa",
    maxStayDays: 15,
    processingDays: 3,
    feeUsd: 0,
    documents: [
      "Indonesian ePassport registered online via JAVES (free, valid 3 years)",
      "Confirmed return or onward flight ticket",
      "Confirmed local accommodation booking letter",
      "Visit Japan Web QR code for immigration and customs",
    ],
    leadTimeWarning: "Register your ePassport on JAVES at least 5 business days before departure.",
  },
  "ID->TR": {
    status: "Visa Free Entry",
    maxStayDays: 30,
    processingDays: 0,
    feeUsd: 0,
    documents: ["Valid Indonesian Passport (150+ days validity)", "Return flight ticket", "Confirmed hotel address"],
    leadTimeWarning: "No advance visa required for stays up to 30 days.",
  },
  "ID->VN": {
    status: "Visa Free (ASEAN)",
    maxStayDays: 30,
    processingDays: 0,
    feeUsd: 0,
    documents: ["Valid Passport (6+ months validity)", "Return or onward flight proof", "Confirmed local stay address"],
    leadTimeWarning: "No advance visa required for ASEAN citizens.",
  },
  "ID->TH": {
    status: "Visa Free (ASEAN)",
    maxStayDays: 30,
    processingDays: 0,
    feeUsd: 0,
    documents: ["Valid Passport (6+ months validity)", "Return flight ticket", "Proof of accommodation"],
    leadTimeWarning: "No advance visa required for stays up to 30 days.",
  },
  "ID->MY": {
    status: "Visa Free (ASEAN)",
    maxStayDays: 30,
    processingDays: 0,
    feeUsd: 0,
    documents: ["Valid Passport (6+ months validity)", "Malaysia Digital Arrival Card (MDAC)", "Confirmed accommodation"],
    leadTimeWarning: "Submit free MDAC online within 3 days before arrival.",
  },
  "ID->SG": {
    status: "Visa Free (ASEAN)",
    maxStayDays: 30,
    processingDays: 0,
    feeUsd: 0,
    documents: ["Valid Passport (6+ months validity)", "SG Arrival Card (submitted within 3 days prior)", "Confirmed onward ticket"],
    leadTimeWarning: "Submit free SG Arrival Card up to 3 days before arrival.",
  },
};

function deriveRegionalRule(passport, dest) {
  if (passport.code === dest.code) {
    return {
      status: "Domestic Travel (No Visa Required)",
      maxStayDays: 365,
      processingDays: 0,
      feeUsd: 0,
      documents: [`Valid ${passport.name} National ID or Passport`],
      leadTimeWarning: "No visa required for domestic travel.",
    };
  }

  const isAsean = ASEAN_CODES.has(passport.code);
  const isStrong = passport.bloc === "TIER1" || passport.bloc === "EU";

  if (dest.code === "ID") {
    if (isAsean) {
      return {
        status: "Visa Free (ASEAN)",
        maxStayDays: 30,
        processingDays: 0,
        feeUsd: 0,
        documents: ["Passport (6+ months validity)", "Bali Tourism Levy (IDR 150,000)", "Electronic Customs Declaration (ECD)"],
        leadTimeWarning: "Complete ECD within 72 hours before arrival.",
      };
    }
    return {
      status: "Electronic Visa on Arrival (eVOA)",
      maxStayDays: 30,
      processingDays: 1,
      feeUsd: 35,
      documents: ["Passport (6+ months validity)", "Approved eVOA (molina.imigrasi.go.id)", "Bali Tourism Levy (IDR 150,000)", "Electronic Customs Declaration (ECD)"],
      leadTimeWarning: "Apply for eVOA 48 hours prior to use airport autogates.",
    };
  }

  if (dest.region === "ASEAN") {
    if (isAsean || isStrong) {
      return {
        status: "Visa Free Entry",
        maxStayDays: 30,
        processingDays: 0,
        feeUsd: 0,
        documents: [`Valid ${passport.name} Passport (6+ months)`, "Return or onward flight ticket", "Confirmed local accommodation address"],
        leadTimeWarning: "Check digital arrival card requirement 3 days before arrival.",
      };
    }
    return {
      status: "Online eVisa Required",
      maxStayDays: 30,
      processingDays: 5,
      feeUsd: 30,
      documents: [`Valid ${passport.name} Passport (6+ months)`, "Approved official eVisa", "Confirmed return flight & local stay letter"],
      leadTimeWarning: "Apply at least 10 business days before departure.",
    };
  }

  if (dest.region === "SCHENGEN") {
    if (passport.bloc === "EU") {
      return {
        status: "Freedom of Movement (EU / Schengen)",
        maxStayDays: 90,
        processingDays: 0,
        feeUsd: 0,
        documents: [`Valid ${passport.name} Passport or National ID Card`],
        leadTimeWarning: "No visa required within Schengen.",
      };
    }
    if (isStrong || passport.bloc === "ASEAN_STRONG" || passport.bloc === "MID") {
      return {
        status: "Visa Free (ETIAS Pre Screening Ready)",
        maxStayDays: 90,
        processingDays: 1,
        feeUsd: 8,
        documents: [`Valid ${passport.name} Passport (3+ months beyond departure)`, "ETIAS travel authorization", "Return ticket & accommodation proof"],
        leadTimeWarning: "Complete online ETIAS authorization at least 72 hours prior.",
      };
    }
    return {
      status: "Schengen Short Stay Visa (Type C) Required",
      maxStayDays: 90,
      processingDays: 15,
      feeUsd: 98,
      documents: [
        "Schengen Type C visa & biometric appointment",
        "Travel medical insurance (minimum EUR 30,000 coverage)",
        "Confirmed local stay booking letter & daily itinerary",
        "Bank statements (last 3 months) & return flight reservation",
      ],
      leadTimeWarning: "Apply 4 to 8 weeks before departure.",
    };
  }

  if (dest.region === "EAST_ASIA") {
    if (isStrong || passport.bloc === "ASEAN_STRONG") {
      return {
        status: "Visa Free Entry",
        maxStayDays: 90,
        processingDays: 0,
        feeUsd: 0,
        documents: [`Valid ${passport.name} Passport`, "Return or onward flight proof", "Confirmed local stay address"],
        leadTimeWarning: "No advance visa required.",
      };
    }
    return {
      status: "Short Term Tourist Visa or eVisa Required",
      maxStayDays: 30,
      processingDays: 8,
      feeUsd: 35,
      documents: [`Valid ${passport.name} Passport`, "Approved eVisa or embassy sticker", "Confirmed local stay letter & itinerary", "Proof of funds & return flight"],
      leadTimeWarning: "Apply 2 to 3 weeks before departure.",
    };
  }

  if (dest.region === "UK") {
    if (isStrong || passport.bloc === "ASEAN_STRONG") {
      return {
        status: "UK Electronic Travel Authorisation (ETA)",
        maxStayDays: 180,
        processingDays: 2,
        feeUsd: 13,
        documents: [`Valid ${passport.name} Passport`, "Approved UK ETA linked to passport", "Return flight & accommodation address"],
        leadTimeWarning: "Apply for UK ETA at least 3 business days before travel.",
      };
    }
    return {
      status: "UK Standard Visitor Visa Required",
      maxStayDays: 180,
      processingDays: 15,
      feeUsd: 145,
      documents: ["UK Standard Visitor Visa", "Confirmed local stay booking letter", "Bank statements & employment letter", "Return flight itinerary"],
      leadTimeWarning: "Apply 4 to 6 weeks before departure.",
    };
  }

  if (dest.region === "OCEANIA") {
    if (isStrong || passport.bloc === "ASEAN_STRONG") {
      return {
        status: "Electronic Travel Authority (ETA / NZeTA)",
        maxStayDays: 90,
        processingDays: 2,
        feeUsd: 15,
        documents: [`Valid ${passport.name} Passport`, "Approved ETA / NZeTA", "Confirmed accommodation & return flight"],
        leadTimeWarning: "Submit ETA online at least 72 hours before departure.",
      };
    }
    return {
      status: "Online Visitor Visa Required",
      maxStayDays: 90,
      processingDays: 14,
      feeUsd: 125,
      documents: ["Approved Visitor Visa (Subclass 600 / NZ Visitor)", "Confirmed local stay letter", "Financial proof & return ticket"],
      leadTimeWarning: "Apply 4 weeks before departure.",
    };
  }

  if (dest.region === "GULF" || dest.region === "EURASIA") {
    if (isStrong || passport.bloc === "ASEAN_STRONG") {
      return {
        status: "Visa Free or Free Visa on Arrival",
        maxStayDays: 30,
        processingDays: 0,
        feeUsd: 0,
        documents: [`Valid ${passport.name} Passport (6+ months)`, "Confirmed return ticket", "Confirmed accommodation address"],
        leadTimeWarning: "No advance visa required.",
      };
    }
    return {
      status: "Online Tourist eVisa Required",
      maxStayDays: 30,
      processingDays: 4,
      feeUsd: 55,
      documents: [`Valid ${passport.name} Passport (6+ months)`, "Approved tourist eVisa", "Confirmed hotel & return flight"],
      leadTimeWarning: "Apply at least 7 business days before departure.",
    };
  }

  // NORTH_AMERICA (US)
  if (isStrong) {
    return {
      status: "ESTA Visa Waiver Program",
      maxStayDays: 90,
      processingDays: 2,
      feeUsd: 21,
      documents: [`Valid ${passport.name} ePassport`, "Approved ESTA authorization", "Return ticket & US stay address"],
      leadTimeWarning: "Apply for ESTA at least 72 hours before boarding.",
    };
  }
  return {
    status: "US B1/B2 Visitor Visa Required",
    maxStayDays: 180,
    processingDays: 30,
    feeUsd: 185,
    documents: ["Valid B1/B2 US Visa", "Confirmed local stay & itinerary", "Return flight & proof of home ties"],
    leadTimeWarning: "Check embassy interview wait times well in advance.",
  };
}

export function checkVisaReadiness({ passportCode, destinationCode, stayDays = 5 }) {
  const pCode = String(passportCode || "").toUpperCase();
  const dCode = String(destinationCode || "").toUpperCase();
  const passport = PASSPORTS.find((p) => p.code === pCode);
  const destination = DESTINATIONS.find((d) => d.code === dCode);

  if (!passport) {
    return { ok: false, reason: `Unsupported passportCode "${pCode}".` };
  }
  if (!destination) {
    return { ok: false, reason: `Unsupported destinationCode "${dCode}".` };
  }

  const rule = OVERRIDES[`${pCode}->${dCode}`] || deriveRegionalRule(passport, destination);
  const daysNum = Number(stayDays) || 5;
  const durationOk = daysNum <= rule.maxStayDays;

  return {
    ok: true,
    site: "WayWeave VisaDesk",
    passport: passport.name,
    passportCode: pCode,
    destination: destination.name,
    destinationCode: dCode,
    requestedStayDays: daysNum,
    durationCompliant: durationOk,
    visaStatus: rule.status,
    maxStayDays: rule.maxStayDays,
    estimatedProcessingDays: rule.processingDays,
    governmentFeeUsd: rule.feeUsd,
    passportValidityRule: destination.validityNote,
    requiredDocuments: rule.documents,
    leadTimeWarning: durationOk
      ? rule.leadTimeWarning
      : `Requested stay (${daysNum} days) exceeds standard ${rule.maxStayDays} day limit.`,
    privacyNote: "Zero personal identity fields leave your browser.",
  };
}
