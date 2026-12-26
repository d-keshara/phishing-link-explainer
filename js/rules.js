"use strict";

// Every warning sign is in this file.
// "strong" is a common trick with few honest uses. "check" is often normal, but worth a look.
// find(link) returns a sentence about this link, or null when there is nothing to report.

const DANGEROUS_SCHEMES = new Set(["blob", "data", "file", "javascript", "vbscript"]);

const SHORTENERS = new Set([
  "bit.ly", "buff.ly", "cutt.ly", "goo.gl", "is.gd", "lnkd.in", "ow.ly", "rb.gy", "rebrand.ly",
  "shorturl.at", "t.co", "t.ly", "tiny.cc", "tinyurl.com", "v.gd",
  "short.example", // made up, for the example on the page
]);

// Names that are often copied. This is not a list of bad sites.
const BRANDS = new Set([
  "amazon", "apple", "combank", "dhl", "ebay", "facebook", "github", "google", "instagram",
  "linkedin", "microsoft", "mobitel", "netflix", "paypal", "peoplesbank", "slpost", "whatsapp",
]);

// Endings that look like the end of an address when they appear in the middle.
const FAMILIAR_ENDINGS = new Set(["com", "gov", "lk", "net", "org"]);

// Letters from other alphabets that look like English letters.
const LOOKALIKES = {
  // Cyrillic
  "а": "a", "в": "b", "с": "c", "ԁ": "d", "е": "e", "һ": "h", "і": "i", "ј": "j", "к": "k", "ӏ": "l",
  "м": "m", "о": "o", "р": "p", "ԛ": "q", "г": "r", "ѕ": "s", "т": "t", "у": "y", "ѵ": "v", "ԝ": "w", "х": "x",
  // Greek
  "α": "a", "ε": "e", "ι": "i", "κ": "k", "ν": "v", "ο": "o", "ρ": "p", "τ": "t", "υ": "u", "χ": "x",
  // Unusual Latin letters
  "ɑ": "a", "ɡ": "g", "ı": "i", "ɩ": "i", "ʟ": "l",
};

const RULES = [
  {
    id: "dangerous-scheme",
    level: "strong",
    title: "It can run code or open a file",
    why: "Links that start this way can carry their own content instead of opening a website. Honest messages do not need them.",
    find: (link) => DANGEROUS_SCHEMES.has(link.scheme) ? `It starts with "${link.scheme}:".` : null,
  },
  {
    id: "other-scheme",
    level: "check",
    title: "It is not a web link",
    why: "It may open another app, such as email, phone or messages. This tool only explains web links in detail.",
    find: (link) => !link.isWeb && !DANGEROUS_SCHEMES.has(link.scheme) ? `It starts with "${link.scheme}:".` : null,
  },
  {
    id: "user-in-link",
    level: "strong",
    title: "There is a false address before an @ sign",
    why: "Browsers treat text before @ as a sign-in name. A trusted name can be placed there to hide the real address.",
    find: (link) => link.user ? `"${link.user}" is not where it goes. The real address is "${link.host}".` : null,
  },
  {
    id: "ip-address",
    level: "strong",
    title: "It uses a number instead of a name",
    why: "Public websites normally use a name. A number hides who owns the site. It is normal only for your own router or office systems.",
    find: findIpAddress,
  },
  {
    id: "lookalike-letters",
    level: "strong",
    title: "It uses letters that look like other letters",
    why: "Two addresses can look the same to you and still be different sites.",
    find: findLookalikes,
  },
  {
    id: "international-letters",
    level: "check",
    title: "It uses letters outside the English alphabet",
    why: "This is normal for sites in many languages. If you expected an English name, it may be an imitation.",
    find: findInternationalLetters,
  },
  {
    id: "hidden-characters",
    level: "strong",
    title: "It contains hidden or disguised characters",
    why: "They can make a link look different from the address the browser opens.",
    find: findHiddenCharacters,
  },
  {
    id: "address-in-subdomain",
    level: "strong",
    title: "Another address is written before the real domain",
    why: "People read from the left and stop at the first name they know. The owner of the real domain can put any name in front of it.",
    find: (link) => findFalseAddress(link)
      ? `It shows "${findFalseAddress(link)}" first, but the real domain is "${link.domain}".`
      : null,
  },
  {
    id: "brand-in-subdomain",
    level: "check",
    title: "A well-known name is used before the real domain",
    why: "A name in this position does not show that the company owns the site.",
    find: findBrandInSubdomain,
  },
  {
    id: "brand-in-domain",
    level: "check",
    title: "A well-known name is only part of the domain",
    why: "Anyone can register a domain that includes a company's name. It may or may not belong to that company.",
    find: findBrandInDomain,
  },
  {
    id: "short-link",
    level: "check",
    title: "It is a shortened link",
    why: "The real destination is hidden until you open it. Many honest people use short links too.",
    find: (link) => SHORTENERS.has(link.domain) ? `"${link.domain}" sends you on to another address.` : null,
  },
  {
    id: "hidden-redirect",
    level: "check",
    title: "Another web address is hidden inside",
    why: "Some sites send visitors on to an address given in the link, so you may not stay on the first site.",
    find: findRedirect,
  },
  {
    id: "many-subdomains",
    level: "check",
    title: "There are many names before the real domain",
    why: "On a phone, a long address can push the real domain out of view.",
    find: findManySubdomains,
  },
  {
    id: "odd-port",
    level: "check",
    title: "It uses an unusual port",
    why: "Public websites rarely show a port number. It is common on test systems and home devices.",
    find: (link) => link.port ? `The port is ${link.port}.` : null,
  },
  {
    id: "plain-http",
    level: "check",
    title: "The connection is not encrypted",
    why: "Do not type a password or card number on a page that uses http. An https link is not proof of an honest site either.",
    find: (link) => link.scheme === "http" ? `It starts with "http:", not "https:".` : null,
  },
];

