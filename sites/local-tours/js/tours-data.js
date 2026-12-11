// language: JavaScript (ES Module), file: sites/local-tours/js/tours-data.js, runtime: Browser
// Independent local guides and airport transfer operators across 18 global destinations.

export const EXPERIENCES = [
  { id: "jp-kyoto-dawn-walk", destinationCode: "JP", city: "Kyoto", title: "Fushimi & Gion Dawn Cultural Walk + Tea Master", kind: "tour", durationHours: 4, pricePerPersonUsd: 64, otaTypicalUsd: 85 },
  { id: "jp-kix-transfer", destinationCode: "JP", city: "Osaka / Kyoto", title: "KIX / HND Airport Direct Private Transfer", kind: "transfer", durationHours: 1.5, pricePerPersonUsd: 42, otaTypicalUsd: 58 },
  { id: "id-ubud-culinary", destinationCode: "ID", city: "Ubud, Bali", title: "Morning Market, Subak Rice Walk & Family Kitchen", kind: "tour", durationHours: 5, pricePerPersonUsd: 45, otaTypicalUsd: 65 },
  { id: "id-dps-transfer", destinationCode: "ID", city: "Bali", title: "Ngurah Rai (DPS) Private Car Pickup + Local SIM", kind: "transfer", durationHours: 1.5, pricePerPersonUsd: 22, otaTypicalUsd: 34 },
  { id: "sg-hawker-night", destinationCode: "SG", city: "Singapore", title: "Chinatown & Tiong Bahru Hawker Heritage Trail", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 55, otaTypicalUsd: 72 },
  { id: "sg-sin-transfer", destinationCode: "SG", city: "Singapore", title: "Changi (SIN) Direct Private Arrival Transfer", kind: "transfer", durationHours: 1, pricePerPersonUsd: 28, otaTypicalUsd: 40 },
  { id: "th-chiangmai-craft", destinationCode: "TH", city: "Chiang Mai", title: "Old City Temple Dawn Walk & Northern Curry Kitchen", kind: "tour", durationHours: 4.5, pricePerPersonUsd: 38, otaTypicalUsd: 54 },
  { id: "th-cnx-transfer", destinationCode: "TH", city: "Chiang Mai", title: "CNX / BKK Private Airport Pickup", kind: "transfer", durationHours: 1, pricePerPersonUsd: 18, otaTypicalUsd: 28 },
  { id: "vn-hoian-craft", destinationCode: "VN", city: "Hoi An", title: "Ancient Town Backstreets & Coffee Roaster Walk", kind: "tour", durationHours: 4, pricePerPersonUsd: 34, otaTypicalUsd: 49 },
  { id: "vn-dad-transfer", destinationCode: "VN", city: "Da Nang / Hoi An", title: "Da Nang (DAD) Direct Private Car Transfer", kind: "transfer", durationHours: 1, pricePerPersonUsd: 16, otaTypicalUsd: 26 },
  { id: "my-penang-heritage", destinationCode: "MY", city: "Penang", title: "George Town Clan Jetties & Street Food Walk", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 36, otaTypicalUsd: 52 },
  { id: "kr-seoul-palace", destinationCode: "KR", city: "Seoul", title: "Bukchon Craft Studios & Gwangjang Night Food Walk", kind: "tour", durationHours: 4, pricePerPersonUsd: 58, otaTypicalUsd: 78 },
  { id: "kr-icn-transfer", destinationCode: "KR", city: "Seoul", title: "Incheon (ICN) Private Direct Arrival Pickup", kind: "transfer", durationHours: 1.5, pricePerPersonUsd: 38, otaTypicalUsd: 54 },
  { id: "pt-lisbon-fado", destinationCode: "PT", city: "Lisbon", title: "Alfama Backstreets Walk & Acoustic Fado Dinner", kind: "tour", durationHours: 4, pricePerPersonUsd: 68, otaTypicalUsd: 90 },
  { id: "fr-paris-marais", destinationCode: "FR", city: "Paris", title: "Le Marais Artisan Bakeries & Hidden Courtyards", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 74, otaTypicalUsd: 98 },
  { id: "it-florence-artisan", destinationCode: "IT", city: "Florence", title: "Oltrarno Leather & Ceramic Workshop Walk", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 70, otaTypicalUsd: 94 },
  { id: "es-seville-tapas", destinationCode: "ES", city: "Seville", title: "Triana Market & Evening Tapas Guild Walk", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 62, otaTypicalUsd: 84 },
  { id: "ch-lucerne-alpine", destinationCode: "CH", city: "Lucerne", title: "Mount Pilatus Ridge Walk & Alpine Cheese Tasting", kind: "tour", durationHours: 5, pricePerPersonUsd: 92, otaTypicalUsd: 122 },
  { id: "gb-london-arch", destinationCode: "GB", city: "London", title: "Bloomsbury Literary Pubs & Architecture Walk", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 66, otaTypicalUsd: 88 },
  { id: "au-melb-laneway", destinationCode: "AU", city: "Melbourne", title: "Fitzroy & CBD Specialty Coffee & Street Art Walk", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 58, otaTypicalUsd: 78 },
  { id: "nz-qt-fjord", destinationCode: "NZ", city: "Queenstown", title: "Arrowtown Heritage Trail & Vineyard Tasting", kind: "tour", durationHours: 4.5, pricePerPersonUsd: 82, otaTypicalUsd: 110 },
  { id: "ae-dubai-old", destinationCode: "AE", city: "Dubai", title: "Al Fahidi Creek Souks & Emirati Heritage Dinner", kind: "tour", durationHours: 4, pricePerPersonUsd: 64, otaTypicalUsd: 86 },
  { id: "tr-ist-bosphorus", destinationCode: "TR", city: "Istanbul", title: "Kadikoy Food Crossing & Private Bosphorus Boat", kind: "tour", durationHours: 4.5, pricePerPersonUsd: 56, otaTypicalUsd: 76 },
  { id: "us-nyc-bk", destinationCode: "US", city: "New York", title: "Brooklyn Architecture & Artisanal Food Walk", kind: "tour", durationHours: 3.5, pricePerPersonUsd: 72, otaTypicalUsd: 96 },
];

