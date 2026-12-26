"use strict";

// Shows the analysis on the page.
// Pasted text is only ever added with textContent, so it cannot become HTML or a working link.

const form = document.getElementById("link-form");
const input = document.getElementById("link-input");
const result = document.getElementById("result");
const intro = document.getElementById("intro");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showResult();
});

// Enter checks the text. Shift+Enter starts a new line.
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    showResult();
  }
});

// Never leave an old result beside new text.
input.addEventListener("input", clearResult);

document.getElementById("clear-button").addEventListener("click", () => {
  input.value = "";
  clearResult();
  input.focus();
});

for (const example of EXAMPLES) {
  const button = element("button", example.label);
  button.type = "button";
  button.addEventListener("click", () => {
    input.value = example.text;
    showResult();
  });
  const item = element("li");
  item.append(button);
  document.getElementById("examples").append(item);
}

function clearResult() {
  result.hidden = true;
  result.replaceChildren();
  intro.hidden = false;
}

function showResult() {
  let content;
  try {
    content = buildResult(analyseText(input.value));
  } catch {
    content = buildError("Something went wrong, so nothing was checked.");
  }
  result.replaceChildren(...content);
  result.hidden = false;
  intro.hidden = true;
  result.querySelector("h2").focus();
}

function buildResult({ error, items, isMessage, leftOut }) {
  if (error) return buildError(error);
  const detail = element("div");
  detail.append(...buildDetail(items[0]));
  if (!isMessage) return [detail, buildReportBox(items)];
  return [...buildMessageSummary(items, leftOut, detail), detail, buildReportBox(items)];
}

function buildError(message) {
  return [buildHeading("Not checked"), element("p", message)];
}

function buildHeading(text) {
  const heading = element("h2", text);
  heading.tabIndex = -1; // lets the page move focus here, so screen readers read the result
  return heading;
}

// The list of links in a message. Choosing one shows its details below.
function buildMessageSummary(items, leftOut, detail) {
  const flagged = items.filter((item) => item.findings?.length).length;
  const list = element("ul", "", "link-list");
  items.forEach((item, index) => {
    const button = element("button");
    button.type = "button";
    button.setAttribute("aria-pressed", String(index === 0));
    button.append(
      element("span", item.link?.domain || showInvisible(item.address), "link-name"),
      element("span", describeItem(item), "link-status"),
    );
    button.addEventListener("click", () => {
      for (const other of list.querySelectorAll("button")) other.setAttribute("aria-pressed", String(other === button));
      detail.replaceChildren(...buildDetail(item));
    });
    const row = element("li");
    row.append(button);
    list.append(row);
  });

  const note = leftOut ? `Only the first ${items.length} links were checked. ${leftOut} more were left out. ` : "";
  return [
    buildHeading(`${count(items.length, "link")} found, ${flagged} with warning signs`),
    element("p", note + "A link is read up to the first space or line break. Choose a link to see its details."),
    list,
  ];
}

function describeItem({ error, findings }) {
  if (error) return "Not checked";
  if (!findings.length) return "No warning signs found";
  const strong = countLevel(findings, "strong");
  const check = countLevel(findings, "check");
  return [strong && `${strong} strong`, check && `${check} to check`].filter(Boolean).join(", ");
}

function buildDetail({ address, error, link, chain, findings }) {
  if (error) return [buildHeading("Not checked"), element("p", showInvisible(address), "detail"), element("p", error)];

  const content = [
    buildHeading(findings.length ? `${count(findings.length, "warning sign")} found` : "No warning signs found"),
    element("p", findings.length
      ? "A warning sign is a reason to stop and check. It is not proof that the link is harmful."
      : "This does not prove that the link is safe. This page reads the text of the link and cannot see the website."),
    buildAnatomy(link.parts),
  ];
  if (link.schemeWasMissing) {
    content.push(element("p", "The link did not start with http or https, so it was read as https."));
  }
  if (findings.length) content.push(buildFindings(findings));
  if (chain.length > 1) content.push(...buildChain(chain));
  content.push(
    ...buildAdvice(),
    buildFold("What each part means", buildTable(link.parts.map((part) => [part.label, part.meaning]))),
    buildFold("Technical details", buildTable(listFacts(link), "code")),
  );
  return content;
}

// The whole link in one line, with a name under each part.
function buildAnatomy(parts) {
  const line = element("div", "", "anatomy");
  for (const { id, label, text } of parts) {
    const box = element("span", "", id === "domain" ? "part real-domain" : "part");
    box.append(element("code", showInvisible(text)), element("small", label));
    line.append(box);
  }
  return line;
}

function buildFindings(findings) {
  const list = element("ol", "", "findings");
  for (const { level, title, detail, why, reference, inside } of findings) {
    const text = element("div");
    text.append(element("h3", title));
    if (inside) text.append(element("p", `In the address hidden inside: ${inside}`, "inside"));
    text.append(element("p", showInvisible(detail), "detail"), element("p", why));
    if (reference) text.append(element("p", `Reference: ${reference}`, "reference"));
    const item = element("li");
    item.append(element("p", LEVEL_NAMES[level], `level ${level}`), text);
    list.append(item);
  }
  return list;
}

function buildChain(chain) {
  const list = element("ol", "", "chain");
  for (const hop of chain) {
    const item = element("li");
    item.append(element("strong", hop.domain), element("code", showInvisible(hop.text)));
    list.append(item);
  }
  return [
    element("h3", "Where it may send you"),
    element("p", "These addresses are written inside the link. None of them was opened."),
    list,
  ];
}

function buildAdvice() {
  const list = element("ul");
  list.append(
    element("li", "Do not use the link. Open the site yourself by typing its address or using its official app."),
    element("li", "Ask the sender another way, such as a phone number you already have."),
    element("li", "Never give a password, card number or one-time code because a message told you to hurry."),
  );
  return [element("h3", "If you are not sure"), list];
}

function buildReportBox(items) {
  const report = buildReport(items);
  const text = element("pre", report);
  text.tabIndex = 0; // long lines scroll, so the keyboard must reach it
  const status = element("span");
  status.setAttribute("role", "status");
  const button = element("button", "Copy report");
  button.type = "button";
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(report);
      status.textContent = "Copied.";
    } catch {
      status.textContent = "Copying was blocked. Select the text below and copy it.";
    }
  });
  const bar = element("div", "", "actions");
  bar.append(button, status);
  return buildFold("Report to share", element("p", "Addresses are written as hxxps and [.] so that nobody opens them by accident."), bar, text);
}

function buildFold(title, ...content) {
  const fold = element("details");
  fold.append(element("summary", title), ...content);
  return fold;
}

function buildTable(rows, valueTag = "span") {
  const table = element("table");
  for (const [name, value] of rows) {
    const row = element("tr");
    const heading = element("th", showInvisible(name));
    heading.scope = "row";
    const cell = element("td");
    cell.append(element(valueTag, showInvisible(value)));
    row.append(heading, cell);
    table.append(row);
  }
  return table;
}

function count(number, word) {
  return `${number} ${word}${number === 1 ? "" : "s"}`;
}

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Last step: everything above worked, so the page is ready.
document.getElementById("not-ready").hidden = true;
