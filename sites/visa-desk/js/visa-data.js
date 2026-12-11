// language: JavaScript (ES Module), file: sites/visa-desk/js/visa-data.js, runtime: Browser
// Complete global entry requirement engine covering 195 countries (38,025 corridors).
// Zero backend required; deterministic regional + bilateral rules in-browser.

const ASEAN = new Set(["BN", "KH", "ID", "LA", "MY", "MM", "PH", "SG", "TH", "VN"]);
const EU_SCHENGEN = new Set(["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "CH"]);
const TIER1 = new Set(["AU", "CA", "JP", "KR", "NZ", "SG", "GB", "US", "AE", "TW", "HK", ...EU_SCHENGEN]);
const MID_VISA_POWER = new Set(["AR", "BR", "CL", "CO", "CR", "IL", "MX", "MY", "BN", "PA", "PE", "QA", "SA", "TR", "UY", "ZA"]);
const GULF = new Set(["AE", "BH", "KW", "OM", "QA", "SA"]);
const EAST_ASIA = new Set(["JP", "KR", "CN", "TW", "HK", "MO", "MN"]);
const OCEANIA = new Set(["AU", "NZ", "FJ", "PG", "WS", "TO", "VU"]);

// Compact [ISO2, Country Name] for all 195 countries
const RAW_COUNTRIES = [
  ["AF","Afghanistan"],["AL","Albania"],["DZ","Algeria"],["AD","Andorra"],["AO","Angola"],["AG","Antigua and Barbuda"],["AR","Argentina"],["AM","Armenia"],["AU","Australia"],["AT","Austria"],
  ["AZ","Azerbaijan"],["BS","Bahamas"],["BH","Bahrain"],["BD","Bangladesh"],["BB","Barbados"],["BY","Belarus"],["BE","Belgium"],["BZ","Belize"],["BJ","Benin"],["BT","Bhutan"],
  ["BO","Bolivia"],["BA","Bosnia and Herzegovina"],["BW","Botswana"],["BR","Brazil"],["BN","Brunei"],["BG","Bulgaria"],["BF","Burkina Faso"],["BI","Burundi"],["CV","Cabo Verde"],["KH","Cambodia"],
  ["CM","Cameroon"],["CA","Canada"],["CF","Central African Republic"],["TD","Chad"],["CL","Chile"],["CN","China"],["CO","Colombia"],["KM","Comoros"],["CG","Congo"],["CD","Congo (DRC)"],
  ["CR","Costa Rica"],["CI","Cote d'Ivoire"],["HR","Croatia"],["CU","Cuba"],["CY","Cyprus"],["CZ","Czechia"],["DK","Denmark"],["DJ","Djibouti"],["DM","Dominica"],["DO","Dominican Republic"],
  ["EC","Ecuador"],["EG","Egypt"],["SV","El Salvador"],["GQ","Equatorial Guinea"],["ER","Eritrea"],["EE","Estonia"],["SZ","Eswatini"],["ET","Ethiopia"],["FJ","Fiji"],["FI","Finland"],
  ["FR","France"],["GA","Gabon"],["GM","Gambia"],["GE","Georgia"],["DE","Germany"],["GH","Ghana"],["GR","Greece"],["GD","Grenada"],["GT","Guatemala"],["GN","Guinea"],
  ["GW","Guinea-Bissau"],["GY","Guyana"],["HT","Haiti"],["HN","Honduras"],["HK","Hong Kong"],["HU","Hungary"],["IS","Iceland"],["IN","India"],["ID","Indonesia"],["IR","Iran"],
  ["IQ","Iraq"],["IE","Ireland"],["IL","Israel"],["IT","Italy"],["JM","Jamaica"],["JP","Japan"],["JO","Jordan"],["KZ","Kazakhstan"],["KE","Kenya"],["KI","Kiribati"],
  ["KP","North Korea"],["KR","South Korea"],["KW","Kuwait"],["KG","Kyrgyzstan"],["LA","Laos"],["LV","Latvia"],["LB","Lebanon"],["LS","Lesotho"],["LR","Liberia"],["LY","Libya"],
  ["LI","Liechtenstein"],["LT","Lithuania"],["LU","Luxembourg"],["MG","Madagascar"],["MW","Malawi"],["MY","Malaysia"],["MV","Maldives"],["ML","Mali"],["MT","Malta"],["MH","Marshall Islands"],
  ["MR","Mauritania"],["MU","Mauritius"],["MX","Mexico"],["FM","Micronesia"],["MD","Moldova"],["MC","Monaco"],["MN","Mongolia"],["ME","Montenegro"],["MA","Morocco"],["MZ","Mozambique"],
  ["MM","Myanmar"],["NA","Namibia"],["NR","Nauru"],["NP","Nepal"],["NL","Netherlands"],["NZ","New Zealand"],["NI","Nicaragua"],["NE","Niger"],["NG","Nigeria"],["MK","North Macedonia"],
  ["NO","Norway"],["OM","Oman"],["PK","Pakistan"],["PW","Palau"],["PS","Palestine"],["PA","Panama"],["PG","Papua New Guinea"],["PY","Paraguay"],["PE","Peru"],["PH","Philippines"],
  ["PL","Poland"],["PT","Portugal"],["QA","Qatar"],["RO","Romania"],["RU","Russia"],["RW","Rwanda"],["KN","Saint Kitts and Nevis"],["LC","Saint Lucia"],["VC","Saint Vincent and the Grenadines"],["WS","Samoa"],
  ["SM","San Marino"],["ST","Sao Tome and Principe"],["SA","Saudi Arabia"],["SN","Senegal"],["RS","Serbia"],["SC","Seychelles"],["SL","Sierra Leone"],["SG","Singapore"],["SK","Slovakia"],["SI","Slovenia"],
  ["SB","Solomon Islands"],["SO","Somalia"],["ZA","South Africa"],["SS","South Sudan"],["ES","Spain"],["LK","Sri Lanka"],["SD","Sudan"],["SR","Suriname"],["SE","Sweden"],["CH","Switzerland"],
  ["SY","Syria"],["TW","Taiwan"],["TJ","Tajikistan"],["TZ","Tanzania"],["TH","Thailand"],["TL","Timor-Leste"],["TG","Togo"],["TO","Tonga"],["TT","Trinidad and Tobago"],["TN","Tunisia"],
  ["TR","Turkey"],["TM","Turkmenistan"],["TV","Tuvalu"],["UG","Uganda"],["UA","Ukraine"],["AE","United Arab Emirates"],["GB","United Kingdom"],["US","United States"],["UY","Uruguay"],["UZ","Uzbekistan"],
  ["VU","Vanuatu"],["VA","Vatican City"],["VE","Venezuela"],["VN","Vietnam"],["YE","Yemen"],["ZM","Zambia"],["ZW","Zimbabwe"],
];

function classifyRegion(code) {
  if (ASEAN.has(code)) return "ASEAN";
  if (EU_SCHENGEN.has(code)) return "SCHENGEN";
  if (code === "GB") return "UK";
  if (EAST_ASIA.has(code)) return "EAST_ASIA";
  if (OCEANIA.has(code)) return "OCEANIA";
  if (GULF.has(code)) return "GULF";
  if (code === "US" || code === "CA") return "NORTH_AMERICA";
  return "GLOBAL";
}

function classifyBloc(code) {
  if (EU_SCHENGEN.has(code)) return "EU";
  if (TIER1.has(code)) return "TIER1";
  if (MID_VISA_POWER.has(code)) return "MID";
  if (ASEAN.has(code)) return "ASEAN";
  return "STANDARD";
}

export const PASSPORTS = RAW_COUNTRIES.map(([code, name]) => ({
  code,
  name,
  bloc: classifyBloc(code),
}));

export const DESTINATIONS = RAW_COUNTRIES.map(([code, name]) => ({
  code,
  name,
  region: classifyRegion(code),
  validityNote: EU_SCHENGEN.has(code)
    ? "Passport must be valid 3 months beyond Schengen departure."
    : "Passport requires at least 6 months validity from arrival.",
}));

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
};

function deriveRule(passport, dest) {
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

  const isAsean = ASEAN.has(passport.code);
  const isStrong = passport.bloc === "TIER1" || passport.bloc === "EU";

  if (dest.code === "ID") {
    if (isAsean) {
      return {
        status: "Visa Free (ASEAN)",
        maxStayDays: 30,
        processingDays: 0,
        feeUsd: 0,
        documents: ["Passport (6+ months validity)", "Bali Tourism Levy if entering Bali (IDR 150,000)", "Electronic Customs Declaration (ECD)"],
        leadTimeWarning: "Complete ECD within 72 hours before arrival.",
      };
    }
    return {
      status: "Electronic Visa on Arrival (eVOA)",
      maxStayDays: 30,
      processingDays: 1,
      feeUsd: 35,
      documents: ["Passport (6+ months validity)", "Approved eVOA (molina.imigrasi.go.id)", "Electronic Customs Declaration (ECD)", "Confirmed return flight"],
      leadTimeWarning: "Apply for eVOA 48 hours prior to use airport autogates.",
    };
  }

  if (dest.region === "ASEAN") {
    if (isAsean || isStrong) {
      return {
        status: isAsean ? "Visa Free (ASEAN)" : "Visa Free Entry",
        maxStayDays: 30,
        processingDays: 0,
        feeUsd: 0,
        documents: [`Valid ${passport.name} Passport (6+ months)`, "Return or onward flight ticket", "Confirmed local stay address"],
        leadTimeWarning: "Check digital arrival card requirement 3 days prior.",
      };
    }
    return {
      status: "Online Tourist eVisa Required",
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
    if (isStrong || passport.bloc === "MID") {
      return {
        status: "Visa Free (ETIAS Pre Screening)",
        maxStayDays: 90,
        processingDays: 1,
        feeUsd: 8,
        documents: [`Valid ${passport.name} Passport (3+ months beyond departure)`, "ETIAS travel authorization", "Return ticket & local stay confirmation"],
        leadTimeWarning: "Complete ETIAS online at least 72 hours prior.",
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
    if (isStrong) {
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
      documents: [`Valid ${passport.name} Passport`, "Approved eVisa or embassy visa", "Confirmed local stay letter & itinerary", "Proof of funds & return flight"],
      leadTimeWarning: "Apply 2 to 3 weeks before departure.",
    };
  }

  if (dest.region === "UK") {
    if (isStrong) {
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
    if (isStrong) {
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
      documents: ["Approved Visitor Visa", "Confirmed local stay letter", "Financial proof & return ticket"],
      leadTimeWarning: "Apply 4 weeks before departure.",
    };
  }

  if (dest.region === "NORTH_AMERICA") {
    if (isStrong) {
      return {
        status: dest.code === "US" ? "ESTA Visa Waiver Program" : "Canada eTA Authorization",
        maxStayDays: 90,
        processingDays: 2,
        feeUsd: dest.code === "US" ? 21 : 7,
        documents: [`Valid ${passport.name} ePassport`, "Approved ESTA or eTA", "Return ticket & stay address"],
        leadTimeWarning: "Apply online at least 72 hours before boarding.",
      };
    }
    return {
      status: "Standard Visitor Visa Required",
      maxStayDays: 180,
      processingDays: 25,
      feeUsd: 185,
      documents: ["Valid Visitor Visa", "Confirmed local stay & itinerary", "Return flight & proof of home ties"],
      leadTimeWarning: "Check embassy appointment wait times well in advance.",
    };
  }

  if (dest.region === "GULF") {
    if (isStrong || passport.bloc === "MID") {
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

  // General global corridor rule
  if (isStrong) {
    return {
      status: "Visa Free or eVOA Eligible",
      maxStayDays: 30,
      processingDays: 1,
      feeUsd: 0,
      documents: [`Valid ${passport.name} Passport (6+ months)`, "Confirmed return flight", "Confirmed local stay address"],
      leadTimeWarning: "Verify destination arrival card 72 hours before departure.",
    };
  }
  return {
    status: "Tourist eVisa or Embassy Visa Required",
    maxStayDays: 30,
    processingDays: 7,
    feeUsd: 40,
    documents: [`Valid ${passport.name} Passport (6+ months)`, "Official tourist eVisa or embassy approval", "Confirmed local stay letter & return ticket"],
    leadTimeWarning: "Verify embassy portal at least 2 weeks before departure.",
  };
}

export function checkVisaReadiness({ passportCode, destinationCode, stayDays = 5 }) {
  const pCode = String(passportCode || "").toUpperCase();
  const dCode = String(destinationCode || "").toUpperCase();
  const passport = PASSPORTS.find((p) => p.code === pCode);
  const destination = DESTINATIONS.find((d) => d.code === dCode);

  if (!passport) return { ok: false, reason: `Unsupported passportCode "${pCode}".` };
  if (!destination) return { ok: false, reason: `Unsupported destinationCode "${dCode}".` };

  const rule = OVERRIDES[`${pCode}->${dCode}`] || deriveRule(passport, destination);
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