export function listLocalExperiences({ destinationCode }) {
  const dCode = String(destinationCode || "").toUpperCase();
  const items = EXPERIENCES.filter((e) => !dCode || e.destinationCode === dCode);
  return { ok: true, site: "WayWeave LocalTours Cooperative", count: items.length, experiences: items };
}

export function quoteDirectBundle({ destinationCode, guests = 2, includeTransfer = true }) {
  const dCode = String(destinationCode || "").toUpperCase();
  const g = Math.max(1, Number(guests) || 1);
  let items = EXPERIENCES.filter((e) => e.destinationCode === dCode);
  if (items.length === 0) {
    items = [
      { id: `${dCode.toLowerCase()}-local-walk`, destinationCode: dCode, city: dCode, title: `Independent ${dCode} Heritage Walk & Local Kitchen`, kind: "tour", durationHours: 4, pricePerPersonUsd: 48, otaTypicalUsd: 66 },
      { id: `${dCode.toLowerCase()}-airport-pickup`, destinationCode: dCode, city: dCode, title: `Direct Private Airport Arrival Transfer (${dCode})`, kind: "transfer", durationHours: 1.5, pricePerPersonUsd: 26, otaTypicalUsd: 38 },
    ];
  }

  const chosen = includeTransfer ? items : items.filter((i) => i.kind !== "transfer");
  const selected = chosen.length > 0 ? chosen : items;

  const listSubtotal = selected.reduce((sum, i) => sum + i.pricePerPersonUsd * g, 0);
  const otaSubtotal = selected.reduce((sum, i) => sum + i.otaTypicalUsd * g, 0);
  const bundleDiscount = selected.length >= 2 ? 0.12 : 0.08;
  const directBundleUsd = Math.round(listSubtotal * (1 - bundleDiscount));

  return {
    ok: true,
    site: "WayWeave LocalTours Cooperative",
    destinationCode: dCode,
    guests: g,
    selectedItems: selected.map((i) => ({ id: i.id, title: i.title, kind: i.kind, durationHours: i.durationHours })),
    otaReferenceTotalUsd: otaSubtotal,
    directBundleTotalUsd: directBundleUsd,
    estimatedSavingsVsPlatformUsd: Math.max(0, otaSubtotal - directBundleUsd),
    bundleNote: selected.length >= 2
      ? "Applied 12% direct local guide and airport transfer bundle discount."
      : "Applied 8% direct local operator rate.",
    holdCode: `WW-TOUR-${dCode}-${g}P`,
  };
}
