"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parseLink } = require("../js/parse.js");
const { checkLink, RULES } = require("../js/rules.js");

// "shownText" is the text a reader sees for the link.
function idsFor(text, shownText = "") {
  const link = { ...parseLink(text), shownText };
  assert.ok(link.ok, `${text} was not parsed: ${link.error}`);
  return checkLink(link).map((finding) => finding.id).sort();
}

// The full list of findings must match, so an extra false alarm also fails the test.
const CASES = {
  "normal links": [
    ["https://www.example.com/", []],
    ["https://example.com", []],
    ["example.com/page", []],
    ["https://www.library.gov.lk/books?id=5#top", []],
    ["https://students.uni.ac.lk/results", []],
    ["https://www.shop.co.uk/a/b.html", []],
    ["https://accounts.google.com/signin", []],
    ["https://www.google.co.uk/maps", []],
    ["https://example.com:443/", []],
    ["https://my-shop.example/2026/sale", []],
    ["https://example.com/?email=a@b.example", []],
    ["https://example.com/login?next=https://www.example.com/home", []],
    ["https://learn0101.example/", []],
  ],
  "dangerous schemes": [
    ["javascript:alert(1)", ["dangerous-scheme"]],
    ["  JavaScript:alert('two words')", ["dangerous-scheme"]],
    ["java\tscript:alert(1)", ["dangerous-scheme"]],
    ["\u0001javascript:alert(1)", ["dangerous-scheme"]],
    ["data:text/html,<b>hi</b>", ["dangerous-scheme"]],
    ["file:///C:/example.txt", ["dangerous-scheme"]],
    ["mailto:someone@shop.example", ["other-scheme"]],
    ["tel:+10000000000", ["other-scheme"]],
  ],
  "text before @": [
    ["https://www.example.com@evil.test/", ["user-in-link"]],
    ["https://example.com%2Flogin@evil.test/", ["user-in-link"]],
    ["example.com@evil.test/login", ["user-in-link"]],
  ],
  "number addresses": [
    ["https://192.0.2.10/", ["ip-address"]],
    ["https://3221225994/", ["ip-address"]],
    ["https://0xC0.0x00.0x02.0x0A/", ["ip-address"]],
    ["https://0300.0.2.012/", ["ip-address"]],
    ["https://192.522/", ["ip-address"]],
    ["https://[2001:db8::1]/", ["ip-address"]],
  ],
  "lookalike letters": [
    ["https://ex\u0430mple.test/", ["lookalike-letters"]],
    ["https://xn--exmple-4nf.test/", ["lookalike-letters"]],
    ["https://paypa1.test/", ["lookalike-letters"]],
    ["https://arnazon-orders.test/", ["lookalike-letters"]],
    ["https://m\u00FCnchen.example/", ["international-letters"]],
    ["https://\u043F\u0440\u0438\u043C\u0435\u0440.example/", ["international-letters"]],
  ],
  "hidden characters": [
    ["https://exam\u200Bple.test/", ["hidden-characters"]],
    ["https://example.test/\u202Egnp.exe", ["hidden-characters", "program-file"]],
    ["https://\uFF45xample.test/", ["hidden-characters"]],
    ["https://ex%61mple.test/", ["hidden-characters"]],
  ],
  "misleading names": [
    ["https://example.com.evil.test/", ["address-in-subdomain"]],
    ["https://paypal.com.evil.test/", ["address-in-subdomain"]],
    ["https://bank.lk.evil.com.lk/", ["address-in-subdomain"]],
    ["https://paypal.evil.test/", ["brand-in-subdomain"]],
    ["https://paypal-help.test/", ["brand-in-domain"]],
    ["https://a.b.c.example.com/", ["many-subdomains"]],
    ["https://www.a.b.example.com/", []],
  ],
  "spelling close to a known name": [
    ["https://gooogle.test/", ["near-brand"]],
    ["https://facebok-login.test/", ["near-brand"]],
    ["https://payapl.test/", ["near-brand"]],
    ["https://micrasoft.test/", ["near-brand"]],
    ["https://apples.example/", []],
    ["https://goggles.example/", []],
  ],
  "program files": [
    ["https://a.example/setup.exe", ["program-file"]],
    ["https://a.example/invoice.pdf.scr?x=1", ["program-file"]],
    ["https://a.example/invoice.pdf", []],
  ],
  "text that shows another address": [
    ["https://evil.test/", ["text-mismatch"], "https://www.example.com/login"],
    ["https://evil.test/", ["text-mismatch"], "example.com"],
    ["https://www.example.com/", [], "example.com"],
    ["https://evil.test/", [], "Click here"],
  ],
  "short links and redirects": [
    ["https://a.example/?u=aHR0cHM6Ly9ldmlsLnRlc3Qv", ["hidden-redirect"]],
    ["https://a.example/?u=aHR0cHM6", []],
    ["https://short.example/abc", ["short-link"]],
    ["https://a.example/?u=https://evil.test/x", ["hidden-redirect"]],
    ["https://a.example/?u=https%253A%252F%252Fevil.test", ["hidden-redirect"]],
    ["https://a.example/?u=//evil.test", ["hidden-redirect"]],
    ["https://a.example/go/https://evil.test/", ["hidden-redirect"]],
    ["https://a.example/#url=https://evil.test/", ["hidden-redirect"]],
    ["https://a.example/?u=https://a.example.evil.test/", ["hidden-redirect"]],
  ],
  "connection": [
    ["http://example.com/", ["plain-http"]],
    ["https://example.com:8443/", ["odd-port"]],
    ["example.com:8080/", ["odd-port"]],
  ],
};

for (const [group, cases] of Object.entries(CASES)) {
  for (const [link, expected, shownText] of cases) {
    test(`${group}: ${JSON.stringify(link)}`, () => assert.deepEqual(idsFor(link, shownText), [...expected].sort()));
  }
}

test("strong signs come first", () => {
  const levels = checkLink(parseLink("http://www.example.com@192.0.2.10:81/")).map((finding) => finding.level);
  assert.deepEqual(levels, ["strong", "strong", "check", "check"]);
});

test("the real address is named in the explanation", () => {
  const [finding] = checkLink(parseLink("https://3221225994/"));
  assert.match(finding.detail, /192\.0\.2\.10/);
});

test("every rule has a reason and is covered by a test", () => {
  const tested = new Set(Object.values(CASES).flat().flatMap(([, expected]) => expected));
  for (const rule of RULES) {
    assert.ok(rule.title && rule.why && ["strong", "check"].includes(rule.level), rule.id);
    assert.ok(tested.has(rule.id), `${rule.id} has no test`);
  }
});
