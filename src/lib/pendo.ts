/**
 * Novus by Pendo web SDK wiring.
 *
 * The install snippet and the one-time anonymous `initialize` call are rendered
 * as head scripts from `src/routes/__root.tsx`, so the SDK boots exactly once per
 * page load. The helpers here run in the browser after that: `identifyPendoVisitor`
 * registers the signed-in user, `clearPendoSession` resets to an anonymous
 * visitor on sign-out.
 */

/** Pendo install snippet (loads the agent from the CDN and stubs its API). */
export const PENDO_INSTALL_SNIPPET = `(function(apiKey){
    (function(p,e,n,d,o){var v,w,x,y,z;o=p[d]=p[d]||{};o._q=o._q||[];
    v=['initialize','identify','updateOptions','pageLoad','track', 'trackAgent'];for(w=0,x=v.length;w<x;++w)(function(m){
    o[m]=o[m]||function(){o._q[m===v[0]?'unshift':'push']([m].concat([].slice.call(arguments,0)));};})(v[w]);
    y=e.createElement(n);y.async=!0;y.src='https://cdn.pendo.io/agent/static/'+apiKey+'/pendo.js';
    z=e.getElementsByTagName(n)[0];z.parentNode.insertBefore(y,z);})(window,document,'script','pendo');
})('447c3b07-dd84-48dd-a934-b2de3b4fdb9d');`;

/**
 * App-entry initialize — runs once per page load, right after the snippet. An
 * empty visitor id lets the SDK reuse the previous visitor from its cookie or
 * localStorage, otherwise it starts a new anonymous visitor.
 */
export const PENDO_INITIALIZE_SCRIPT = `pendo.initialize({ visitor: { id: "" } });`;

/** Visitor metadata sent to Pendo for the signed-in user. */
export type PendoVisitor = {
  id: string;
  email: string | null;
  full_name: string | null;
  emailVerified: boolean;
  createdAt: string | null;
  membershipTier: string | null;
  membershipStartedAt: string | null;
};

function pendoApi(): any {
  return typeof window === "undefined" ? undefined : window.pendo;
}

/** Register (or refresh) the signed-in visitor. Never call `initialize` here. */
export function identifyPendoVisitor(visitor: PendoVisitor): void {
  const api = pendoApi();
  if (typeof api?.identify !== "function") return;
  api.identify({ visitor });
}

/**
 * Reset Pendo to a fresh anonymous visitor after sign-out. The snippet does not
 * stub `clearSession`, so skip it until the agent has loaded.
 */
export function clearPendoSession(): void {
  const api = pendoApi();
  if (typeof api?.clearSession !== "function") return;
  try {
    api.clearSession();
  } catch {
    /* analytics must never block sign-out */
  }
}

/**
 * Normalize a timestamp (a Date, an ISO string, or Postgres `timestamptz::text`
 * such as `2025-02-01 00:00:00+00`) to ISO 8601, or null when unparseable.
 */
export function toIsoTimestamp(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const normalized =
    typeof value === "string"
      ? value
          .trim()
          .replace(" ", "T")
          .replace(/([+-]\d{2})$/, "$1:00")
      : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
