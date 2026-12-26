"use strict";

// Checks the promises made about the page: no network, no HTML from pasted text, same version everywhere.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const html = read("index.html");
const scripts = fs.readdirSync(path.join(__dirname, "..", "js")).map((file) => read(`js/${file}`)).join("\n");

test("the security policy blocks everything by default", () => {
  const policy = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  for (const rule of ["default-src 'none'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'"]) {
    assert.ok(policy.includes(rule), rule);
  }
  assert.ok(!policy.includes("unsafe"));
  assert.ok(!/https?:/.test(policy));
});

test("the scripts cannot write HTML, connect, navigate or store", () => {
  const banned = /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|window\.open|location|localStorage|sessionStorage|document\.cookie|\.href\s*=[^=]/;
  assert.doesNotMatch(scripts, banned);
});

test("the page opens from a folder: plain scripts and local files only", () => {
  assert.doesNotMatch(html, /type="module"/);
  for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file);
  }
});

test("the version is the same everywhere", () => {
  const { version } = JSON.parse(read("package.json"));
  assert.ok(html.includes(`Version ${version}.`));
  assert.ok(read("CHANGELOG.md").includes(`## ${version} `));
  assert.ok(read("docs/manual.md").includes(`| **Version** | ${version} |`));
});
