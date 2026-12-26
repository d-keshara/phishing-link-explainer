"use strict";

// Made-up links. Names ending in .example and .test are reserved, so they can never be real sites.
const EXAMPLES = [
  { label: "A normal link", link: "https://www.shop.example/orders", finds: [] },
  { label: "False address first", link: "https://www.example.com.account-check.test/login", finds: ["address-in-subdomain"] },
  { label: "Lookalike letter", link: "https://ex\u0430mple.test/login", finds: ["lookalike-letters"] },
  { label: "Text before @", link: "https://www.example.com@login-page.test/", finds: ["user-in-link"] },
  { label: "Number address", link: "http://3221225994/verify", finds: ["ip-address", "plain-http"] },
  { label: "Short link", link: "https://short.example/a1b2c3", finds: ["short-link"] },
  { label: "Hidden redirect", link: "https://news.example/go?to=https%3A%2F%2Fprize.test%2Fclaim", finds: ["hidden-redirect"] },
  { label: "Code in a link", link: "javascript:alert('example')", finds: ["dangerous-scheme"] },
];

if (typeof module !== "undefined") module.exports = { EXAMPLES };
