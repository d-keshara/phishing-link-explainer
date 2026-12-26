"use strict";

// Made-up examples. Names ending in .example and .test are reserved, so they can never be real sites.
// "finds" lists the expected warning signs for each link, and the tests check them.
const EXAMPLES = [
  {
    label: "Scam message",
    text: "Your parcel is on hold.\nPay the fee today: https://www.example.com.parcel-fee.test/pay\nOr use https://short.example/p4rc3l\nHelp: https://www.post.example/help",
    finds: [["address-in-subdomain"], ["short-link"], []],
  },
  {
    label: "Email HTML",
    text: '<p>Your account is locked.</p>\n<a href="https://login-page.test/unlock">https://www.example.com/account</a>',
    finds: [["text-mismatch"]],
  },
  {
    label: "Hidden destination",
    text: "https://news.example/go?to=https%3A%2F%2Fshort.example%2Fgo%3Fu%3DaHR0cHM6Ly9wcml6ZS50ZXN0L2NsYWlt",
    finds: [["hidden-redirect", "short-link", "hidden-redirect"]],
  },
  { label: "Lookalike letter", text: "https://ex\u0430mple.test/login", finds: [["lookalike-letters"]] },
  { label: "Text before @", text: "https://www.example.com@login-page.test/", finds: [["user-in-link"]] },
  { label: "Number address", text: "http://3221225994/invoice.pdf.exe", finds: [["ip-address", "program-file", "plain-http"]] },
  { label: "Code in a link", text: "javascript:alert('example')", finds: [["dangerous-scheme"]] },
  { label: "Normal link", text: "https://www.shop.example/orders", finds: [[]] },
];

if (typeof module !== "undefined") module.exports = { EXAMPLES };
