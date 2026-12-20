// GeoReach handlers: Location, IP geolocation, timezone, and email MX/deliverability verification toolkit.
// Only free, unauthenticated public data sources. No API keys.
export const UA = "Mozilla/5.0 (compatible; RolenodActor/1.0; +https://rolenod.com)";
export const TIMEOUT_MS = 10000;
export async function getJson(url, opts = {}) {
  const r = await fetch(url, { headers: { "user-agent": UA, accept: "application/json", ...(opts.headers || {}) }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!r.ok) throw new Error("Upstream HTTP " + r.status + " for " + new URL(url).host);
  return r.json();
}
export async function getText(url) {
  const r = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!r.ok) throw new Error("Upstream HTTP " + r.status + " for " + new URL(url).host);
  return { text: await r.text(), finalUrl: r.url, status: r.status, headers: Object.fromEntries(r.headers) };
}
const clean = s => String(s || "").trim();
export const host = t => { const s = clean(t); try { return new URL(s.includes("://") ? s : "https://" + s).hostname; } catch { throw new Error("Invalid domain/URL: " + s); } };
export const url = t => { const s = clean(t); return s.includes("://") ? s : "https://" + s; };
import dns from "node:dns/promises";
const FREE = new Set(["gmail.com","yahoo.com","outlook.com","hotmail.com","icloud.com","proton.me","protonmail.com","aol.com","gmx.com","yandex.com","mail.com"]);
const DISPOSABLE = new Set(["mailinator.com","10minutemail.com","guerrillamail.com","tempmail.com","yopmail.com","trashmail.com","sharklasers.com","getnada.com"]);
export const handlers = {
  "email-verify": async t => {
    const email = String(t).trim().toLowerCase();
    const syntaxOk = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email);
    const domain = email.split("@")[1] || "";
    let mx = [];
    if (syntaxOk) mx = await dns.resolveMx(domain).catch(() => []);
    mx.sort((a, b) => a.priority - b.priority);
    return { email, domain, syntaxOk, mxRecords: mx, freeProvider: FREE.has(domain), disposable: DISPOSABLE.has(domain), deliverable: syntaxOk && mx.length > 0, verdict: !syntaxOk ? "invalid-syntax" : !mx.length ? "no-mx" : DISPOSABLE.has(domain) ? "risky-disposable" : "deliverable" };
  },
  "ip-geo": async t => {
    const d = await getJson("https://ipwho.is/" + encodeURIComponent(String(t).trim()));
    if (d.success === false) throw new Error(d.message || "IP lookup failed");
    return { ip: d.ip, type: d.type, country: d.country, countryCode: d.country_code, region: d.region, city: d.city, lat: d.latitude, lon: d.longitude, timezone: d.timezone?.id, asn: d.connection?.asn, org: d.connection?.org, isp: d.connection?.isp };
  },
  "geocode": async t => {
    const d = await getJson("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&q=" + encodeURIComponent(String(t)));
    if (!d.length) throw new Error("No geocoding results");
    return { query: String(t), results: d.map(x => ({ name: x.display_name, lat: Number(x.lat), lon: Number(x.lon), type: x.type, category: x.category })) };
  },
  "timezone": async t => {
    const tz = String(t).trim(); const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const p = Object.fromEntries(fmt.formatToParts(now).map(x => [x.type, x.value]));
    return { timezone: tz, localTime: p.year + "-" + p.month + "-" + p.day + " " + p.hour + ":" + p.minute + ":" + p.second, utcOffset: p.timeZoneName, utcNow: now.toISOString() };
  },
};
