"use strict";

// Splits a link into parts. It never opens the link: it only reads the text.
// The browser's own URL parser does the hard work, so we see the link the way a browser does.

const MAX_LENGTH = 10000;

// Links that carry their own content instead of a web address.
const CONTENT_SCHEMES = new Set(["blob", "data", "file", "javascript", "vbscript"]);

// Characters that take no space or change the direction of text.
const INVISIBLE = /[\u0000-\u001F\u007F\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;

// "com" + a two-letter country code is one ending: .com.lk, .co.uk, .gov.au
const SHARED_WORDS = new Set(["ac", "co", "com", "edu", "gov", "net", "org"]);

// Other two-part endings. The full public list has thousands. This is a short one.
const TWO_PART_ENDINGS = new Set([
  "assn.lk", "grp.lk", "hotel.lk", "int.lk", "ltd.lk", "ngo.lk", "sch.lk", "soc.lk", "web.lk",
  "ltd.uk", "me.uk", "nhs.uk", "plc.uk", "police.uk", "sch.uk",
  "firm.in", "gen.in", "ind.in", "nic.in", "go.jp", "ne.jp", "or.jp", "go.kr", "or.kr", "id.au",
  // Hosting services where each customer gets a name before the ending.
  "github.io", "netlify.app", "pages.dev", "vercel.app", "web.app",
]);

function parseLink(input) {
  const text = trimInvisible(input);
  if (!text) return fail("Paste a link first.");
  if (text.length > MAX_LENGTH) return fail("This text is too long to check.");

  // Browsers ignore tabs and line breaks inside a link, so "java<tab>script:" still works.
  const joined = text.replace(/[\t\r\n]/g, "");
  const scheme = findScheme(joined);
  if (CONTENT_SCHEMES.has(scheme)) return parseOther(scheme, joined);

  if (/\s/.test(text)) {
    return fail("There is a space or line break inside this text. Paste one link only, without other words.");
  }
  if (!scheme && /^[^/\\@:?#]+@[^/\\@:?#]+$/.test(text)) {
    return fail("This looks like an email address, not a link.");
  }
  return !scheme || scheme === "http" || scheme === "https" ? parseWeb(text, scheme) : parseOther(scheme, text);
}

function parseWeb(text, scheme) {
  const full = scheme ? text : "https://" + text.replace(/^[\\/]+/, "");
  let url;
  try {
    url = new URL(full);
  } catch {
    return fail("This is not a complete web link, so it could not be checked.");
  }

  const host = url.hostname.replace(/\.$/, "");
  const isIp = host.startsWith("[") || /^\d+\.\d+\.\d+\.\d+$/.test(host);
  if (!host || (!scheme && !isIp && !host.includes("."))) {
    return fail("This does not look like a web link, so it could not be checked.");
  }

  const names = isIp
    ? { subdomain: "", domain: host, name: "", ending: "" }
    : splitHost(host);

  const link = {
    ok: true,
    isWeb: true,
    text,
    scheme: url.protocol.slice(0, -1),
    schemeWasMissing: !scheme,
    host,
    typedHost: findTypedHost(full),
    readableHost: host.split(".").map(decodeLabel).join("."),
    isIp,
    ...names,
    user: findUser(url),
    port: url.port,
    url,
  };
  link.parts = describeParts(link);
  return link;
}

// Links such as mailto: and javascript: have no web address inside.
function parseOther(scheme, text) {
  return {
    ok: true,
    isWeb: false,
    text,
    scheme,
    parts: [
      part("scheme", "Type of link", text.slice(0, scheme.length + 1), "Tells the device what to do with the rest. This is not a normal web link."),
      part("rest", "Content", text.slice(scheme.length + 1), "What is handed to the app or browser."),
    ],
  };
}

function findScheme(text) {
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(text);
  if (!match) return "";
  const word = match[1].toLowerCase();
  // In "example.com:8080" the word before ":" is a host, not a scheme.
  return word.includes(".") || word === "localhost" ? "" : word;
}

// The host exactly as it was typed, before the browser tidies it up.
function findTypedHost(text) {
  const authority = /^[a-z]+:[\\/]*([^\\/?#]*)/i.exec(text)[1];
  return authority.slice(authority.lastIndexOf("@") + 1).replace(/:\d*$/, "").replace(/\.$/, "");
}

function findUser(url) {
  return url.password ? `${url.username}:${url.password}` : url.username;
}

// login.shop.com.lk -> subdomain "login", domain "shop.com.lk", name "shop", ending "com.lk"
function splitHost(host) {
  const labels = host.split(".");
  const lastTwo = labels.slice(-2).join(".");
  const [second, last] = labels.slice(-2);
  const isTwoPart = TWO_PART_ENDINGS.has(lastTwo) || (SHARED_WORDS.has(second) && last?.length === 2);
  const endingSize = isTwoPart && labels.length > 2 ? 2 : 1;
  const start = Math.max(labels.length - endingSize - 1, 0);
  return {
    subdomain: labels.slice(0, start).join("."),
    domain: labels.slice(start).join("."),
    name: labels[start],
    ending: labels.length > 1 ? labels.slice(-endingSize).join(".") : "",
  };
}

// Joined together, the "text" values make the whole link again.
function describeParts(link) {
  const { url } = link;
  const parts = [
    part("scheme", "Connection", `${link.scheme}://`, link.scheme === "https"
      ? "Encrypted on the way to the site. It does not show who owns the site."
      : "Not encrypted. Others on the network may be able to read or change the page."),
  ];
  if (link.user) {
    parts.push(part("user", "Sign-in text", `${link.user}@`, "Text before @ is not the address. The browser does not go there."));
  }
  if (link.subdomain) {
    parts.push(part("subdomain", "Subdomain", `${link.subdomain}.`, "The owner of the real domain can write anything here, even another company's name."));
  }
  parts.push(part("domain", "Real domain", link.domain, link.isIp
    ? "A number address. There is no name to show who owns it."
    : "This decides where the link goes. Check this part letter by letter."));
  if (link.port) {
    parts.push(part("port", "Port", `:${link.port}`, "A numbered door on the server. Normal links leave it out."));
  }
  if (url.pathname !== "/" || url.search || url.hash) {
    parts.push(part("path", "Page", url.pathname, "The page or file on that site. Names written here prove nothing."));
  }
  if (url.search) {
    parts.push(part("query", "Extra data", url.search, "Information passed to the page. It can include your details or another address."));
  }
  if (url.hash) {
    parts.push(part("fragment", "Place on the page", url.hash, "Used by the page itself. It does not change which site opens."));
  }
  return parts;
}

function part(id, label, text, meaning) {
  return { id, label, text, meaning };
}

function fail(error) {
  return { ok: false, error };
}

function trimInvisible(text) {
  const edge = `(?:\\s|${INVISIBLE.source})+`;
  return text.replace(new RegExp(`^${edge}`), "").replace(new RegExp(`${edge}$`), "");
}

// Makes hidden characters visible, so pasted text cannot disguise itself on our page.
function showInvisible(text) {
  return text.replace(INVISIBLE, (char) => `[${codePoint(char)}]`);
}

function codePoint(char) {
  return "U+" + char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
}

// Turns one "xn--" label back into the letters a person would see.
// Punycode (RFC 3492): plain letters first, then coded steps saying which letter goes where.
function decodeLabel(label) {
  if (!label.startsWith("xn--")) return label;
  const code = label.slice(4);
  const split = code.lastIndexOf("-");
  const output = split > 0 ? [...code.slice(0, split)] : [];
  let letter = 128;
  let position = 0;
  let bias = 72;
  let index = split > 0 ? split + 1 : 0;

  while (index < code.length) {
    const start = position;
    let weight = 1;
    for (let k = 36; ; k += 36) {
      const digit = "abcdefghijklmnopqrstuvwxyz0123456789".indexOf(code[index++]);
      if (digit < 0) return label; // broken code: show it unchanged
      position += digit * weight;
      const limit = Math.min(Math.max(k - bias, 1), 26);
      if (digit < limit) break;
      weight *= 36 - limit;
    }
    const size = output.length + 1;
    bias = nextBias(position - start, size, start === 0);
    letter += Math.floor(position / size);
    position %= size;
    if (letter > 0x10FFFF) return label;
    output.splice(position++, 0, String.fromCodePoint(letter));
  }
  return output.join("");
}

function nextBias(change, size, isFirst) {
  let delta = Math.floor(change / (isFirst ? 700 : 2));
  delta += Math.floor(delta / size);
  let k = 0;
  while (delta > 455) {
    delta = Math.floor(delta / 35);
    k += 36;
  }
  return k + Math.floor((36 * delta) / (delta + 38));
}

// Browsers ignore this line. Node needs it to run the tests.
if (typeof module !== "undefined") module.exports = { CONTENT_SCHEMES, parseLink, splitHost, decodeLabel, showInvisible, codePoint };
