"use strict";

// Connects the page to the parser and the rules.
// Pasted text is only ever added with textContent, so it cannot become HTML or a working link.

const LEVEL_NAMES = { strong: "Strong sign", check: "Worth checking" };

const form = document.getElementById("link-form");
const input = document.getElementById("link-input");
const result = document.getElementById("result");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showResult();
});

// Enter checks the link. A link has no line breaks, so nothing is lost.
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault();
    showResult();
  }
});

// Never leave an old result beside a new link.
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
    input.value = example.link;
    showResult();
  });
  const item = element("li");
  item.append(button);
  document.getElementById("examples").append(item);
}

function clearResult() {
  result.hidden = true;
  result.replaceChildren();
}

function showResult() {
  let content;
  try {
    content = buildResult(input.value);
  } catch {
    content = buildError("Something went wrong, so this link was not checked.");
  }
  result.replaceChildren(...content);
  result.hidden = false;
  result.querySelector("h2").focus();
}

function buildResult(text) {
  const link = parseLink(text);
  if (!link.ok) return buildError(link.error);

  const findings = checkLink(link);
  const content = [buildHeading(findings.length), buildSummary(findings.length)];
  if (findings.length) content.push(buildFindings(findings));
  content.push(element("h3", "What each part means"));
  if (link.schemeWasMissing) {
    content.push(element("p", "The link did not start with http or https, so it was read as https."));
  }
  content.push(buildWholeLink(link.parts), buildParts(link.parts), ...buildAdvice());
  return content;
}

function buildError(message) {
  return [buildHeadingText("Not checked"), element("p", message)];
}

function buildHeading(count) {
  if (count === 0) return buildHeadingText("No warning signs found");
  return buildHeadingText(count === 1 ? "1 warning sign found" : `${count} warning signs found`);
}

function buildHeadingText(text) {
  const heading = element("h2", text);
  heading.tabIndex = -1; // lets the page move focus here, so screen readers read the result
  return heading;
}

function buildSummary(count) {
  return element("p", count === 0
    ? "This does not prove that the link is safe. This page reads the text of the link and cannot see the website."
    : "A warning sign is a reason to stop and check. It is not proof that the link is harmful.");
}

function buildFindings(findings) {
  const list = element("ol", "", "findings");
  for (const finding of findings) {
    const item = element("li");
    item.append(
      element("p", LEVEL_NAMES[finding.level], `level ${finding.level}`),
      element("h3", finding.title),
      element("p", showInvisible(finding.detail), "detail"),
      element("p", finding.why),
    );
    list.append(item);
  }
  return list;
}

function buildWholeLink(parts) {
  const line = element("p", "", "whole-link");
  for (const { id, text } of parts) {
    line.append(element(id === "domain" ? "mark" : "span", showInvisible(text)));
  }
  return line;
}

function buildParts(parts) {
  const list = element("dl", "", "parts");
  for (const { id, label, text, meaning } of parts) {
    const row = element("div", "", id === "domain" ? "real-domain" : "");
    const value = element("dd");
    value.append(element("code", showInvisible(text)), element("p", meaning));
    row.append(element("dt", label), value);
    list.append(row);
  }
  return list;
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

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Last step: everything above worked, so the page is ready.
document.getElementById("not-ready").hidden = true;
