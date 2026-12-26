# Changelog

## 1.1.0 (December 2026)

- Checks every link in a message, email HTML or Markdown
- Warns when a link shows one address but opens another
- Finds addresses hidden inside a link, up to five deep, including encoded and Base64 ones
- New signs for names one letter away from a well-known name and for program files
- Technical details, references to public standards, and a report to copy with defanged addresses
- Reads defanged links, such as `hxxps://site[.]example`
- New layout with the link split into labelled parts

## 1.0.0 (December 2026)

First release.

- Splits a link into parts and highlights the real domain
- 15 warning signs, each with a plain-English reason
- Eight made-up examples to try
- Runs in the browser, opens from a folder and makes no network connections
