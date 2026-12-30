const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { JSDOM } = require("jsdom");

const html = readFileSync(join(__dirname, "../index.html"), "utf8");
const script = readFileSync(join(__dirname, "../script.js"), "utf8");
const css = readFileSync(join(__dirname, "../style.css"), "utf8");

function setup(t, mobile = true) {
  const dom = new JSDOM(html, {
    url: "https://example.com/Digital-bank-landing-page/",
    runScripts: "outside-only",
  });
  const { window } = dom;
  const { document } = window;
  const media = new window.EventTarget();
  media.matches = mobile;
  window.matchMedia = (query) => {
    assert.equal(query, "(max-width: 75rem)");
    return media;
  };
  window.eval(script);
  t.after(() => window.close());

  return {
    window,
    document,
    button: document.querySelector(".menu-toggle"),
    menu: document.querySelector("#primary-navigation"),
    resize(matches) {
      media.matches = matches;
      media.dispatchEvent(new window.Event("change"));
    },
    escape() {
      document.dispatchEvent(new window.KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }));
    },
  };
}

test("mobile disclosure synchronizes visibility, state, icon and overlay", (t) => {
  const { button, menu, document } = setup(t);
  assert.equal(button.hidden, false);
  assert.equal(button.getAttribute("aria-controls"), menu.id);
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.equal(menu.hidden, true);

  button.focus();
  button.click();
  assert.equal(button.getAttribute("aria-expanded"), "true");
  assert.equal(menu.hidden, false);
  assert.equal(document.activeElement, button);
  assert.match(button.querySelector("img").src, /icon-close\.svg$/);
  assert.ok(document.body.classList.contains("menu-open"));

  button.click();
  assert.equal(menu.hidden, true);
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.match(button.querySelector("img").src, /icon-hamburger\.svg$/);
  assert.ok(!document.body.classList.contains("menu-open"));
});

test("Escape and outside clicks restore focus to the menu toggle", (t) => {
  const { button, menu, document, escape } = setup(t);
  for (const close of [escape, () => document.body.click()]) {
    button.click();
    menu.querySelector("a[href]").focus();
    close();
    assert.equal(menu.hidden, true);
    assert.equal(document.activeElement, button);
  }
});

test("focus can leave the disclosure without being trapped or stolen", (t) => {
  const { button, menu, document } = setup(t);
  button.click();
  menu.querySelector("a[href]").focus();
  const footerLink = document.querySelector("footer a[href]");
  footerLink.focus();
  assert.equal(menu.hidden, true);
  assert.equal(document.activeElement, footerLink);
});

test("activating a navigation link focuses the corresponding content", (t) => {
  const { button, menu, document } = setup(t);
  for (const link of menu.querySelectorAll("a[href]")) {
    button.click();
    link.focus();
    link.click();
    assert.equal(menu.hidden, true);
    assert.equal(document.activeElement.id, link.hash.slice(1));
  }
});

test("resizing resets state and moves focus to a visible control", (t) => {
  const { button, menu, document, resize } = setup(t, false);
  assert.equal(button.hidden, true);
  assert.equal(menu.hidden, false);

  menu.querySelector("a[href]").focus();
  resize(true);
  assert.equal(document.activeElement, button);
  assert.equal(menu.hidden, true);

  button.click();
  resize(false);
  assert.equal(button.hidden, true);
  assert.equal(menu.hidden, false);
  assert.equal(document.activeElement, menu.querySelector("a[href]"));
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.ok(!document.body.classList.contains("menu-open"));
});

test("landmarks, heading hierarchy, alt text and link targets are valid", (t) => {
  const { document } = setup(t, false);
  assert.equal(document.querySelector("main header"), null);
  assert.equal(document.querySelectorAll("body > header, body > main, body > footer").length, 3);
  assert.equal(document.querySelectorAll("h1").length, 1);
  assert.equal(document.querySelectorAll("article > .article-copy > h3").length, 4);
  assert.equal(document.querySelector("h4, h5, h6"), null);
  assert.equal(document.querySelector(".skip-link").hash, "#main-content");

  for (const image of document.images) assert.ok(image.hasAttribute("alt"));
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    assert.ok(document.getElementById(link.hash.slice(1)));
  }
  for (const link of document.querySelectorAll('a:not([href])')) {
    assert.equal(link.getAttribute("role"), "link");
    assert.equal(link.getAttribute("aria-disabled"), "true");
    assert.equal(link.hasAttribute("tabindex"), false);
    assert.ok(link.getAttribute("aria-label") || link.textContent.trim());
  }
});

function luminance(hex) {
  const channels = hex.match(/[a-f0-9]{2}/gi).map((part) => {
    const c = parseInt(part, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function token(name) {
  const value = css.match(new RegExp(`--${name}:\\s*(#[\\da-f]{6})`, "i"));
  assert.ok(value, name);
  return value[1];
}

test("body, footer and CTA text colors meet the 4.5:1 contrast target", () => {
  const navy = token("clr-blue-950");
  const gray = token("clr-gray-600");
  const white = token("clr-white");
  const pale = token("clr-gray-100");
  const footerGray = token("clr-gray-on-dark");
  assert.match(css, /p\s*\{[^}]*color:\s*var\(--clr-gray-600\)/);
  assert.match(css, /\.footer-actions span\s*\{[^}]*color:\s*var\(--clr-gray-on-dark\)/);
  assert.match(css, /\.request-btn\s*\{[^}]*color:\s*var\(--clr-blue-950\)/);
  const gradient = css.match(/--grad-1:([^;]+)/)[1].match(/#[\da-f]{6}/gi);
  for (const [fg, bg] of [
    [gray, white], [gray, pale], [footerGray, navy], [white, navy],
    ...gradient.map((color) => [navy, color]),
  ]) {
    assert.ok(contrast(fg, bg) >= 4.5, `${fg} on ${bg}: ${contrast(fg, bg)}`);
  }
});
