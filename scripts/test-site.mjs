#!/usr/bin/env node
/**
 * Browser checks for the page shell: the 404 page, head metadata, focus
 * handling, keyboard play, small-screen dialogs and damaged saves.
 * Pass a base URL. Defaults to the local dev server.
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { AGE_STORAGE_KEY, confirmAgeGate } from "./lib/age.mjs";

const base = (process.argv[2] || "http://127.0.0.1:8080").replace(/\/$/, "");
const SAVE_KEY = "flickbean-v2";
const MISSING_PATH = "/no-such-page";

const progressed = {
  version: 2,
  rubs: 1e9,
  totalRubs: 1e9,
  lifetimeDistance: 600000,
  bestCombo: 300,
  climaxes: 80,
  prizes: 45,
  upgrades: {
    softTouch: 50,
    warmFingers: 30,
    stamina: 25,
    autoGlider: 40,
    sensitiveSpot: 20,
    afterglow: 15,
    rhythm: 25,
  },
  beanMaster: true,
  facesCollected: 45,
  faces: [],
};

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const problems = [];
const passed = [];

async function openPage({ width = 390, height = 844, confirmed = true, save } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  page.on("pageerror", (err) => problems.push(`page error: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    // The browser logs the 404 document itself. That one is expected.
    if (msg.location().url.endsWith(MISSING_PATH)) return;
    problems.push(`console error: ${msg.text()}`);
  });
  await page.route("**/hits.jonbailey.xyz/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/javascript", body: "" }),
  );
  await page.addInitScript(
    ({ ageKey, saveKey, confirmed, save }) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      if (confirmed) localStorage.setItem(ageKey, "1");
      if (save !== undefined) localStorage.setItem(saveKey, save);
    },
    {
      ageKey: AGE_STORAGE_KEY,
      saveKey: SAVE_KEY,
      confirmed,
      save: save === undefined ? undefined : typeof save === "string" ? save : JSON.stringify(save),
    },
  );
  return page;
}

const startButton = (page) => page.getByRole("button", { name: /rubbing/i });
const focusIsInside = (locator) =>
  locator.evaluate((el) => el === document.activeElement || el.contains(document.activeElement));

const isInert = (locator) => locator.evaluate((el) => el.closest("[inert]") !== null);
const focusIsInert = (page) =>
  page.evaluate(() => document.activeElement?.closest("[inert]") != null);

async function check(name, run) {
  try {
    await run();
    passed.push(name);
  } catch (err) {
    problems.push(`${name}: ${err.message}`);
  }
}

await check("404 page", async () => {
  const page = await openPage({ width: 1280, height: 800 });
  const response = await page.goto(base + MISSING_PATH, { waitUntil: "load" });
  assert.equal(response.status(), 404);
  await page.getByRole("heading", { level: 1, name: "404" }).waitFor();
  assert.match(await page.title(), /not found/i);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex,follow");
  assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
  await page.getByRole("link", { name: /back to the game/i }).click();
  await startButton(page).waitFor();
  assert.equal(new URL(page.url()).pathname, "/");
  await page.context().close();
});

await check("head metadata", async () => {
  const page = await openPage();
  const response = await page.goto(base + "/", { waitUntil: "load" });
  assert.equal(response.status(), 200);
  assert.equal(
    await page.locator('link[rel="canonical"]').getAttribute("href"),
    "https://flickbean.jonbailey.xyz/",
  );
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "index,follow");
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(data.name, "Flickbean");
  assert.equal(data.url, "https://flickbean.jonbailey.xyz/");

  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await page.request.get(base + manifestHref)).json();
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  for (const icon of manifest.icons) {
    assert.equal((await page.request.get(base + icon.src)).status(), 200, icon.src);
  }
  const iconHrefs = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="preload"][as="font"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  assert.ok(iconHrefs.length >= 6);
  for (const href of iconHrefs) {
    assert.equal((await page.request.get(base + href)).status(), 200, href);
  }
  await page.context().close();
});

await check("focus follows the age check and the start screen", async () => {
  const page = await openPage({ confirmed: false });
  await page.goto(base + "/", { waitUntil: "load" });
  const gate = page.getByRole("dialog", { name: /18\+/ });
  await gate.waitFor();
  assert.ok(await focusIsInside(gate), "focus starts in the age check");

  await confirmAgeGate(page);
  await startButton(page).waitFor();
  const startScreen = page.getByRole("region", { name: "clit" });
  assert.ok(await focusIsInside(startScreen), "focus moves to the start screen");

  // Nothing behind the start screen can be reached.
  assert.ok(await isInert(page.getByRole("button", { name: /^stats$/i })));
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    assert.ok(!(await focusIsInert(page)), "Tab never lands behind the start screen");
  }

  await startButton(page).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /^stats$/i }).waitFor();
  assert.equal(
    await page.evaluate(() => document.activeElement?.tagName),
    "CANVAS",
    "the rub surface takes focus on start",
  );
  await page.context().close();
});

