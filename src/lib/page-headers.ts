/**
 * Security headers for rendered pages. On Cloudflare Pages `public/_headers`
 * only reaches static files, so HTML from the server needs them set in code.
 * Keep this list in step with the catch-all block in `public/_headers`.
 */
export const PAGE_HEADERS: Readonly<Record<string, string>> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "X-Frame-Options": "DENY",
};

/** Adds the page headers to an HTML response. Anything else passes through untouched. */
export function withPageHeaders(response: Response): Response {
  const type = response.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("text/html")) return response;

  // Copy first: a response handed on from elsewhere can have locked headers.
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries(PAGE_HEADERS)) {
    if (!out.headers.has(name)) out.headers.set(name, value);
  }
  return out;
}
