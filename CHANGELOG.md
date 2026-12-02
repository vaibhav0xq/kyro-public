# Changelog

Notable changes to the public Kyro repository. The hosted service ships continuously; this file tracks what is published here.

## v1.3.0 - 2026-12-02

Sync of the public surface after self-serve paid plans launched in the hosted service.

- Pricing page: Plus is $5 and Pro is $20 per 30 days, prepaid in USDC on Arc from the Kyro Console, with 3 days of grace and no automatic renewal. Plan cards link to the console instead of request emails, and the page lists Kyro's only payment address so a payer can cross-check what their wallet shows. Plan limits are unchanged.
- Developer page and docs authentication page: paid plan wording follows the same change. The docs changelog gains a December entry.
- The payment flow itself (checkout, on-chain verification and billing records) runs only in the hosted service and is not mirrored here.
- Dependencies: Next.js 15.5.29 and sharp 0.35.6 for the app, Next.js 16.4.6 for the docs site, lockfile refreshes for the SDK. `npm audit` reports no known vulnerabilities in the app and docs site.

## v1.2.0 - 2026-09-20

Sync of the public surface with the hosted service after the Arc mainnet switch.

- Arc mainnet is the primary network since 16 September 2026. Copy on the developer page, the pricing page and the integration card now says beta instead of testnet beta and names Arc mainnet as the live network.
- Docs site: the changelog gains a September entry, data coverage documents the `Arc` and `Arc Testnet` rows, the decision API example shows both rows and the authentication page follows the same wording.
- README: the Arc network status section states the mainnet switch, the testnet rows kept as labeled history and the mainnet attestation verification.
- No dependency changes.

## v1.1.0 - 2026-09-14

Sync of the public surface with the hosted service as it stands before the Arc mainnet launch.

- Arc network registry: `lib/arc-chains.ts` is now part of the mirror. It knows Arc Testnet and Arc mainnet, keeps testnet primary until the hosted service is switched and fails closed on a partially configured mainnet. Explorer links resolve per chain through it.
- Kyro Console: the header, landing page and developer page now link to [console.thekyro.co](https://console.thekyro.co), the hosted organization surface for plans, keys and usage. The console itself is not mirrored.
- Developer page: quickstart for the published SDK, a batch decision example and a pointer to the [kyro-devkit](https://github.com/vaibhav0xq/kyro-devkit) repository.
- Interaction graph: per-counterparty native value (exact native-unit decimal strings) in the OpenAPI contract, the generated SDK types and the API reference. `capabilities.value` is now true.
- Pricing page rendered in the marketing shell, plan copy refreshed; the plan ladder published here gains `refreshStartsPerDay`.
- App surface: error and not found pages, `robots.txt` and `sitemap.xml`, the current check, landing, attestation and dashboard surfaces.
- Docs site: source restructured under a route group, new pages for safe integration, privacy, terms and the interaction graph endpoints, brand icons.
- Terms and privacy now live on the docs site; `/terms` and `/privacy` redirect there. The repository copies (`TERMS.md`, `PRIVACY.md`) carry the Aug 14, 2026 versions.
- Next.js updated to 15.5.25.
- Offline test suite updated for the repriced anonymous intake (8 units per start within the 20 unit window).

## v1.0.0 - 2026-08-14

Full refresh of the public mirror around the hosted Kyro platform. The app surface was synced again with the hosted service on 2026-08-27.

- Replaced the legacy full app mirror with a curated surface: the current app frontend, client safe libraries, the frozen v1 OpenAPI contract with its PDF edition, the TypeScript SDK, the docs site source and runnable API examples.
- Server internals (API routes, the scoring and decision pipeline, data providers and persistence) now run only in the hosted service and are no longer mirrored here.
- The receipt share page now reads from the public v1 receipts API.
- Local runs proxy API calls to the hosted service, so the app surface works without any server code in this repository.
- Added the MIT license with the brand asset carve out described in the README.
- Synced the app surface with the hosted service: a wallet network notice with one tap switch back to Ethereum, the dashboard interaction graph card and trust evidence strip, the public pricing page and the current check, landing and dashboard surfaces.

## v0.2.1 - 2026-08-09

Rebranded the public mirror to Kyro.

## v0.2.0 - 2026-08-06

Clarified the Arc positioning and refreshed the README.

## v0.1.2 - 2026-07-21

Documentation polish for the public repository.

## v0.1.1 - 2026-07-17

First public mirror of the app under the Arc Identity brand.
