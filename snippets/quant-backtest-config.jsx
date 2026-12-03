// Local Mintlify (localhost / 127.0.0.1) → always direct local backtest.
// Published docs (*.mintlify.site / *.mintlify.app) → cpolar tunnel.
export const QUANT_API_BASE_LOCAL = "http://127.0.0.1:8080";
export const QUANT_API_BASE_CPOLAR = "https://442ea055.r7.cpolar.top";

export function isLocalDocsHost() {
  try {
    const host = String(window.location.hostname || "").toLowerCase();
    return host === "localhost" || host === "127.0.0.1";
  } catch (e) {
    return false;
  }
}

export function isPublishedDocsHost() {
  try {
    const host = String(window.location.hostname || "").toLowerCase();
    return (
      host === "gaoneng.mintlify.app" ||
      host.endsWith(".mintlify.app") ||
      host === "gaoneng.mintlify.site" ||
      host.endsWith(".mintlify.site")
    );
  } catch (e) {
    return false;
  }
}

/** Pick API by where the docs page is opened. Local preview never uses cpolar. */
export function resolveQuantApiBase() {
  if (isLocalDocsHost()) return QUANT_API_BASE_LOCAL;
  if (isPublishedDocsHost()) return QUANT_API_BASE_CPOLAR;
  return QUANT_API_BASE_LOCAL;
}

// Backward-compatible default export name used by older imports.
export const QUANT_API_BASE = QUANT_API_BASE_LOCAL;
