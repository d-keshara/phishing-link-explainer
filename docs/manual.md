# Phishing Link Explainer: User Manual

| | |
|---|---|
| **Version** | 1.0.0 |
| **Date** | December 2026 |
| **Author** | Dhananjana Keshara (D. Kezara) |
| **Repository** | [github.com/d-keshara/phishing-link-explainer](https://github.com/d-keshara/phishing-link-explainer) |
| **Licence** | MIT |

## Contents

1. [What the tool does](#1-what-the-tool-does)
2. [Requirements](#2-requirements)
3. [Installation](#3-installation)
4. [Quick start](#4-quick-start)
5. [Reading the results](#5-reading-the-results)
6. [What to do with a suspicious link](#6-what-to-do-with-a-suspicious-link)
7. [Warning sign reference](#7-warning-sign-reference)
8. [Troubleshooting](#8-troubleshooting)
9. [Privacy and limits](#9-privacy-and-limits)
10. [Updating and removing](#10-updating-and-removing)
11. [Support](#11-support)

## 1. What the tool does

You paste a link. The page splits it into parts, highlights the real domain and lists any warning signs with a reason for each.

It never opens the link, and it never tells you that a link is safe.

## 2. Requirements

| Item | Needed |
|---|---|
| Browser | An up-to-date one with JavaScript on. Tested in Chrome and Edge on Windows. |
| Internet | Only to download the tool |
| Other software | None. Node.js 22 or newer is needed only to run the tests. |

## 3. Installation

1. Open the [repository](https://github.com/d-keshara/phishing-link-explainer) and choose **Code > Download ZIP**.
2. Extract the ZIP. The page does not work from inside it.
3. Keep all the files together. `index.html` needs `style.css` and the `js` folder.

## 4. Quick start

1. Double-click `index.html`.
2. Copy the link **without opening it**. Right-click it and choose the copy link option, or press and hold it on a phone.
3. Paste it in the box and press Enter, or choose **Explain this link**.

Copy the link itself, not the words you see in the message. The words can say one address while the link goes to another.

To see how it works first, choose one of the made-up examples.

## 5. Reading the results

| Heading | Meaning |
|---|---|
| **1 warning sign found** (or more) | Something in the link is a known trick or worth a second look |
| **No warning signs found** | None of the checks matched. This does **not** prove that the link is safe. |
| **Not checked** | The text could not be read as one link. You have no result, good or bad. |

Each warning sign has a level:

| Level | Meaning |
|---|---|
| **Strong sign** | A common trick with few honest uses |
| **Worth checking** | Often normal, but look before you continue |

### The parts of a link

```text
https://www.example.com.account-check.test/login
        |--------------|------------------|-----|
           subdomain       real domain     page
```

The **real domain** has a yellow background. It decides which site opens. Everything before it can be made up by the owner of that domain.

The link is shown the way a browser reads it, so it can look different from what you pasted. For example, `http://3221225994` becomes `http://192.0.2.10`.

## 6. What to do with a suspicious link

1. Do not open it.
2. Go to the site yourself: type the address or use the official app.
3. Ask the sender another way, such as a phone number you already have. Do not reply to the message.
4. Report the message in your email or chat app.

**Already typed a password there?** Change it on the real site now, and anywhere else you used it. **Gave card details?** Call your bank using the number on the card.

## 7. Warning sign reference

| Sign | Level | Made-up example |
|---|---|---|
| It can run code or open a file | Strong | `javascript:alert('example')` |
| There is a false address before an @ sign | Strong | `https://www.example.com@login-page.test/` |
| It uses a number instead of a name | Strong | `http://3221225994/verify` |
| It uses letters that look like other letters | Strong | `https://xn--exmple-4nf.test/` |
| It contains hidden or disguised characters | Strong | `https://ex%61mple.test/` |
| Another address is written before the real domain | Strong | `https://www.example.com.account-check.test/` |
| It is not a web link | Worth checking | `mailto:someone@shop.example` |
| It uses letters outside the English alphabet | Worth checking | `https://münchen.example/` |
| A well-known name is used before the real domain | Worth checking | `https://paypal.account-check.test/` |
| A well-known name is only part of the domain | Worth checking | `https://paypal-help.test/` |
| It is a shortened link | Worth checking | `https://short.example/a1b2c3` |
| Another web address is hidden inside | Worth checking | `https://news.example/go?to=https://prize.test/` |
| There are many names before the real domain | Worth checking | `https://a.b.c.example.com/` |
| It uses an unusual port | Worth checking | `https://example.com:8443/` |
| The connection is not encrypted | Worth checking | `http://example.com/` |

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| "The checker has not started" | Extract the ZIP, keep all the files together, turn on JavaScript, and open the page in Chrome or Edge. |
| The page has no colours or layout | `style.css` is missing or the ZIP was not extracted. |
| "There is a space or line break inside this text" | Paste only the link. If an email split it over two lines, join them. |
| "This is not a complete web link" | Copy the link again. Part of it is missing or mistyped. |
| "This looks like an email address" | The tool checks links, not email addresses. |
| The highlighted domain looks wrong | The ending may not be in the short built-in list. See the [limits](../README.md#limitations). |
| A link you trust has a warning | Read the reason. Many "worth checking" signs are normal. |

## 9. Privacy and limits

- Everything happens in your browser. The link is not sent, saved or opened.
- The page's security policy blocks network connections. After the page and its own files load, it requests nothing else.
- The result disappears when you change the link or close the page.
- A link can contain personal details or a sign-in code. Remove them before you share a screenshot.
- The tool can miss harmful links and give false alarms. The [README](../README.md#limitations) lists the known limits.

## 10. Updating and removing

**Update:** download the new ZIP and replace the old folder. See the [changelog](../CHANGELOG.md).

**Remove:** delete the folder. Nothing is stored anywhere else.

## 11. Support

Open an [issue on GitHub](https://github.com/d-keshara/phishing-link-explainer/issues) with the version, your browser and what you expected.

**Do not post a real phishing link or a link with personal details.** Make a similar example that uses `.example` or `.test`.

---

Written by **Dhananjana Keshara (D. Kezara)** · [GitHub](https://github.com/d-keshara) · [Portfolio](https://portfolio.dkezara.com)
