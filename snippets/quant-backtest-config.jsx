// Local Mintlify (localhost) → direct backtest service.
// Published docs https://gaoneng.mintlify.site → cpolar tunnel to the same local service.
export const QUANT_API_BASE_LOCAL = "http://127.0.0.1:8080";
export const QUANT_API_BASE_CPOLAR = "https://442ea055.r7.cpolar.top";

/** Pick default API by where the docs page is opened. */
export function resolveQuantApiBase() {
  try {
    const host = String(window.location.hostname || "").toLowerCase();
    if (host === "localhost" || host === "127.0.0.1") {
      return QUANT_API_BASE_LOCAL;
    }
    if (host === "gaoneng.mintlify.app" || host.endsWith(".mintlify.app") || host === "gaoneng.mintlify.site" || host.endsWith(".mintlify.site")) {
      return QUANT_API_BASE_CPOLAR;
    }
  } catch (e) {}
  return QUANT_API_BASE_LOCAL;
}

// Backward-compatible default export name used by older imports.
export const QUANT_API_BASE = QUANT_API_BASE_LOCAL;
