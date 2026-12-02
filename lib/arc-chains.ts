/* Client-safe registry for the Arc networks Kyro reads. Zero imports so any
   module (client components, score contract, node test gates) can depend on
   it without pulling in server code.

   Env contract — the mainnet flip only ADDS variables, it never repurposes:
   - NEXT_PUBLIC_ARC_CHAIN_ID / NEXT_PUBLIC_ARC_RPC_URL /
     NEXT_PUBLIC_ARC_EXPLORER_URL mean Arc TESTNET, forever. Their legacy
     fallback behavior (default RPC/explorer hosts, Number(id || 0)) is
     preserved byte-for-byte below.
   - NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID / NEXT_PUBLIC_ARC_MAINNET_RPC_URL /
     NEXT_PUBLIC_ARC_MAINNET_EXPLORER_URL mean Arc MAINNET. Setting ANY of
     them switches the primary Arc network to mainnet, and then ALL THREE
     must be present and valid or every consumer throws (fail closed: a
     partially configured mainnet must never silently fall back to testnet).
   - While no mainnet variable is set, the primary network is testnet and
     every helper resolves exactly as the code did before this module
     existed. The hosted service has run with all three mainnet variables
     set since 16 September 2026, so Arc mainnet is the primary network
     in production.

   Next.js inlines NEXT_PUBLIC_* only for full static member expressions, so
   each variable is read as a literal `process.env.NAME` and never through a
   dynamic key. Nothing is cached at module level: server code always sees
   live env (and node test gates can mutate process.env between assertions),
   while client bundles get build-time constants either way. A mainnet flip
   therefore requires a redeploy for browser code, same as any other
   NEXT_PUBLIC_ change. */

export const ARC_TESTNET_NAME = "Arc Testnet";
export const ARC_MAINNET_NAME = "Arc";

/* chain_key values stored in wallet_activity_snapshots (see the
   arc_mainnet_dual_chain migration). Rows written before that migration have
   no chain_key column and are treated as testnet-era evidence. */
export const ARC_TESTNET_CHAIN_KEY = "arc_testnet";
export const ARC_MAINNET_CHAIN_KEY = "arc_mainnet";

export type ArcNetwork = {
  key: "arcTestnet" | "arcMainnet";
  chainKey: typeof ARC_TESTNET_CHAIN_KEY | typeof ARC_MAINNET_CHAIN_KEY;
  name: typeof ARC_TESTNET_NAME | typeof ARC_MAINNET_NAME;
  /** Decimal chain id. Testnet mirrors the legacy Number(env || 0) semantics
      (0 or NaN = unknown, callers keep their own guards); mainnet is always a
      validated positive integer. */
  chainId: number;
  rpcUrl: string;
  /** Trailing slash stripped. */
  explorerBaseUrl: string;
};

function trimmedEnv(value: string | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/* Same single-trailing-slash strip the legacy call sites used. */
function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

/* Accepts a decimal ("5042") or 0x-hex ("0x13b2") chain id string and
   returns a positive safe integer, or null when the text is not a complete,
   canonical number (partial parses like "12abc" are rejected). */
function parsePositiveChainId(raw: string): number | null {
  const text = raw.trim().toLowerCase();
  if (!text) return null;
  const hex = text.startsWith("0x");
  const value = hex ? Number.parseInt(text.slice(2), 16) : Number.parseInt(text, 10);
  if (!Number.isSafeInteger(value) || value <= 0) return null;
  const canonical = hex ? `0x${value.toString(16)}` : String(value);
  if (canonical !== text) return null;
  return value;
}

function isHttpUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** True once ANY mainnet variable is set. From that moment the mainnet
    config must be complete and valid or consumers throw. */
export function isArcMainnetConfigured(): boolean {
  return Boolean(
    trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID) ||
    trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_RPC_URL) ||
    trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_EXPLORER_URL)
  );
}

/** Arc Testnet with the exact legacy fallbacks the codebase always used. */
export function arcTestnetNetwork(): ArcNetwork {
  const rawChainId = trimmedEnv(process.env.NEXT_PUBLIC_ARC_CHAIN_ID);
  return {
    key: "arcTestnet",
    chainKey: ARC_TESTNET_CHAIN_KEY,
    name: ARC_TESTNET_NAME,
    // Legacy semantics preserved: Number("" | unset) -> 0, garbage -> NaN.
    chainId: Number(rawChainId || 0),
    rpcUrl: trimmedEnv(process.env.NEXT_PUBLIC_ARC_RPC_URL) || "https://rpc.testnet.arc.network",
    explorerBaseUrl: stripTrailingSlash(trimmedEnv(process.env.NEXT_PUBLIC_ARC_EXPLORER_URL) || "https://testnet.arcscan.app")
  };
}

/** Arc mainnet from NEXT_PUBLIC_ARC_MAINNET_*. Throws with a precise message
    unless all three variables are present and valid — there are deliberately
    NO fallback hosts for mainnet. */
