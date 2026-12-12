// language: JavaScript (ES Module), file: sites/wayweave-hub/js/live-data.js, runtime: Browser
// Free, zero-key, CORS-enabled live public APIs:
// 1. World Countries dataset via jsDelivr CDN (CORS *, real capital, currency, language, coordinates)
// 2. open.er-api.com (CORS *, live USD exchange rates)
// 3. Open-Meteo (CORS *, live current weather at destination)

let allCountriesPromise = null;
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

async function getCountryMap() {
  if (countryCache.size > 0) return countryCache;
  if (!allCountriesPromise) {
    allCountriesPromise = fetchJson("https://cdn.jsdelivr.net/npm/world-countries@5.0.0/countries.json", 5000)
      .then((list) => {
        if (!Array.isArray(list)) {
          allCountriesPromise = null;
          return countryCache;
        }
        for (const item of list) {
          const code = String(item?.cca2 || "").toUpperCase();
          if (!code) continue;
          const currKey = item?.currencies ? Object.keys(item.currencies)[0] : "USD";
          const currObj = item?.currencies?.[currKey] || { symbol: "$", name: "US Dollar" };
          const coords = Array.isArray(item?.latlng) && item.latlng.length === 2 ? item.latlng : null;
          const langs = item?.languages ? Object.values(item.languages).slice(0, 2).join(", ") : "";
          countryCache.set(code, {
            code,
            commonName: item?.name?.common || code,
            capital: item?.capital?.[0] || item?.name?.common || code,
            currencyCode: currKey,
            currencySymbol: currObj.symbol || currKey,
            languages: langs,
            lat: coords ? coords[0] : null,
            lng: coords ? coords[1] : null,
          });
        }
        return countryCache;
      });
  }
  return allCountriesPromise;
}

/**
 * Fetch live real-world country profile, live exchange rate, and live capital weather.
 * @param {string} iso2
 */
export async function fetchLiveDestinationContext(iso2) {
  const code = String(iso2 || "").toUpperCase();
  if (!code) return null;

  const [map, rates] = await Promise.all([getCountryMap(), getUsdRates()]);
  const country = map.get(code);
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