await check("keyboard play", async () => {
  const page = await openPage();
  await page.goto(base + "/", { waitUntil: "load" });
  await startButton(page).click();
  const heat = page.getByRole("progressbar", { name: "Heat" });
  await heat.waitFor();

  const heatNow = async () => Number(await heat.getAttribute("aria-valuenow"));
  assert.equal(await heatNow(), 0);

  // The first press is a stroke. Repeating that key adds nothing more.
  await page.keyboard.press("ArrowLeft");
  const afterOne = await heatNow();
  assert.ok(afterOne > 0, "a key press rubs");
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("ArrowLeft");
    assert.ok((await heatNow()) <= afterOne, "one key on its own earns nothing");
  }

  let peak = 0;
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
    peak = Math.max(peak, await heatNow());
  }
  assert.ok(peak > afterOne, "alternating keys build heat");

  // Keys do nothing to the game while a dialog is open.
  await page.getByRole("button", { name: /^stats$/i }).click();
  const stats = page.getByRole("dialog", { name: "Stats" });
  await stats.waitFor();
  const lifetime = () => stats.locator("dd").first().innerText();
  const before = await lifetime();
  for (let i = 0; i < 10; i++) await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  assert.equal(await lifetime(), before);
  await page.context().close();
});

for (const [width, height] of [
  [320, 568],
  [667, 375],
  [1280, 800],
]) {
  await check(`dialogs at ${width}x${height}`, async () => {
    const page = await openPage({ width, height, save: progressed });
    await page.goto(base + "/", { waitUntil: "load" });
    await startButton(page).click();

    const statsButton = page.getByRole("button", { name: /^stats$/i });
    await statsButton.focus();
    await page.keyboard.press("Enter");
    const stats = page.getByRole("dialog", { name: "Stats" });
    await stats.waitFor();
    assert.ok(await focusIsInside(stats), "focus moves into the dialog");
    // The page behind is out of reach while the dialog is open.
    assert.ok(await isInert(page.getByRole("button", { name: /^path$/i })));

    const close = stats.getByRole("button", { name: "Close" });
    const box = await close.boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= height, "Close is on screen");
    assert.ok(box.x >= 0 && box.x + box.width <= width, "Close is on screen");
    const reset = stats.getByRole("button", { name: /reset progress/i });
    await reset.scrollIntoViewIfNeeded();
    const resetBox = await reset.boundingBox();
    assert.ok(resetBox.y + resetBox.height <= height, "the last control can be scrolled to");

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      assert.ok(!(await focusIsInert(page)), "Tab never lands behind the dialog");
    }
    await page.keyboard.press("Escape");
    await stats.waitFor({ state: "hidden" });
    assert.ok(
      await statsButton.evaluate((el) => el === document.activeElement),
      "focus returns to the button that opened the dialog",
    );

    await page.getByRole("button", { name: /^path$/i }).click();
    const shop = page.getByRole("dialog", { name: "Progression" });
    await shop.waitFor();
    const selected = shop.getByRole("tab", { selected: true });
    assert.equal(await selected.count(), 1);
    const firstTab = await selected.innerText();
    await selected.focus();
    await page.keyboard.press("ArrowRight");
    const nextTab = await shop.getByRole("tab", { selected: true }).innerText();
    assert.notEqual(nextTab, firstTab, "arrow keys switch tabs");
    assert.ok(
      await shop
        .getByRole("tab", { selected: true })
        .evaluate((el) => el === document.activeElement),
      "focus moves with the selected tab",
    );
    const shopClose = await shop.getByRole("button", { name: "Close" }).boundingBox();
    assert.ok(shopClose.y >= 0 && shopClose.y + shopClose.height <= height);
    await page.keyboard.press("Escape");
    await shop.waitFor({ state: "hidden" });
    await page.context().close();
  });
}

for (const [label, save] of [
  [
    "wrong types",
    { rubs: "lots", totalRubs: null, prizes: -4, upgrades: "x", faces: [null, 5, {}], daily: 7 },
  ],
  ["not an object", "[1,2,3]"],
  ["not JSON", "{oops"],
]) {
  await check(`damaged save (${label})`, async () => {
    const page = await openPage({ save });
    await page.goto(base + "/", { waitUntil: "load" });
    const start = startButton(page);
    await start.waitFor();
    assert.match(await start.innerText(), /start rubbing/i);
    await start.click();
    await page.getByRole("progressbar", { name: "Heat" }).waitFor();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowRight");
    await page.getByRole("button", { name: /^stats$/i }).click();
    const stats = page.getByRole("dialog", { name: "Stats" });
    await stats.waitFor();
    assert.doesNotMatch(await stats.innerText(), /NaN|undefined|Infinity/);
    await page.context().close();
  });
}

await browser.close();

console.log(JSON.stringify({ base, passed, problems }, null, 2));
process.exit(problems.length ? 1 : 0);
