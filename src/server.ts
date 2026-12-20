import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { withPageHeaders } from "./lib/page-headers";

/**
 * Server entry. Production pages go out with the same security headers the
 * static files already have. Dev is left alone so the app can still be viewed
 * inside a preview frame.
 */
export default createServerEntry({
  async fetch(request, opts) {
    const response = await handler.fetch(request, opts);
    return import.meta.env.PROD ? withPageHeaders(response) : response;
  },
});
