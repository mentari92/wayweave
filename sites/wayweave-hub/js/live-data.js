// language: JavaScript (ES Module), file: sites/wayweave-hub/js/live-data.js, runtime: Browser
// Free, zero-key, CORS-enabled live public APIs:
// 1. REST Countries (real capital, currency, language, coordinates)
// 2. open.er-api.com (live USD exchange rates)
// 3. Open-Meteo (live current weather at destination capital)

const countryCache = new Map();
let fxCache = null;

const WMO_LABELS = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Dense drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Rain showers",
  95: "Thunderstorm",
};

async function fetchJson(url, timeoutMs = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getUsdRates() {
  if (fxCache) return fxCache;
  const data = await fetchJson("https://open.er-api.com/v6/latest/USD");
  if (data?.rates) fxCache = data.rates;
  return fxCache;
}

/**
 * Fetch live real-world country profile, live exchange rate, and live capital weather.
 * @param {string} iso2
 */
export async function fetchLiveDestinationContext(iso2) {
  const code = String(iso2 || "").toUpperCase();
  if (!code) return null;

  let country = countryCache.get(code);
  const [rawCountry, rates] = await Promise.all([
    country ? Promise.resolve(null) : fetchJson(`https://restcountries.com/v3.1/alpha/${code}?fields=name,capital,currencies,languages,capitalInfo,latlng`),
    getUsdRates(),
  ]);

  if (!country && rawCountry) {
    const item = Array.isArray(rawCountry) ? rawCountry[0] : rawCountry;
    const currKey = item?.currencies ? Object.keys(item.currencies)[0] : "USD";
    const currObj = item?.currencies?.[currKey] || { symbol: "$", name: "US Dollar" };
    const coords = item?.capitalInfo?.latlng?.length === 2 ? item.capitalInfo.latlng : (item?.latlng || null);
    const langs = item?.languages ? Object.values(item.languages).slice(0, 2).join(", ") : "";
    country = {
      code,
      commonName: item?.name?.common || code,
      capital: item?.capital?.[0] || item?.name?.common || code,
      currencyCode: currKey,
      currencySymbol: currObj.symbol || currKey,
      languages: langs,
      lat: coords ? coords[0] : null,
      lng: coords ? coords[1] : null,
    };
    countryCache.set(code, country);
  }

  if (!country) return null;

  let weather = null;
  if (typeof country.lat === "number" && typeof country.lng === "number") {
    const w = await fetchJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${country.lat}&longitude=${country.lng}&current=temperature_2m,weather_code`
    );
    if (w?.current) {
      weather = {
        tempC: Math.round(w.current.temperature_2m),
        condition: WMO_LABELS[w.current.weather_code] || "Current weather",
      };
    }
  }

  const fxRate = rates?.[country.currencyCode] || null;
  return { ...country, fxRate, weather };
}

export function formatLocalPrice(usdAmount, liveCtx) {
  if (!liveCtx?.fxRate || !liveCtx.currencyCode || liveCtx.currencyCode === "USD") return "";
  const localVal = Math.round(Number(usdAmount || 0) * liveCtx.fxRate);
  return `≈ ${liveCtx.currencySymbol}${localVal.toLocaleString()} ${liveCtx.currencyCode}`;
}
