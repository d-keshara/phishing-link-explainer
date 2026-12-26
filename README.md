# Phishing Link Explainer

[![Tests](https://github.com/d-keshara/phishing-link-explainer/actions/workflows/tests.yml/badge.svg)](https://github.com/d-keshara/phishing-link-explainer/actions/workflows/tests.yml)

A browser tool that explains where a link really goes and why it may be suspicious. Paste one link, or a whole message to check every link in it.

Phishing links work because people read from the left and stop at the first name they know. This tool separates the part that matters from the parts anyone can make up.

- Finds lookalike letters, false addresses, disguised numbers and hidden destinations
- Compares the address a message shows with the address it opens
- Never opens, sends or saves the link
- Works offline, with nothing to install
- Gives a reason for every warning
- Never says that a link is "safe", because no tool can know that from the text alone

## Example

Paste this made-up email HTML:

```html
<a href="https://login-page.test/unlock">https://www.example.com/account</a>
```

The result:

```text
1. hxxps://login-page[.]test/unlock
   Real domain: login-page[.]test
   - Strong sign: The message shows one address but the link opens another. You see "hxxps://www[.]example[.]com/account", but it opens "login-page[.]test".
```

This is the report you can copy. Its addresses are **defanged** (`hxxps`, `[.]`) so that nobody opens them by accident. The page also shows each part of the link, the reason for each warning, technical details and what to do next.

## Use it

1. On GitHub, choose **Code > Download ZIP** and extract it.
2. Double-click `index.html`.
3. Paste a link or a message and choose **Analyse**.

Copy a link without opening it: right-click it, or press and hold it on a phone. The page also has eight made-up examples to try.

## What it checks

| Strong signs | Worth checking |
|---|---|
| Text that shows one address while the link opens another | Names one letter away from a well-known name, and program files |
| Code or file links, such as `javascript:` and `data:` | Links that open another app, such as `mailto:` |
| Text before an `@` sign | Letters outside the English alphabet |
| A number address (IP), including unusual forms | A well-known name that is only part of the address |
| Lookalike letters, including `xn--` addresses | Shortened links |
| Hidden or disguised characters | Another address hidden inside the link, even encoded or in Base64 |
| Another address before the real domain | Many subdomains, unusual ports and plain `http` |

A **strong sign** is a common trick with few honest uses. **Worth checking** means it is often normal. Neither is proof.

## Limitations

- **No warning signs does not mean a link is safe.** A new, harmful site can have a perfectly normal address.
- It reads only the text of the link. It does not visit the site, follow short links or look the site up in a list of known bad sites. [Google Safe Browsing](https://transparencyreport.google.com/safe-browsing/search) and [VirusTotal](https://www.virustotal.com/gui/home/url) do that, but they receive the link you enter.
- It knows common two-part endings such as `.com.lk`, `.gov.lk` and `.co.uk`, not all of them. For an unlisted one, the highlighted domain can be wrong. The [Public Suffix List](https://publicsuffix.org/) is the full list.
- The lists of well-known names, short link services and lookalike letters are short.
- It does not warn about a well-known name used with a different ending.
- In a message, it reads a link only up to a space or line break. It does not decode raw email source, attachments, QR codes or pictures.
- It gives false alarms, for example for newsletter links that pass through another site.

## Documentation

- [User manual](docs/manual.md): reading the results, each warning sign and troubleshooting
- [How it works](docs/how-it-works.md): the design and the reasons behind it
- [Changelog](CHANGELOG.md)

## Tests

```text
node --test
```

The tests need Node.js 22 or newer and no packages. They cover suspicious links, normal links, messages, very long input and the promises about privacy.

## Author and licence

Made by [Dhananjana Keshara (D. Kezara)](https://github.com/d-keshara). Released under the [MIT License](LICENSE).

Company names in the rules are used only to spot imitations. This project is not connected to those companies.
