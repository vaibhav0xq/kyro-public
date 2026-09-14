/* Public v1 read-surface vocabulary — the single source of truth for the
   endpoint paths, display templates, rate-limit header names and envelope
   discriminators that the browser surfaces (/check and the console
   playground) share with the OpenAPI contract (public/openapi-v1.yaml).

   Deliberately import-free so it stays server-safe, client-safe and loadable
   under Node's strip-types test runner.

   Boundary note (PORTAL_IA_DECISION_PACK.md §2): /check and the playground
   share REQUEST vocabulary only. Response handling stays split by design —
   /check absorbs rate limits into intake pacing while the playground displays
   raw envelopes and headers. Keep fetch logic, retry policy and rendering out
   of this file. */

/* Display templates exactly as the OpenAPI contract spells them. The console
   playground shows these on endpoint cards and in cURL snippets. */
export const V1_SCORE_TEMPLATE = "/api/v1/score/{wallet}";
export const V1_DECISION_TEMPLATE = "/api/v1/decision/{wallet}";
export const V1_INTERACTION_GRAPH_TEMPLATE = "/api/v1/interaction-graph/{wallet}";
export const V1_TRUST_TEMPLATE = "/api/v1/trust/{wallet}";
export const V1_DECISION_BATCH_PATH = "/api/v1/decision/batch";
export const V1_DECISION_RECEIPTS_PATH = "/api/v1/decision-receipts";

/* Request-path builders. Pure string construction: no trimming and no case
   normalization — callers keep their own input hygiene. */
export function v1ScorePath(wallet: string): string {
  return `/api/v1/score/${encodeURIComponent(wallet)}`;
}

export function v1DecisionPath(wallet: string, useCase?: string): string {
  const path = `/api/v1/decision/${encodeURIComponent(wallet)}`;
  return useCase ? `${path}?useCase=${encodeURIComponent(useCase)}` : path;
}

export function v1InteractionGraphPath(wallet: string): string {
  return `/api/v1/interaction-graph/${encodeURIComponent(wallet)}`;
}

export function v1InteractionGraphRefreshPath(wallet: string): string {
  return `/api/v1/interaction-graph/${encodeURIComponent(wallet)}/refresh`;
}

export function v1TrustPath(wallet: string): string {
  return `/api/v1/trust/${encodeURIComponent(wallet)}`;
}

export function v1ProfilePath(username: string): string {
  return `/api/v1/profile/${encodeURIComponent(username)}`;
}

/* Every v1 response is one of these two envelopes. Runtime validation stays
   with the consumer (the playground's model.ts parses defensively; /check
   checks the fields it uses) — these types document the contract for typed
   call sites. */
export type V1SuccessEnvelope<TData> = { ok: true; version: "v1"; data: TData };
export type V1ErrorEnvelope = {
  ok: false;
  version: "v1";
  error: { code: string; message: string };
};
export type V1Envelope<TData> = V1SuccessEnvelope<TData> | V1ErrorEnvelope;

/* Rate headers on every v1 response. Headers.get is case-insensitive per the
   fetch spec; lowercase mirrors how the docs present them. Raw strings by
   design: the playground displays them untouched, and /check's pacing ledger
   (noteRateHeaders in lib/intake-pacing) does its own numeric
   interpretation. */
export type V1RateHeaderSnapshot = {
  limit: string | null;
  remaining: string | null;
  reset: string | null;
  retryAfter: string | null;
};

export function readRateHeaders(headers: {
  get(name: string): string | null;
}): V1RateHeaderSnapshot {
  return {
    limit: headers.get("x-ratelimit-limit"),
    remaining: headers.get("x-ratelimit-remaining"),
    reset: headers.get("x-ratelimit-reset"),
    retryAfter: headers.get("retry-after")
  };
}
