# Phishing Link Explainer

[![Tests](https://github.com/d-keshara/phishing-link-explainer/actions/workflows/tests.yml/badge.svg)](https://github.com/d-keshara/phishing-link-explainer/actions/workflows/tests.yml)

A small web page that explains a link in plain English: where it really goes, and why it may be suspicious.

Phishing links work because people read from the left and stop at the first name they know. This page highlights the part that matters.

- Never opens, sends or saves the link
- Works offline, with nothing to install
- Gives a reason for every warning
- Never says that a link is "safe", because no tool can know that from the text alone

## Example

Paste this made-up link:

```text
https://www.example.com.account-check.test/login
```

The page answers:

```text
1 warning sign found

Strong sign
Another address is written before the real domain
It shows "www.example.com" first, but the real domain is "account-check.test".
```

It then explains each part of the link and says what to do if you are not sure.

## Use it

1. On GitHub, choose **Code > Download ZIP** and extract it.
2. Double-click `index.html`.
3. Paste a link and choose **Explain this link**.

Copy a link without opening it: right-click it, or press and hold it on a phone. The page also has eight made-up examples to try.

## What it checks

| Strong signs | Worth checking |
|---|---|
| Code or file links, such as `javascript:` and `data:` | Links that open another app, such as `mailto:` |
| Text before an `@` sign | Letters outside the English alphabet |
| A number address (IP), including unusual forms | A well-known name that is only part of the address |
| Lookalike letters, including `xn--` addresses | Shortened links |
| Hidden or disguised characters | Another address hidden inside the link |
| Another address before the real domain | Many subdomains, unusual ports and plain `http` |

A **strong sign** is a common trick with few honest uses. **Worth checking** means it is often normal. Neither is proof.

## Limitations

- **No warning signs does not mean a link is safe.** A new, harmful site can have a perfectly normal address.
- It reads only the text of the link. It does not visit the site, follow short links or look the site up in a list of known bad sites. [Google Safe Browsing](https://transparencyreport.google.com/safe-browsing/search) and [VirusTotal](https://www.virustotal.com/gui/home/url) do that, but they receive the link you enter.
- It knows common two-part endings such as `.com.lk`, `.gov.lk` and `.co.uk`, not all of them. For an unlisted one, the highlighted domain can be wrong. The [Public Suffix List](https://publicsuffix.org/) is the full list.
- The lists of well-known names, short link services and lookalike letters are short.
- It does not warn about a well-known name used with a different ending.
- It gives false alarms, for example for newsletter links that pass through another site.

## Documentation

- [User manual](docs/manual.md): reading the results, each warning sign and troubleshooting
- [How it works](docs/how-it-works.md): the design and the reasons behind it
- [Changelog](CHANGELOG.md)

## Tests

```text
node --test
```

The tests need Node.js 22 or newer and no packages. They cover suspicious links, normal links and the promises about privacy.

## Author and licence

Made by [Dhananjana Keshara (D. Kezara)](https://github.com/d-keshara). Released under the [MIT License](LICENSE).

Company names in the rules are used only to spot imitations. This project is not connected to those companies.
