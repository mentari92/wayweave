// language: JavaScript (ES Module), file: sites/local-stay/js/stay-data.js, runtime: Browser
// Independent local boutique stays across 18 global destinations with direct negotiation.

export const STAYS = [
  { id: "kyoto-kamo-ryokan", destinationCode: "JP", city: "Kyoto", name: "Kamo River Machiya & Ryokan", baseNightlyUsd: 138, otaTypicalNightlyUsd: 172, maxGuests: 3, perks: ["Free breakfast", "Late check in", "Official visa booking letter"], directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Complimentary luggage forwarding to Kyoto Station" } },
  { id: "tokyo-yanaka-house", destinationCode: "JP", city: "Tokyo", name: "Yanaka Cedar House", baseNightlyUsd: 96, otaTypicalNightlyUsd: 118, maxGuests: 2, perks: ["Pocket WiFi included", "5 min to Yamanote Line", "Visa confirmation PDF"], directDiscountRules: { minNights3: 0.06, minNights5: 0.12, directBonus: "Free early bag drop from 9:00 AM" } },
  { id: "bali-ubud-teak-villa", destinationCode: "ID", city: "Ubud, Bali", name: "Sawah Teak Garden Villas", baseNightlyUsd: 88, otaTypicalNightlyUsd: 112, maxGuests: 4, perks: ["Private plunge pool", "Daily breakfast", "High speed fiber WiFi"], directDiscountRules: { minNights3: 0.10, minNights5: 0.18, directBonus: "Complimentary Balinese welcome dinner for 2" } },
  { id: "sg-tiong-bahru-loft", destinationCode: "SG", city: "Singapore", name: "Tiong Bahru Heritage Loft", baseNightlyUsd: 145, otaTypicalNightlyUsd: 180, maxGuests: 2, perks: ["MRT 3 min walk", "Self check in", "Flexible 24h cancellation"], directDiscountRules: { minNights3: 0.07, minNights5: 0.12, directBonus: "Local kopi breakfast voucher" } },
  { id: "th-chiangmai-lanna", destinationCode: "TH", city: "Chiang Mai", name: "Ping River Teak Courtyard", baseNightlyUsd: 74, otaTypicalNightlyUsd: 96, maxGuests: 3, perks: ["Organic breakfast", "Bicycle loan", "Visa booking letter"], directDiscountRules: { minNights3: 0.09, minNights5: 0.15, directBonus: "Free herbal spa session for 2" } },
  { id: "vn-hoian-lantern", destinationCode: "VN", city: "Hoi An", name: "Thu Bon Lantern House", baseNightlyUsd: 68, otaTypicalNightlyUsd: 89, maxGuests: 3, perks: ["Old town access", "Vietnamese breakfast", "Airport shuttle credit"], directDiscountRules: { minNights3: 0.09, minNights5: 0.16, directBonus: "Private lantern boat evening ride" } },
  { id: "my-penang-shophouse", destinationCode: "MY", city: "George Town, Penang", name: "Armenian Street Heritage House", baseNightlyUsd: 82, otaTypicalNightlyUsd: 105, maxGuests: 3, perks: ["Restored courtyard", "Artisan coffee bar", "Late checkout"], directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Curated Penang hawker tasting map" } },
  { id: "kr-seoul-ikseon-hanok", destinationCode: "KR", city: "Seoul", name: "Ikseon Courtyard Hanok", baseNightlyUsd: 110, otaTypicalNightlyUsd: 138, maxGuests: 2, perks: ["Heated ondol floor", "Korean breakfast", "Visa confirmation letter"], directDiscountRules: { minNights3: 0.07, minNights5: 0.13, directBonus: "Complimentary hanbok tea session" } },
  { id: "pt-lisbon-alfama", destinationCode: "PT", city: "Lisbon", name: "Alfama Sun Terrace Suites", baseNightlyUsd: 124, otaTypicalNightlyUsd: 156, maxGuests: 3, perks: ["Schengen visa letter", "Tagus river view", "Flexible dates"], directDiscountRules: { minNights3: 0.08, minNights5: 0.15, directBonus: "Bottle of Douro wine + early check in" } },
  { id: "fr-paris-marais", destinationCode: "FR", city: "Paris", name: "Maison Rue des Francs Atelier", baseNightlyUsd: 178, otaTypicalNightlyUsd: 224, maxGuests: 2, perks: ["Schengen visa letter", "Fresh bakery breakfast", "Courtyard quiet"], directDiscountRules: { minNights3: 0.07, minNights5: 0.13, directBonus: "Complimentary wine & cheese welcome" } },
  { id: "it-florence-oltrarno", destinationCode: "IT", city: "Florence", name: "Palazzo Oltrarno Residence", baseNightlyUsd: 152, otaTypicalNightlyUsd: 192, maxGuests: 3, perks: ["Schengen visa letter", "Artisan district", "Terrace espresso"], directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Skip the line gallery reservation help" } },
  { id: "es-seville-patio", destinationCode: "ES", city: "Seville", name: "Santa Cruz Orange Patio House", baseNightlyUsd: 118, otaTypicalNightlyUsd: 148, maxGuests: 3, perks: ["Schengen visa letter", "Rooftop plunge", "Breakfast included"], directDiscountRules: { minNights3: 0.08, minNights5: 0.15, directBonus: "Complimentary tapas evening voucher" } },
  { id: "ch-lucerne-lake", destinationCode: "CH", city: "Lucerne", name: "Pilatus Timber Lake Lodge", baseNightlyUsd: 210, otaTypicalNightlyUsd: 265, maxGuests: 2, perks: ["Schengen visa letter", "Local transit pass", "Alpine breakfast"], directDiscountRules: { minNights3: 0.07, minNights5: 0.12, directBonus: "Lake Lucerne steamer day pass" } },
  { id: "gb-london-bloomsbury", destinationCode: "GB", city: "London", name: "Bloomsbury Georgian Townhouse", baseNightlyUsd: 172, otaTypicalNightlyUsd: 218, maxGuests: 2, perks: ["UK visa booking letter", "Walk to British Museum", "Full breakfast"], directDiscountRules: { minNights3: 0.07, minNights5: 0.13, directBonus: "Complimentary afternoon tea for 2" } },
  { id: "au-melbourne-fitzroy", destinationCode: "AU", city: "Melbourne", name: "Fitzroy Foundry Loft Hotel", baseNightlyUsd: 134, otaTypicalNightlyUsd: 168, maxGuests: 3, perks: ["Local roastery coffee", "Tram stop outside", "Visa letter included"], directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Complimentary laneway coffee pass" } },
  { id: "nz-queenstown-cedar", destinationCode: "NZ", city: "Queenstown", name: "Wakatipu Cedar Ridge Suites", baseNightlyUsd: 162, otaTypicalNightlyUsd: 204, maxGuests: 3, perks: ["Lake & alpine view", "Fireplace lounge", "Visa letter included"], directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Complimentary hot pools pass" } },
  { id: "ae-dubai-alseef", destinationCode: "AE", city: "Dubai", name: "Al Seef Windtower Heritage Inn", baseNightlyUsd: 148, otaTypicalNightlyUsd: 188, maxGuests: 3, perks: ["Creek waterfront", "Arabic breakfast", "Late checkout"], directDiscountRules: { minNights3: 0.09, minNights5: 0.15, directBonus: "Complimentary abra sunset cruise" } },
  { id: "tr-istanbul-karakoy", destinationCode: "TR", city: "Istanbul", name: "Karakoy Stone Terrace Hotel", baseNightlyUsd: 106, otaTypicalNightlyUsd: 136, maxGuests: 3, perks: ["Bosphorus terrace", "Turkish breakfast", "Visa confirmation"], directDiscountRules: { minNights3: 0.09, minNights5: 0.16, directBonus: "Complimentary hammam welcome pass" } },
  { id: "us-nyc-brooklyn", destinationCode: "US", city: "New York", name: "Cobble Hill Brownstone Inn", baseNightlyUsd: 198, otaTypicalNightlyUsd: 248, maxGuests: 2, perks: ["Subway 4 min walk", "Local bakery breakfast", "Flexible cancel"], directDiscountRules: { minNights3: 0.07, minNights5: 0.12, directBonus: "Late 2 PM checkout included" } },
];

export function searchDirectStays({ destinationCode, guests = 2, maxNightlyUsd = 500 }) {
  const dCode = String(destinationCode || "").toUpperCase();
  const matches = STAYS.filter(
    (s) => (!dCode || s.destinationCode === dCode) && s.maxGuests >= Number(guests || 1) && s.baseNightlyUsd <= Number(maxNightlyUsd || 9999)
  );
  if (matches.length > 0 || !dCode) {
    return { ok: true, site: "WayWeave LocalStay Cooperative", count: matches.length, stays: matches };
  }
  // Dynamic partner cooperative listing for any of the 195 world countries
  const fallback = {
    id: `coop-${dCode.toLowerCase()}-house`,
    destinationCode: dCode,
    city: `${dCode} Central District`,
    name: `${dCode} Independent Heritage Guesthouse`,
    baseNightlyUsd: 95,
    otaTypicalNightlyUsd: 122,
    maxGuests: 4,
    perks: ["Daily local breakfast", "Direct host check in", "Official visa booking letter"],
    directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Complimentary local welcome transfer credit" },
  };
  return { ok: true, site: "WayWeave LocalStay Cooperative", count: 1, stays: [fallback] };
}

export function negotiateDirectQuote({ stayId, nights = 5, guests = 2, targetBudgetUsd = 0 }) {
  let stay = STAYS.find((s) => s.id === stayId);
  if (!stay && String(stayId || "").startsWith("coop-")) {
    const code = String(stayId).split("-")[1]?.toUpperCase() || "GL";
    stay = {
      id: stayId,
      destinationCode: code,
      city: `${code} Central District`,
      name: `${code} Independent Heritage Guesthouse`,
      baseNightlyUsd: 95,
      otaTypicalNightlyUsd: 122,
      maxGuests: 4,
      directDiscountRules: { minNights3: 0.08, minNights5: 0.14, directBonus: "Complimentary local welcome transfer credit" },
    };
  }
  if (!stay) return { ok: false, reason: `Unknown stayId "${stayId}".` };
  const n = Math.max(1, Number(nights) || 1);
  const g = Math.max(1, Number(guests) || 1);
  if (g > stay.maxGuests) return { ok: false, reason: `${stay.name} supports up to ${stay.maxGuests} guests.` };

  let discountPct = 0.04;
  if (n >= 5) discountPct = stay.directDiscountRules.minNights5;
  else if (n >= 3) discountPct = stay.directDiscountRules.minNights3;

  const listTotal = stay.baseNightlyUsd * n;
  const otaReferenceTotal = stay.otaTypicalNightlyUsd * n;
  let negotiatedTotal = Math.round(listTotal * (1 - discountPct));
  let counterNote = `Applied ${Math.round(discountPct * 100)}% direct length of stay discount.`;

  const target = Number(targetBudgetUsd) || 0;
  const floorTotal = Math.round(listTotal * (1 - discountPct - 0.04));
  if (target > 0 && target < negotiatedTotal) {
    if (target >= floorTotal) {
      negotiatedTotal = Math.round(target);
      counterNote = `Matched target budget at direct floor rate.`;
    } else {
      negotiatedTotal = floorTotal;
      counterNote = `Counter offered at lowest direct floor ($${floorTotal}).`;
    }
  }

  return {
    ok: true,
    site: "WayWeave LocalStay Cooperative",
    stayId: stay.id,
    stayName: stay.name,
    city: stay.city,
    nights: n,
    guests: g,
    otaReferenceTotalUsd: otaReferenceTotal,
    directNegotiatedTotalUsd: negotiatedTotal,
    nightlyEffectiveUsd: Math.round((negotiatedTotal / n) * 100) / 100,
    estimatedSavingsVsPlatformUsd: Math.max(0, otaReferenceTotal - negotiatedTotal),
    includedBonus: stay.directDiscountRules.directBonus,
    visaConfirmationIncluded: true,
    negotiationNote: counterNote,
    holdCode: `WW-STAY-${stay.destinationCode}-${String(n).padStart(2, "0")}X`,
  };
}
