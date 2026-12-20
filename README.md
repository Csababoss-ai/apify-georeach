# GeoReach: IP Geolocation, Geocoding, Timezones & Email Verify

Built by **[Rolenod](https://rolenod.com)** — production data & intelligence tools for AI agents, developers, and automation workflows.

## What it does

IP geolocation, address geocoding, timezone conversion and email MX/deliverability checks using free public data. Zero API keys required.

- **email-verify**: Email syntax + MX/deliverability check (e.g. hello@gmail.com) — USD 0.003 per successful result.
- **ip-geo**: IP geolocation lookup (e.g. 8.8.8.8) — USD 0.003 per successful result.
- **geocode**: Address/place geocoding (e.g. Eiffel Tower, Paris) — USD 0.004 per successful result.
- **timezone**: Timezone current time & offset (e.g. Europe/Bucharest) — USD 0.002 per successful result.

## Input example

~~~json
{
  "mode": "ip-geo",
  "targets": [
    "8.8.8.8"
  ],
  "maxItems": 25
}
~~~

Works out of the box with empty input {} (defaults to email-verify for hello@gmail.com).

## Output

One clean JSON item per target in the default Apify Dataset with mode, target, ok, and a structured result. Failed targets are recorded with "ok": false and are **not charged**.

## Pricing

Pay-per-event: USD 0.005 per run start plus a small fee per successful result (see list above). No subscription, no API keys.

## Also available as an API & MCP server

- **RapidAPI Hub (credit card, free tier + paid plans):** [https://rapidapi.com/rolenod](https://rapidapi.com/rolenod)
- **Full API Catalog, x402 Pay-Per-Call & MCP Server:** [https://rolenod.com](https://rolenod.com)

## Related Rolenod Actors

[FinPulse](https://github.com/Csababoss-ai/apify-finpulse) · [DevIntel](https://github.com/Csababoss-ai/apify-devintel) · [DataForge](https://github.com/Csababoss-ai/apify-dataforge) · [GeoReach](https://github.com/Csababoss-ai/apify-georeach) · [SciIntel](https://github.com/Csababoss-ai/apify-sciintel) · [MediaForge](https://github.com/Csababoss-ai/apify-mediaforge) · [CloudPulse](https://github.com/Csababoss-ai/apify-cloudpulse)
