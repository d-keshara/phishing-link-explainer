# How it works

```text
index.html       the page and its security policy
style.css        the layout
js/
  parse.js       splits one link into parts
  rules.js       every warning sign and its reason
  extract.js     finds links in a message, and defangs text
  analyse.js     joins the steps and writes the report
  examples.js    made-up examples for the page
  page.js        shows the result
tests/           run with "node --test"
```

The data moves in one direction:

```text
text -> findLinks -> parseLink -> checkLink -> page or report
```

Only `page.js` touches the page, so the tests can run the other files without a browser.

## Reading the link like a browser

The tool uses the browser's own `URL` parser instead of a home-made one. A checker that reads a link differently from the browser can be fooled.

The parser also does useful work. It turns `3221225994` and `0xC0.0x00.0x02.0x0A` into `192.0.2.10`, removes hidden letters and changes foreign letters into their `xn--` form. The tool compares this with what was typed, and a difference can be a warning sign.

Creating a `URL` object only reads text. It does not connect to anything.

## Finding the real domain

Usually the real domain is the last two names: `example.com`. With an ending such as `.com.lk` it is the last three.

- `com`, `co`, `gov`, `ac`, `edu`, `net` or `org` followed by a two-letter country code counts as one ending.
- A short list adds others, such as `.sch.lk`, and hosting services such as `github.io`, where each customer gets their own name.

The full Public Suffix List has thousands of entries and changes often. A short list keeps the tool small, but it can be wrong for rare endings.

## Lookalike letters

The Cyrillic `а` and the English `a` look the same but are different characters. Browsers send non-English names as **punycode**: `exаmple` becomes `xn--exmple-4nf`.

The browser gives no way to turn punycode back into letters, so `decodeLabel` does it, following RFC 3492. Each letter is then compared with a small table of lookalikes.

Real Russian and Greek names use these letters too. A strong sign is given only if the whole name could pass as English, or if it mixes them with English letters. Other names get "worth checking".

## Links in a message

`findLinks` looks for HTML links first, then Markdown links, then plain text. For HTML and Markdown it keeps the words the reader sees. If those words are an address on another domain, that is a strong sign.

The HTML pattern reads quoted values whole. Without this, an address containing `<` or `>` could hide a link from the tool. A browser accepts broken HTML that this pattern does not, so a link can still be missed.

## Addresses inside addresses

A link such as `https://news.example/go?to=...` can carry another address. `findAddressInside` looks in the path, the parameters and the part after `#`. It decodes percent-encoding up to twice, and Base64 that starts with `aHR0c`, which is always how "http" begins in Base64.

`analyseLink` repeats this on the address it found, up to five deep, so a link that contains itself cannot loop forever. It only reads text. A short link gives no address to read, so the trail stops there.

## Spelling close to a known name

`isOneEditAway` finds the first letter that differs, then tests whether one added, removed, changed or swapped letter explains it. It is a small version of **edit distance**. Names shorter than six letters are skipped, because too many honest words are close to them.

## Safety decisions

| Decision | Reason |
|---|---|
| Pasted text is added only with `textContent` | It can never become HTML, a script or a working link |
| The security policy starts with `default-src 'none'` | Even if there is a mistake in the code, the browser blocks connections |
| Spell check is off in the box | Some browsers send the text to an online service |
| Hidden characters are shown as codes, such as `[U+202E]` | They could change how our own result looks |
| Reports use defanged addresses | A pasted report must not contain working links |
| Links that cannot be read stay in the list | They must not disappear without a message |
| The message size and number of links have limits | A huge paste must not freeze the page, and a test checks the time |
| Text without a readable link gives "Not checked" | A failed check must not look like good news |
| An old result is removed when the text changes | It must not be read as the result for the new link |
| "The checker has not started" is visible until the scripts are ready | A broken page must not look ready |

A policy in a `<meta>` tag cannot do everything a server header can. For example, it cannot stop another site from showing this page in a frame.

## Why plain scripts and not modules

Browsers block JavaScript modules when a page is opened from a folder (`file://`). Plain scripts work, so a double-click is enough. The files share their functions, so the order in `index.html` matters.

The last lines of each shared file are only for Node, which runs the tests.

## Adding a rule

Add an object to `RULES` in `js/rules.js` with an `id`, `level`, `title`, `why` and a `find` function. `find` returns a sentence, or `null` when there is nothing to report. Then add a link to `tests/rules.test.js`. A rule without a test makes the tests fail.
