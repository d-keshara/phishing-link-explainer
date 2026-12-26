# Phishing Link Explainer: User Manual

| | |
|---|---|
| **Version** | 1.1.0 |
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

You paste a link, a message or the HTML of an email. The page finds each link, splits it into parts, highlights the real domain and lists any warning signs with a reason for each.

It never opens a link, and it never tells you that a link is safe.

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
3. Paste it in the box and press Enter, or choose **Analyse**. Shift+Enter starts a new line.

You can also paste a whole message. If it has more than one link, choose each one in the list to see its details.

Copied text often loses the real address behind a link, and keeps only the words you see. To compare the two, copy the link itself or paste the HTML of the email.

To see how it works first, choose one of the made-up examples.

## 5. Reading the results

| Heading | Meaning |
|---|---|
| **1 warning sign found** (or more) | Something in the link is a known trick or worth a second look |
| **No warning signs found** | None of the checks matched. This does **not** prove that the link is safe. |
| **3 links found, 2 with warning signs** | You pasted a message. Choose a link in the list to see its details. |
| **Not checked** | No link could be read. You have no result, good or bad. |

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

### Other sections

| Section | What it shows |
|---|---|
| **Where it may send you** | Other addresses written inside the link, in order. None of them is opened. |
| **What each part means** | An explanation of every part of the link |
| **Technical details** | The link as the browser reads it, special letters with their codes, and decoded parameters |
| **Report to share** | A text summary of every link, with a **Copy report** button |

Addresses in the report are **defanged**: `hxxps://login-page[.]test`. Apps do not turn them into links, so nobody opens them by accident. You can paste defanged links into this tool too.

Some signs have a **reference**, such as CWE-601 or RFC 3986. These are public documents that describe the trick.

## 6. What to do with a suspicious link

1. Do not open it.
2. Go to the site yourself: type the address or use the official app.
3. Ask the sender another way, such as a phone number you already have. Do not reply to the message.
4. Report the message in your email or chat app. At work, send the copied report to your IT team.

**Already typed a password there?** Change it on the real site now, and anywhere else you used it. **Gave card details?** Call your bank using the number on the card.

## 7. Warning sign reference

| Sign | Level | Made-up example |
|---|---|---|
| The message shows one address but the link opens another | Strong | `[www.example.com](https://login-page.test/)` |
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
| A name is one letter away from a well-known name | Worth checking | `https://gooogle.test/` |
| It may download a program | Worth checking | `https://files.example/invoice.pdf.exe` |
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
| "There is a space or line break inside this text" | No link was found in the text. If an email split a link over two lines, join them. |
| A link in my message is missing | Paste that link alone. Names without `https://`, `www.` or a `/` after them are not picked out of a message. |
| "This text is too long" | Paste a smaller part. The limit is 30,000 characters. |
| "Copying was blocked" | Select the report text and copy it yourself. |
| "This is not a complete web link" | Copy the link again. Part of it is missing or mistyped. |
| "This looks like an email address" | The tool checks links, not email addresses. |
| The highlighted domain looks wrong | The ending may not be in the short built-in list. See the [limits](../README.md#limitations). |
| A link you trust has a warning | Read the reason. Many "worth checking" signs are normal. |

## 9. Privacy and limits

- Everything happens in your browser. The link is not sent, saved or opened.
- The page's security policy blocks network connections. After the page and its own files load, it requests nothing else.
- The result disappears when you change the text or close the page.
- A link can contain personal details or a sign-in code. Remove them before you share a screenshot or a report.
- The tool can miss harmful links and give false alarms. The [README](../README.md#limitations) lists the known limits.

## 10. Updating and removing

**Update:** download the new ZIP and replace the old folder. See the [changelog](../CHANGELOG.md).

**Remove:** delete the folder. Nothing is stored anywhere else.

## 11. Support

Open an [issue on GitHub](https://github.com/d-keshara/phishing-link-explainer/issues) with the version, your browser and what you expected.

**Do not post a real phishing link or a link with personal details.** Make a similar example that uses `.example` or `.test`.

---

Written by **Dhananjana Keshara (D. Kezara)** · [GitHub](https://github.com/d-keshara) · [Portfolio](https://portfolio.dkezara.com)
