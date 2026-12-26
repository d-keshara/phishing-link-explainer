"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { domainToUnicode } = require("node:url");
const { parseLink, splitHost, decodeLabel, showInvisible } = require("../js/parse.js");

const DOMAINS = {
  "www.example.com": "example.com",
  "a.b.example.com": "example.com",
  "login.shop.com.lk": "shop.com.lk",
  "www.office.gov.lk": "office.gov.lk",
  "mail.uni.ac.lk": "uni.ac.lk",
  "www.school.sch.lk": "school.sch.lk",
  "www.shop.lk": "shop.lk",
  "www.shop.co.uk": "shop.co.uk",
  "com.lk": "com.lk",
  "www.t.co": "t.co",
  "www.name.github.io": "name.github.io",
  "localhost": "localhost",
};

for (const [host, domain] of Object.entries(DOMAINS)) {
  test(`the real domain of ${host} is ${domain}`, () => assert.equal(splitHost(host).domain, domain));
}

test("the parts join up to make the link again", () => {
  const link = "http://user@a.shop.com.lk:81/page?x=1#top";
  const { parts } = parseLink(link);
  assert.equal(parts.map((part) => part.text).join(""), link);
  assert.deepEqual(parts.map((part) => part.id), ["scheme", "user", "subdomain", "domain", "port", "path", "query", "fragment"]);
});

test("the slash before extra data is kept", () => {
  const { parts } = parseLink("https://shop.example/?x=1");
  assert.equal(parts.map((part) => part.text).join(""), "https://shop.example/?x=1");
});

test("a missing scheme is read as https and reported", () => {
  const link = parseLink("www.example.com");
  assert.equal(link.scheme, "https");
  assert.equal(link.schemeWasMissing, true);
});

test("text that is not one link is refused, never given a result", () => {
  const texts = [
    "", "   ", "\u200B", "hello", "https://", "https://exa mple.com", "someone@shop.example",
    "Click https://a.example", "https://a.example\nhttps://b.test", "https://a.example/ and more",
    "https://" + "a".repeat(10001),
  ];
  for (const text of texts) {
    const link = parseLink(text);
    assert.equal(link.ok, false, text.slice(0, 40));
    assert.ok(link.error);
  }
});

test("punycode is decoded the same way as Node does it", () => {
  for (const word of ["münchen", "bücher", "ex\u0430mple", "пример", "例え", "ශ්‍රී", "ලංකා", "faß", "a-é-b", "😀"]) {
    const { hostname } = new URL(`https://${word}.test`);
    assert.equal(decodeLabel(hostname.split(".")[0]) + ".test", domainToUnicode(hostname));
  }
});

test("broken punycode is shown unchanged", () => {
  for (const label of ["xn--!", "xn--99999999", "xn--"]) assert.equal(typeof decodeLabel(label), "string");
  assert.equal(decodeLabel("xn--!"), "xn--!");
});

test("hidden characters are made visible", () => {
  assert.equal(showInvisible("a\u202Eb"), "a[U+202E]b");
});
