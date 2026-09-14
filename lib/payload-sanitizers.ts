import type { ChainSnapshot } from "@/lib/types";
import { isProviderCoverageRestriction } from "@/lib/chain-status";

/* Pure payload sanitizers, moved verbatim out of lib/api-contract.ts (s2).
   This module must stay free of next/server and every other Next-runtime
   import so strip-types gates can import the sanitizer laws directly.
   lib/api-contract re-exports every previously-public name, so existing
   route imports stay stable — new code may import from either surface. */

export function sanitizeRefreshError(value?: string | null) {
  if (!value) return null;
  return "Some wallet intelligence is temporarily unavailable. Cached data is still safe to use.";
}

export function publicSource(source?: string | null) {
  const normalized = (source ?? "").toLowerCase();
  if (!normalized) return "unavailable";
  if (normalized.includes("live") || normalized.includes("rpc")) return "arc_rpc";
  if (normalized.includes("verified") || normalized.includes("attestation")) return "verified_attestation_context";
  if (normalized.includes("unavailable")) return "unavailable";
  // Keep the standing provider-plan limitation label distinct so clients can tell a
  // permanent coverage gap apart from a transient failure after sanitization.
  if (normalized === "limited_provider_required") return "limited_provider_required";
  if (normalized.includes("limited") || normalized.includes("not_configured") || normalized.includes("error")) return "limited_coverage";
  return "cached_wallet_intelligence";
}

function publicCoverageMessage(status?: string | null) {
  const normalized = (status ?? "").toLowerCase();
  if (normalized === "indexed") return null;
  if (normalized === "no_activity") return null;
  return "Some chain data is temporarily unavailable.";
}

export function sanitizeChainSnapshot(chain: ChainSnapshot): ChainSnapshot {
  return {
    ...chain,
    counterpartyAddresses: [],
    providerSource: publicSource(chain.providerSource),
    errorMessage: publicCoverageMessage(chain.status)
  };
}

export function sanitizeCanonicalSnapshot<T extends Record<string, any>>(snapshot: T): T {
  const chainRows = Array.isArray(snapshot.chainRows) ? snapshot.chainRows.map(sanitizeChainSnapshot) : snapshot.chainRows;
  const indexedChains = Array.isArray(snapshot.indexedChains) ? snapshot.indexedChains.map(sanitizeChainSnapshot) : snapshot.indexedChains;
  return {
    ...snapshot,
    chainRows,
    indexedChains,
    providerStatuses: Array.isArray(snapshot.providerStatuses)
      ? snapshot.providerStatuses.map((item: any) => ({
        chain: item.chain,
        status: item.status,
        message: publicCoverageMessage(item.status)
      }))
      : snapshot.providerStatuses,
    arcBalanceSource: publicSource(snapshot.arcBalanceSource),
    arcDataFreshness: snapshot.arcDataFreshness === "live" ? "live" : snapshot.arcDataFreshness === "unavailable" ? "unavailable" : "cached",
    arcProviderStatus: snapshot.arcProviderStatus === "unavailable" ? "unavailable" : snapshot.arcProviderStatus ? "available" : snapshot.arcProviderStatus,
    refreshError: sanitizeRefreshError(snapshot.refreshError)
  };
}

export function sanitizeCoverageIssues(chains: ChainSnapshot[] = []) {
  return chains
    .filter((chain) => chain.status === "error" || chain.status === "limited" || chain.status === "not_configured")
    .map((chain) => ({
      chain: chain.chain,
      status: chain.status === "error" ? "limited" : chain.status,
      message: "Some chain data is temporarily unavailable.",
      // A standing limitation is a known provider-plan coverage gap (e.g. BNB Chain
      // needs a paid explorer plan). It is permanent until the plan changes, so the
      // UI should not raise a fresh partial-coverage warning on every refresh for it.
      standing: chain.status === "limited" && (chain.providerSource === "limited_provider_required" || isProviderCoverageRestriction(chain.errorMessage))
    }));
}
