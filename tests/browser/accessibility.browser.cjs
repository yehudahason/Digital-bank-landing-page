const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const axe = require("axe-core");

const url = pathToFileURL(join(__dirname, "../../index.html")).href;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function open(t, viewport = { width: 1440, height: 900 }, options = {}) {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce", ...options });
  t.after(() => page.close());
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function focused(locator) {
  return locator.evaluate((element) => element === document.activeElement);
}

test("desktop navigation, skip link and mobile breakpoint are accessible", async (t) => {
  const page = await open(t);
  const menu = page.locator("#primary-navigation");
  const toggle = page.getByRole("button", { name: "Menu" });
  assert.ok(await menu.isVisible());
  assert.ok(await toggle.isHidden());

  await page.keyboard.press("Tab");
  assert.ok(await focused(page.getByRole("link", { name: "Skip to main content" })));
  await page.keyboard.press("Enter");
  assert.ok(await focused(page.locator("main")));

  await page.getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "About", exact: true }).focus();
  await page.setViewportSize({ width: 375, height: 812 });
  await toggle.waitFor({ state: "visible" });
  await menu.waitFor({ state: "hidden" });
  assert.ok(await focused(toggle));
});

test("mobile menu supports keyboard, Escape, outside click and navigation", async (t) => {
  const page = await open(t, { width: 375, height: 812 });
  const toggle = page.getByRole("button", { name: "Menu" });
  const menu = page.locator("#primary-navigation");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  assert.ok(await focused(toggle));
  await page.keyboard.press("Enter");
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  assert.ok(await menu.isVisible());
  await page.keyboard.press("Tab");
  assert.ok(await focused(menu.getByRole("link", { name: "Home" })));
  await page.keyboard.press("Escape");
  assert.ok(await focused(toggle));
  assert.ok(await menu.isHidden());

  await page.keyboard.press("Space");
  await page.mouse.click(5, 600);
  assert.ok(await menu.isHidden());
  assert.ok(await focused(toggle));

  await toggle.click();
  await menu.getByRole("link", { name: "Blog" }).click();
  assert.ok(await menu.isHidden());
  assert.ok(await focused(page.locator("#blog")));
  assert.ok(page.url().endsWith("#blog"));
});

test("navigation remains usable without JavaScript", async (t) => {
  const page = await open(t, { width: 375, height: 812 }, { javaScriptEnabled: false });
  assert.ok(await page.locator("#primary-navigation").isVisible());
  assert.ok(await page.locator(".menu-toggle").isHidden());
});

test("responsive page has no horizontal overflow and all images load", async (t) => {
  const page = await open(t);
  for (const width of [320, 375, 768, 1200, 1201, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= window.innerWidth), `overflow at ${width}px`);
    assert.ok(await page.evaluate(() =>
      [...document.images].every((image) => image.complete && image.naturalWidth > 0)));
  }
});

test("axe WCAG A/AA audit on desktop and mobile with menu open", async (t) => {
  const page = await open(t);
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 375) await page.getByRole("button", { name: "Menu" }).click();
    await page.evaluate(axe.source);
    const { violations } = await page.evaluate(() => window.axe.run({
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    }));
    assert.deepEqual(violations.map(({ id, nodes }) => ({
      id, targets: nodes.map(({ target }) => target),
    })), []);
  }
});
