import { NextResponse } from "next/server";
import type { IdentityRecord, InteractionGraph, Profile, TrustGraph } from "@/lib/types";
import { publicSource, sanitizeChainSnapshot, sanitizeRefreshError } from "@/lib/payload-sanitizers";

export const publicNoStoreHeaders = {
  "Cache-Control": "no-store, no-cache, max-age=0, must-revalidate"
};

/* Canonical implementation lives in lib/wallet-validation (F-03); this
   re-export keeps the many existing route imports stable. */
export { isValidWalletAddress } from "@/lib/wallet-validation";

/* The pure sanitizer laws live in lib/payload-sanitizers (kept free of
   next/server so strip-types gates can import them directly); these
   re-exports keep the many existing route imports stable. */
export { sanitizeCanonicalSnapshot, sanitizeChainSnapshot, sanitizeCoverageIssues, sanitizeRefreshError } from "@/lib/payload-sanitizers";

export function publicApiError(error: string, message: string, status = 500, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, message, ...extra }, { status, headers: publicNoStoreHeaders });
}

export function sanitizeUserProfile(profile: Profile): Profile {
  return { ...profile, signature: null, scoreInputs: null };
}

export function sanitizeIdentityRecord(identity: IdentityRecord): IdentityRecord {
  return {
    ...identity,
    profile: sanitizeUserProfile(identity.profile),
    snapshot: identity.snapshot ? { ...identity.snapshot, counterpartyAddresses: [], indexerSource: publicSource(identity.snapshot.indexerSource) } : identity.snapshot,
    multiChain: identity.multiChain ? {
      ...identity.multiChain,
      chains: identity.multiChain.chains.map(sanitizeChainSnapshot)
    } : identity.multiChain,
    refreshJob: identity.refreshJob ? {
      ...identity.refreshJob,
      errorMessage: sanitizeRefreshError(identity.refreshJob.errorMessage)
    } : identity.refreshJob
  };
}

/* The trust graph is deliberately public — verified relationships are the
   product. What stays private is the fraud-detection internals: per-anomaly
   evidence details and the list of third-party wallets flagged as suspicious. */
export function sanitizeTrustGraph(graph: TrustGraph): TrustGraph;
export function sanitizeTrustGraph(graph: TrustGraph | null): TrustGraph | null;
export function sanitizeTrustGraph(graph: TrustGraph | null): TrustGraph | null {
  if (!graph) return graph;
  return {
    ...graph,
    anomalies: graph.anomalies.map((anomaly) => ({
      ...anomaly,
      details: {},
      suspiciousWallets: []
    }))
  };
}

/* Unlike Trust Graph, Interaction Graph contains only saved counterparty
   addresses, saved per-counterparty stats, and coverage metadata. Keep its
   public shape deliberately narrow: it must never inherit raw provider
   errors, and stored raw native-wei sums never serialize — value crosses
   only as the exact converted native-unit strings on merged metrics. */
export function sanitizeInteractionGraph(graph: InteractionGraph): InteractionGraph {
  return {
    walletAddress: graph.walletAddress,
    nodes: graph.nodes.map((node) => {
      const publicNode: InteractionGraph["nodes"][number] = {
        walletAddress: node.walletAddress,
        username: node.username,
        profileUrl: node.profileUrl,
        registered: node.registered,
        verifiedKyroPeer: node.verifiedKyroPeer,
        chains: node.chains.map((chain) => ({
          chain: chain.chain,
          chainId: chain.chainId,
          explorerUrl: chain.explorerUrl
        })),
        /* C1b: explicit field-by-field copy — the stored evidence behind this
           object carries raw native wei sums that must never serialize; only
           the converted native-unit value strings may cross, so no spread is
           allowed here. */
        metrics: node.metrics ? {
          transactionCount: {
            total: node.metrics.transactionCount.total,
            in: node.metrics.transactionCount.in,
            out: node.metrics.transactionCount.out
          },
          firstInteractionAt: node.metrics.firstInteractionAt,
          lastInteractionAt: node.metrics.lastInteractionAt,
          lowerBound: node.metrics.lowerBound,
          basis: {
            counted: node.metrics.basis.counted,
            pending: node.metrics.basis.pending,
            unavailable: node.metrics.basis.unavailable
          },
          value: node.metrics.value.map((entry) => ({
            symbol: entry.symbol,
            in: entry.in,
            out: entry.out
          }))
        } : null
      };
      /* C2: rank is allowlisted explicitly and only when the ranked read
         attached it — default responses must never gain the key. */
      return node.rank === undefined ? publicNode : { ...publicNode, rank: node.rank };
    }),
    summary: { ...graph.summary },
    coverage: {
      ...graph.coverage,
      chains: graph.coverage.chains.map((chain) => ({
        chain: chain.chain,
        chainId: chain.chainId,
        status: chain.status,
        counterpartyCount: chain.counterpartyCount,
        indexedAt: chain.indexedAt,
        source: chain.source,
        historyCapped: chain.historyCapped,
        recencyReliable: chain.recencyReliable,
        transientIssue: chain.transientIssue,
        standingLimitation: chain.standingLimitation
      }))
    },
    pagination: { ...graph.pagination },
    capabilities: { ...graph.capabilities },
    explanations: [...graph.explanations]
  };
}
