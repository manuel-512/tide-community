# Security and data handling

TIDE Community Edition is intended for one person on a trusted computer. The local server has no account authentication or per-user budget controls. Keep it on loopback. Avoid public tunnels, shared machines and reverse proxies. Host and origin checks do not protect against another process on your machine.

## Data boundaries

- Editing, rendering, ZIP creation and browser storage are local. The server only serves a small list of public files and exposes two API routes.
- `GET /api/config` reports whether a key is present. `POST /api/generate` requires the configured key, a matching browser origin, an action header and a valid request. The server accepts one job at a time and does not retry. These safeguards do not cap provider charges.
- For AI requests, the local server sends a re-encoded image and prompt to the configured fal.ai endpoint. It retrieves results over HTTPS from fal.media hosts without forwarding the API key. See [provider.mjs](provider.mjs). Confirm that you may send the image and text to a third party.
- Treat your local environment, browser profile and Docker access as sensitive. Local media and presets are stored without application-level encryption. Saving an original preserves metadata, potentially including location. Clearing browser site data removes saved items for that origin.
- Keep credentials in a local environment variable or the ignored `.env` file. Never post configuration dumps, provider payloads or live keys. Revoke a disclosed key immediately and check provider usage.

## Reporting

Use a private maintainer channel or GitHub private vulnerability reporting when enabled. If neither is available, open a public issue asking for a private contact channel without disclosing the issue. Include the version, impact and a minimal reproduction using synthetic data in the private report.
