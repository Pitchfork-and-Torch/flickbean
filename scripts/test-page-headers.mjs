import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAGE_HEADERS, withPageHeaders } from "../src/lib/page-headers.ts";

// HTML gets every header, whatever the status.
for (const status of [200, 404, 500]) {
  const page = withPageHeaders(
    new Response("<!doctype html>", {
      status,
      headers: { "content-type": "text/html; charset=utf-8", "x-kept": "yes" },
    }),
  );
  assert.equal(page.status, status);
  assert.equal(page.headers.get("x-kept"), "yes");
  assert.equal(await page.text(), "<!doctype html>");
  for (const [name, value] of Object.entries(PAGE_HEADERS)) {
    assert.equal(page.headers.get(name), value, `${name} on ${status}`);
  }
}

// A header the page already set is left as it is.
const custom = withPageHeaders(
  new Response("", {
    headers: { "Content-Type": "TEXT/HTML", "Referrer-Policy": "no-referrer" },
  }),
);
assert.equal(custom.headers.get("referrer-policy"), "no-referrer");
assert.equal(custom.headers.get("x-frame-options"), "DENY");

// Responses that are not HTML pass through as the same object.
const json = new Response("{}", { headers: { "content-type": "application/json" } });
assert.equal(withPageHeaders(json), json);
assert.equal(json.headers.get("x-frame-options"), null);
const bare = new Response(null, { status: 204 });
assert.equal(withPageHeaders(bare), bare);

// Static files get the same set from public/_headers. The two lists must agree.
const staticRules = readFileSync(new URL("../public/_headers", import.meta.url), "utf8");
const catchAll = staticRules.split(/\n\s*\n/)[0].split("\n");
assert.equal(catchAll[0], "/*");
const fromFile = Object.fromEntries(
  catchAll.slice(1).map((line) => {
    const at = line.indexOf(":");
    return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
  }),
);
assert.deepEqual(fromFile, { ...PAGE_HEADERS });

console.log("page header checks passed");
