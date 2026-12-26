"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { findLinks, refang, defang, MAX_MESSAGE } = require("../js/extract.js");
const { analyseText, buildReport, listFacts } = require("../js/analyse.js");
const { EXAMPLES } = require("../js/examples.js");

const addresses = (text) => findLinks(text).map((link) => link.text);

test("every example on the page gives the expected signs", () => {
  for (const { label, text, finds } of EXAMPLES) {
    const { items } = analyseText(text);
    assert.deepEqual(items.map((item) => item.findings.map((finding) => finding.id)), finds, label);
  }
});

test("links are found in plain text, without the punctuation around them", () => {
  assert.deepEqual(addresses("See https://a.example/x. Or (www.b.example), or c.example/pay!"),
    ["https://a.example/x", "www.b.example", "c.example/pay"]);
  assert.deepEqual(addresses("Write to me@a.example/ or wait.Thanks"), []);
});

test("links are found in HTML and Markdown, with the text people see", () => {
  assert.deepEqual(findLinks('<A class="b" HREF="https://a.example/?x=1&amp;y=2"><b>Pay</b> now</A> [bank.example](https://b.test/)'), [
    { text: "https://a.example/?x=1&y=2", shownText: "Pay now" },
    { text: "https://b.test/", shownText: "bank.example" },
  ]);
});

test("encoded letters in an HTML link do not hide it", () => {
  const { items } = analyseText('<a href="&#106;avascript:alert(1)">Open me</a>');
  assert.equal(items[0].findings[0].id, "dangerous-scheme");
});

test("brackets, spaces and line breaks inside an HTML address do not hide the link", () => {
  for (const href of ["https://evil.test/#<b>", "https://evil.test/?a>b", "https://evil.test/a b", "https://ev\nil.test/"]) {
    const { items } = analyseText(`<a title="x > y" href="${href}">https://www.example.com</a>`);
    assert.equal(items[0].findings[0].id, "text-mismatch", href);
  }
});

test("the same link is listed once", () => {
  assert.equal(findLinks("https://a.example https://a.example").length, 1);
});

test("a message that starts with a word and a colon is still searched", () => {
  assert.equal(analyseText("Subject: hello https://a.example/").items[0].link.domain, "a.example");
});

test("a link that cannot be read is listed as not checked", () => {
  const { items } = analyseText("Look: https://a.example/ and https://%%%/");
  assert.equal(items.length, 2);
  assert.ok(items[1].error);
  assert.match(buildReport(items), /Not checked/);
});

test("text without links gives an error, not a result", () => {
  for (const text of ["", "hello there", "x".repeat(MAX_MESSAGE + 1)]) assert.ok(analyseText(text).error);
});

test("extra links are counted, not dropped silently", () => {
  const text = Array.from({ length: 53 }, (_, i) => `https://a.example/${i}`).join(" ");
  const { items, leftOut } = analyseText(text);
  assert.deepEqual([items.length, leftOut], [50, 3]);
});

test("addresses inside addresses are followed as text", () => {
  const { chain, findings } = analyseText("https://a.example/?u=https%3A%2F%2Fb.test%2F%3Fu%3Dhttp%253A%252F%252F192.0.2.1%252F").items[0];
  assert.deepEqual(chain.map((hop) => hop.host), ["a.example", "b.test", "192.0.2.1"]);
  assert.equal(findings[0].id, "ip-address"); // a strong sign comes first, wherever it was found
  assert.equal(findings[0].inside, "192.0.2.1");
});

test("a link that contains itself many times stops", () => {
  const text = "https://a.example/?u=" + "https://b.test/?u=https://a.example/?u=".repeat(20);
  assert.ok(analyseText(text).items[0].chain.length <= 5);
});

test("defanged links are read, and reports are defanged", () => {
  assert.equal(refang("hxxps://a[.]example/x"), "https://a.example/x");
  assert.equal(defang("https://a.b.example/x.html"), "hxxps://a[.]b[.]example/x[.]html");
  for (const { text } of EXAMPLES) assert.doesNotMatch(buildReport(analyseText(text).items), /https?:\/\/|\w\.(test|example)\b/);
});

test("technical details show the decoded parameters", () => {
  const facts = Object.fromEntries(listFacts(analyseText("https://ex\u0430mple.test/?to=a%20b").items[0].link));
  assert.equal(facts["Parameter: to"], "a b");
  assert.match(facts["Letters outside English"], /U\+0430/);
});

test("a very long message is handled quickly", () => {
  const start = Date.now();
  for (const piece of ["<a href=x>", "<a ", "<a \"", "<a href='", "[a](", "a.", "a-", "www.", "https://"]) {
    analyseText(("z " + piece.repeat(MAX_MESSAGE)).slice(0, MAX_MESSAGE));
  }
  const time = Date.now() - start;
  assert.ok(time < 5000, `${time} ms`);
});
