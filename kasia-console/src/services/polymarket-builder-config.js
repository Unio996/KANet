/**
 * Optional Polymarket V2 builder code attribution helper.
 *
 * Strictly opt-in: returns undefined unless POLYMARKET_BUILDER_CODE is set to a
 * non-zero 64-hex bytes32 literal (0x + 64 hex chars). Never falls back to any
 * hardcoded or vendor-specific value.
 */

const BUILDER_CODE_HEX_RE = /^0x[0-9a-fA-F]{64}$/;
const ZERO_BYTES32 = `0x${'0'.repeat(64)}`;

/**
 * Resolve optional ClobClient builderConfig from environment variables.
 *
 * @param {Record<string, string | undefined>} [env]
 * @param {(msg: string) => void} [warn]
 * @returns {{ builderCode: string } | undefined}
 */
export function resolvePolymarketBuilderConfig(env = process.env, warn = console.warn) {
  const raw = typeof env?.POLYMARKET_BUILDER_CODE === 'string'
    ? env.POLYMARKET_BUILDER_CODE.trim()
    : '';
  if (!raw) return undefined;

  if (!BUILDER_CODE_HEX_RE.test(raw) || raw.toLowerCase() === ZERO_BYTES32) {
    warn?.(
      '[polymarket] Ignoring invalid POLYMARKET_BUILDER_CODE: expected non-zero 64-hex bytes32 (0x + 64 hex chars)',
    );
    return undefined;
  }

  return { builderCode: raw.toLowerCase() };
}
