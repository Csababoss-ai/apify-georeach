// GeoReach Apify Actor by Rolenod. 100% public unauthenticated data sources, Pay-Per-Event via Actor.charge().
import { Actor, log } from "apify";
import { handlers } from "./lib/handlers.js";

const DEFAULT_MODE = "email-verify";
const DEFAULT_TARGETS = {"email-verify": ["hello@gmail.com"], "ip-geo": ["8.8.8.8"], "geocode": ["Eiffel Tower, Paris"], "timezone": ["Europe/Bucharest"]};

await Actor.init();
try {
  const input = (await Actor.getInput()) || {};
  const mode = Object.keys(handlers).includes(input.mode) ? input.mode : DEFAULT_MODE;
  const maxItems = Math.min(200, Math.max(1, Number(input.maxItems) || 25));
  const raw = Array.isArray(input.targets) && input.targets.length ? input.targets : DEFAULT_TARGETS[mode];
  const targets = raw.map(t => (typeof t === "string" ? t.trim() : t?.target)).filter(Boolean).slice(0, maxItems);

  await Actor.charge({ eventName: "apify-actor-start" }).catch(() => {});
  let ok = 0, failed = 0, limitHit = false;
  for (const target of targets) {
    if (limitHit) break;
    const row = { mode, target, ok: false };
    try {
      row.result = await handlers[mode](target);
      row.ok = true;
      const charge = await Actor.charge({ eventName: mode }).catch(err => { log.warning("charge failed: " + err?.message); return null; });
      if (charge && charge.eventChargeLimitReached) limitHit = true;
    } catch (err) {
      row.error = err?.message || String(err);
    }
    row.ok ? ok++ : failed++;
    await Actor.pushData(row);
  }
  const msg = "Done: " + ok + " ok, " + failed + " failed" + (limitHit ? " (stopped: spending limit reached)" : "") + ".";
  log.info(msg);
  await Actor.setStatusMessage(msg, { isTerminal: true });
} finally {
  await Actor.exit();
}
