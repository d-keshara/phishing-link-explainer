"use strict";

// Joins the pieces: text -> links -> parts and warning signs -> report.

const MAX_HOPS = 5;
const LEVEL_NAMES = { strong: "Strong sign", check: "Worth checking" };

// Returns { error } or { items, isMessage, leftOut }.
function analyseText(input) {
  if (input.length > MAX_MESSAGE) return { error: `This text is too long. The limit is ${MAX_MESSAGE} characters.` };
  const text = refang(input);

  const single = parseLink(text);
  if (single.ok) return { items: [analyseLink(single)], isMessage: false, leftOut: 0 };

  // Not one link, so look for links inside the text.
  const links = findLinks(text);
  if (!links.length) return { error: single.error };
  const items = links.slice(0, MAX_LINKS).map(({ text: address, shownText }) => {
    const link = parseLink(address);
    // A link that cannot be read stays in the list, marked as not checked.
    return link.ok ? analyseLink({ ...link, shownText }) : { address, error: link.error };
  });
  return { items, isMessage: true, leftOut: links.length - items.length };
}

// Follows addresses written inside the link. This reads text only: nothing is opened.
function analyseLink(link) {
  const chain = [link];
  while (chain.length < MAX_HOPS) {
    const address = findAddressInside(chain.at(-1));
    const next = address && parseLink(address);
    if (!next?.ok) break;
    chain.push(next);
  }
  const findings = chain
    .flatMap((hop, index) => checkLink(hop).map((finding) => ({ ...finding, inside: index ? hop.host : "" })))
    .sort((a, b) => (b.level === "strong") - (a.level === "strong"));
  return { address: link.text, link, chain, findings };
}

function countLevel(findings, level) {
  return findings.filter((finding) => finding.level === level).length;
}

// Facts for the technical table: [name, value].
function listFacts(link) {
  if (!link.isWeb) return [["Scheme", link.scheme], ["Length", `${link.text.length} characters`]];
  const facts = [
    ["As the browser reads it", link.url.href],
    ["Host", link.host],
  ];
  if (link.typedHost !== link.host) facts.push(["Host as typed", link.typedHost]);
  if (link.readableHost !== link.host) facts.push(["Host as people see it", link.readableHost]);
  const special = [...new Set(link.readableHost)].filter((char) => char > "\u007F");
  if (special.length) facts.push(["Letters outside English", special.map((char) => `${char} ${codePoint(char)}`).join(", ")]);
  if (link.ending) facts.push(["Ending", `.${link.ending}`]);
  facts.push(["Port", link.port || (link.scheme === "https" ? "443 (normal)" : "80 (normal)")]);
  for (const [name, value] of link.url.searchParams) facts.push([`Parameter: ${name}`, value || "(empty)"]);
  facts.push(["Length", `${link.url.href.length} characters`]);
  return facts;
}

// A plain-text report. Addresses are defanged, so they do not become links when it is pasted.
function buildReport(items) {
  const lines = ["Phishing Link Explainer report", "Based on the text of the link only. The site was not visited.", ""];
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${defang(item.address)}`);
    if (item.error) {
      lines.push(`   Not checked: ${item.error}`, "");
      return;
    }
    if (item.link.isWeb) lines.push(`   Real domain: ${defang(item.link.domain)}`);
    if (item.chain.length > 1) lines.push(`   Path: ${item.chain.map((hop) => defang(hop.host)).join(" > ")}`);
    for (const { level, title, detail, inside } of item.findings) {
      const place = inside ? ` (inside: ${defang(inside)})` : "";
      lines.push(`   - ${LEVEL_NAMES[level]}: ${title}${place}. ${defang(detail)}`);
    }
    if (!item.findings.length) lines.push("   No warning signs found. This does not prove that the link is safe.");
    lines.push("");
  });
  return lines.join("\n").trimEnd() + "\n";
}

if (typeof module !== "undefined") {
  Object.assign(globalThis, require("./parse.js"), require("./rules.js"), require("./extract.js"));
  module.exports = { analyseText, buildReport, listFacts };
}