export function arcMainnetNetwork(): ArcNetwork {
  const rawChainId = trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID);
  const rawRpcUrl = trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_RPC_URL);
  const rawExplorerUrl = trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_EXPLORER_URL);

  const problems: string[] = [];
  const chainId = rawChainId ? parsePositiveChainId(rawChainId) : null;
  if (!rawChainId) problems.push("NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID is not set");
  else if (chainId === null) problems.push(`NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID (${JSON.stringify(rawChainId)}) is not a positive decimal or 0x-hex chain id`);
  if (!rawRpcUrl) problems.push("NEXT_PUBLIC_ARC_MAINNET_RPC_URL is not set");
  else if (!isHttpUrl(rawRpcUrl)) problems.push(`NEXT_PUBLIC_ARC_MAINNET_RPC_URL (${JSON.stringify(rawRpcUrl)}) is not a valid http(s) URL`);
  if (!rawExplorerUrl) problems.push("NEXT_PUBLIC_ARC_MAINNET_EXPLORER_URL is not set");
  else if (!isHttpUrl(rawExplorerUrl)) problems.push(`NEXT_PUBLIC_ARC_MAINNET_EXPLORER_URL (${JSON.stringify(rawExplorerUrl)}) is not a valid http(s) URL`);

  if (problems.length > 0 || chainId === null) {
    throw new Error(
      `Arc mainnet configuration invalid: ${problems.join("; ")}. ` +
      "Set all of NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID, NEXT_PUBLIC_ARC_MAINNET_RPC_URL and NEXT_PUBLIC_ARC_MAINNET_EXPLORER_URL, " +
      "or unset all three to keep Arc Testnet as the primary Arc network."
    );
  }

  return {
    key: "arcMainnet",
    chainKey: ARC_MAINNET_CHAIN_KEY,
    name: ARC_MAINNET_NAME,
    chainId,
    rpcUrl: rawRpcUrl,
    explorerBaseUrl: stripTrailingSlash(rawExplorerUrl)
  };
}

/** The single Arc network Kyro scans, verifies against and scores from:
    mainnet once configured (fail closed on partial config), testnet
    otherwise. The retired network's stored rows remain visible history. */
export function primaryArcNetwork(): ArcNetwork {
  return isArcMainnetConfigured() ? arcMainnetNetwork() : arcTestnetNetwork();
}

export function primaryArcChainName(): string {
  return primaryArcNetwork().name;
}

export function primaryArcChainKey(): string {
  return primaryArcNetwork().chainKey;
}

/** Raw env text of the primary network's chain id (undefined when unset),
    for callers that keep their own normalizer — onchain.ts feeds this to the
    same normalizeChainId it always used, so testnet behavior is unchanged. */
export function primaryArcChainIdText(): string | undefined {
  if (isArcMainnetConfigured()) return trimmedEnv(process.env.NEXT_PUBLIC_ARC_MAINNET_CHAIN_ID) || undefined;
  return process.env.NEXT_PUBLIC_ARC_CHAIN_ID;
}

/* Lowercase 0x-hex form, matching how verified attestations store chain_id
   (onchain.ts normalizeChainId: hex text passes through lowercased, decimal
   text becomes 0x + toString(16)). */
function chainIdTextToHex(raw: string | undefined): string | null {
  const text = trimmedEnv(raw).toLowerCase();
  if (!text) return null;
  return text.startsWith("0x") ? text : `0x${Number(text).toString(16)}`;
}

/** Lowercase 0x-hex chain id of the primary Arc network, or null when
    unknown (testnet without NEXT_PUBLIC_ARC_CHAIN_ID — same "guard disabled"
    meaning the verification path always had). */
export function primaryArcChainIdHex(): string | null {
  if (isArcMainnetConfigured()) return `0x${arcMainnetNetwork().chainId.toString(16)}`;
  return chainIdTextToHex(process.env.NEXT_PUBLIC_ARC_CHAIN_ID);
}

/** Explorer base for ADDRESS links built from primary-Arc evidence. Keeps
    the legacy semantics of that call site: testnet has NO fallback host here
    — unset env means no link rather than a guessed URL. */
export function primaryArcAddressExplorerBase(): string | null {
  if (isArcMainnetConfigured()) return arcMainnetNetwork().explorerBaseUrl;
  const raw = trimmedEnv(process.env.NEXT_PUBLIC_ARC_EXPLORER_URL);
  return raw ? stripTrailingSlash(raw) : null;
}

/** Explorer base for a TRANSACTION link given the lowercase-hex chain id
    stored on the attestation row (null/undefined for rows verified before
    chain ids were recorded — those can only be testnet-era). Mainnet rows
    get the mainnet explorer once configured; everything else keeps the exact
    legacy TxLink behavior: NEXT_PUBLIC_ARC_EXPLORER_URL or no link at all. */
export function arcTxExplorerBase(chainIdHex: string | null | undefined): string | null {
  const normalized = typeof chainIdHex === "string" ? chainIdHex.trim().toLowerCase() : null;
  if (isArcMainnetConfigured() && normalized && normalized === primaryArcChainIdHex()) {
    return arcMainnetNetwork().explorerBaseUrl;
  }
  const raw = trimmedEnv(process.env.NEXT_PUBLIC_ARC_EXPLORER_URL);
  return raw ? stripTrailingSlash(raw) : null;
}

/** Both Arc chain display names ever stored in chain rows. Static on
    purpose: stored testnet rows keep their name forever. */
export function arcChainNames(): readonly string[] {
  return [ARC_TESTNET_NAME, ARC_MAINNET_NAME];
}

/** True when a stored chain name denotes ANY Arc network (exact match, the
    same way stored rows are written). */
export function isArcChainName(chainName: string): boolean {
  return chainName === ARC_TESTNET_NAME || chainName === ARC_MAINNET_NAME;
}

/** True when a stored chain name belongs to a RETIRED Arc network: testnet
    rows once mainnet is primary. Retired rows stay visible as history but
    stop counting as active evidence. Always false while mainnet is
    unconfigured. */
export function isRetiredArcChainName(chainName: string): boolean {
  return isArcMainnetConfigured() && chainName === ARC_TESTNET_NAME;
}
