"use strict";

// Finds the links inside a message, email HTML or Markdown.

const MAX_MESSAGE = 30000;
const MAX_LINKS = 50;

// <a ...>...</a>. Values in quotes are read whole, because they may contain ">" to confuse a checker.
const HTML_LINK = /<a\s((?:[^"'>]|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a\s*>/gi;
const HREF = /(?:^|[\s"'])href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

// Returns [{ text, shownText }]. shownText is what the reader sees, when it is known.
function findLinks(message) {
  const found = [];
  // Each link is taken out as it is found, so it is not counted again as plain text.
  let rest = message.replace(HTML_LINK, (whole, attributes, content) => {
    const href = HREF.exec(attributes);
    if (!href) return content;
    found.push({
      // Like a browser: drop line breaks and tabs, and accept spaces.
      text: decodeEntities(href[1] ?? href[2] ?? href[3]).replace(/[\t\r\n]/g, "").trim().replace(/ /g, "%20"),
      shownText: decodeEntities(content.replace(/<[^<>]*>/g, "")).trim(),
    });
    return " ";
  });
  rest = rest.replace(/\[([^\[\]\n]+)\]\(([^()\s]+)\)/g, (_, shownText, text) => {
    found.push({ text, shownText });
    return " ";
  });

  // Plain text: a full link, "www." or a name followed by "/".
  const plain = /\b(?:h(?:tt|xx)ps?:|ftp:|javascript:|data:)[^\s"'<>]+|\bwww\.[^\s"'<>]+|(?<![@\w.-])[a-z0-9-]+(?:\.[a-z0-9-]+)+\/[^\s"'<>]*/gi;
  for (const [match] of rest.matchAll(plain)) {
    found.push({ text: decodeEntities(match).replace(/[.,;:!?)\]}]+$/, ""), shownText: "" });
  }

  const unique = new Map(found.map((link) => [`${link.text}\n${link.shownText}`, link]));
  return [...unique.values()].filter((link) => link.text && !link.text.startsWith("#"));
}

function decodeEntities(text) {
  const names = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(\w+));/gi, (whole, decimal, hex, name) => {
    if (name) return names[name.toLowerCase()] ?? whole;
    const code = decimal ? Number(decimal) : parseInt(hex, 16);
    return code <= 0x10FFFF ? String.fromCodePoint(code) : whole;
  });
}

// Security teams write links as hxxps://example[.]com so nobody opens them by accident.
function refang(text) {
  return text.replace(/\bhxxp/gi, "http").replace(/\[\.\]|\(\.\)|\[dot\]/gi, ".").replace(/\[:\]/g, ":");
}

// The opposite, for reports.
function defang(text) {
  return showInvisible(text)
    .replace(/\bhttp(s?):/gi, "hxxp$1:")
    .replace(/\b(javascript|data):/gi, "$1[:]")
    .replace(/\.(?=[\p{L}\p{N}-])/gu, "[.]");
}

if (typeof module !== "undefined") {
  Object.assign(globalThis, require("./parse.js"));
  module.exports = { findLinks, refang, defang, MAX_MESSAGE, MAX_LINKS };
}