function checkLink(link) {
  return RULES
    .map(({ id, level, title, why, find }) => ({ id, level, title, why, detail: find(link) }))
    .filter((finding) => finding.detail)
    .sort((a, b) => (b.level === "strong") - (a.level === "strong"));
}

function findIpAddress(link) {
  if (!link.isIp) return null;
  // Browsers also accept 3232235777 or 0xC0.0xA8.1.1 and turn them into a normal address.
  if (link.typedHost.toLowerCase() !== link.host && !link.host.startsWith("[")) {
    return `"${link.typedHost}" is an unusual way to write ${link.host}, which hides it further.`;
  }
  return `The address is ${link.host}.`;
}

function findLookalikes(link) {
  if (!link.isWeb || link.isIp) return null;
  for (const label of link.readableHost.split(".")) {
    const letters = [...label].filter((char) => LOOKALIKES[char]);
    const plain = toPlainLetters(label);
    // A real Russian or Greek word also has some of these letters. Report a label only if
    // every letter looks English, or if English letters are mixed in.
    if (letters.length && (/^[a-z0-9-]+$/.test(plain) || /[a-z]/.test(label))) {
      const list = [...new Set(letters)].map((char) => `"${char}" (${codePoint(char)})`).join(", ");
      return `"${label}" looks like "${plain}", but it contains ${list}. The browser reads the address as "${link.host}".`;
    }
  }
  const copied = [link.subdomain, link.name].join(".").split(/[.-]/).find((word) => copiedBrand(word));
  return copied ? `"${copied}" looks like "${copiedBrand(copied)}", but it is spelled differently.` : null;
}

function findInternationalLetters(link) {
  if (!link.isWeb || !link.host.includes("xn--") || findLookalikes(link)) return null;
  return `People see "${link.readableHost}". The browser reads "${link.host}".`;
}

function findHiddenCharacters(link) {
  if (showInvisible(link.text) !== link.text) {
    return `With the hidden characters marked, it is "${showInvisible(link.text)}".`;
  }
  if (!link.isWeb || link.isIp) return null;
  const typed = link.typedHost.toLowerCase().normalize("NFC");
  if (typed === link.host || typed === link.readableHost) return null;
  return `"${link.typedHost}" is read by the browser as "${link.host}".`;
}

// example.com.login.test -> "example.com"
function findFalseAddress(link) {
  const labels = (link.subdomain || "").split(".");
  const end = labels.findLastIndex((label, index) => index > 0 && FAMILIAR_ENDINGS.has(label));
  return end > 0 ? labels.slice(0, end + 1).join(".") : null;
}

function findBrandInSubdomain(link) {
  if (!link.subdomain || BRANDS.has(link.name) || findFalseAddress(link)) return null;
  const brand = link.subdomain.split(/[.-]/).find((word) => BRANDS.has(word));
  return brand ? `"${brand}" appears first, but the real domain is "${link.domain}".` : null;
}

function findBrandInDomain(link) {
  if (!link.name || BRANDS.has(link.name)) return null;
  const brand = link.name.split("-").find((word) => BRANDS.has(word));
  return brand ? `The domain is "${link.domain}", not just "${brand}".` : null;
}

function findManySubdomains(link) {
  if (!link.subdomain) return null;
  const count = link.subdomain.split(".").filter((label) => label !== "www").length;
  return count >= 3 ? `There are ${count} names before "${link.domain}".` : null;
}

function findRedirect(link) {
  if (!link.isWeb) return null;
  const { pathname, search, hash } = link.url;
  const places = [pathname, ...new URLSearchParams(search).values(), ...new URLSearchParams(hash.slice(1)).values(), hash.slice(1)];
  for (const place of places) {
    const target = findAddressInside(decodeTwice(place), place === pathname);
    const isSameSite = target === link.domain || target?.endsWith("." + link.domain);
    if (target && !isSameSite) return `It contains an address on "${target}". You can paste that address here too.`;
  }
  return null;
}

// Returns the host of a web address found in the text, or null.
function findAddressInside(text, isPath) {
  const match = /https?:[\\/]{1,2}[^\s"'<>]+/i.exec(text) || (!isPath && /^[\\/]{2}[^\s"'<>]+/.exec(text));
  if (!match) return null;
  try {
    return new URL(match[0], "https://base.invalid").hostname;
  } catch {
    return null;
  }
}

// Addresses are often encoded once or twice: https%3A%2F%2F or https%253A%252F%252F
function decodeTwice(text) {
  try {
    return decodeURIComponent(decodeURIComponent(text));
  } catch {
    return text;
  }
}

// "pаypal" with a Cyrillic "а" -> "paypal". Accents are removed too: "é" -> "e".
function toPlainLetters(label) {
  return [...label.normalize("NFD").replace(/\p{M}/gu, "")].map((char) => LOOKALIKES[char] || char).join("");
}

// "paypa1" -> "paypal". Returns the brand only when the spelling is different.
function copiedBrand(word) {
  if (BRANDS.has(word)) return null;
  const base = word.replace(/0/g, "o").replace(/3/g, "e").replace(/5/g, "s").replace(/rn/g, "m").replace(/vv/g, "w");
  return [base.replace(/1/g, "l"), base.replace(/1/g, "i")].find((guess) => BRANDS.has(guess)) || null;
}

// Browsers skip this block. Node needs it to run the tests.
if (typeof module !== "undefined") {
  Object.assign(globalThis, require("./parse.js"));
  module.exports = { checkLink, RULES };
}
