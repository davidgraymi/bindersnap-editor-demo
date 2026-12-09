# AGENTS.md — the public site (`apps/site`)

Read with the root `AGENTS.md`, whose design rules (tokens, typography, colour,
voice) apply here too. This file covers only what is particular to
`bindersnap.com`.

## What it is

`apps/site/` is the marketing site: the landing page, pricing, policy
templates, regulatory requirements, pages per kind of provider, comparisons and
a glossary. It is `bindersnap.com`; the app is `app.bindersnap.com` (issue
#718), so a marketing page never takes an organization's name.

Each marketing page is Markdown with front matter in
`apps/site/content/{collection}/{slug}.md`, so whoever checks a regulatory
claim reviews it as a text diff. It is rendered the way `/help` and `/legal`
are: plain HTML with nothing to run, a Markdown copy at `{path}.md`, JSON-LD,
and listed in `/sitemap.xml`, `/llms.txt` and `/llms-full.txt`
(`scripts/build-site.ts`, served live by `server.ts`).

The policy manual indexes at `/manuals` are built from data, not prose:
`policyManuals.ts` holds each provider's rows (the policy, the rule, the survey
tag), and the page's table, its Markdown copy and its Word download all come
from them. A row is checked against the eCFR text and the State Operations
Manual appendix that prints its tag. `named` is true only where the rule's own
words ask for a policy, procedure, plan or program.

`/survey-tags` is the same rows looked up by tag number (`surveyTags.ts`), so
a tag page and its manual index cannot disagree.

Templates, manual indexes and tools each offer "Email it to me"
(`sendForm.ts`): a plain form posted to the API, which sends the page and
keeps the address for the founder to write to. The hint under the form and
section 7 of the Privacy Policy say the same thing about what we do with the
address; change them together. The page still runs no script: the API sends
the reader back to `#sent`, and `:target` shows the line.

`renderSite.test.ts` is the quality gate: length of titles and descriptions,
minimum words, no broken internal links, no claims we cannot make (never
"HIPAA compliant": Bindersnap holds no patient data). Marketing copy may say
"policy"; the app says "document". `pageTitles.test.ts` holds every public
page's `<title>` — landing, marketing, help and legal — to 70 characters, the
length Bing Webmaster Tools flags.

`structuredData.ts` is what every public page tells search engines and AI
assistants: the organization and website JSON-LD nodes, the breadcrumb, and
the robots meta that lets an answer quote a page in full. Marketing, help and
legal build their `<head>` from it; `index.html` carries a copy that
`renderSite.test.ts` holds equal.

`chrome.ts` is the bar and footer every public page wears — landing, marketing,
help and legal — styled by `chrome.css`. The landing page is a static
`index.html` with a copy of that markup; `landing.test.ts` holds its links to
the lists in `chrome.ts`.

## The landing page

### Sign-up form

The hero and the closing CTA each have one: `.email-row` (hero) and
`.cta-email-row` (closing), from `landing.css` — an email input and a coral
button in one rounded container with a coral focus ring, and a `.form-hint`
line under it. The button signs up; there is no waitlist — except while
Bindersnap is closed (`hosting.ts`, `docs/ops/hosting.md`), when the closed
build rewrites the landing page's buttons and bar (`closeLanding`) and the
boxes lead to the closed page, which takes the address.

### Closed

`BUN_PUBLIC_HOSTING=closed` builds the site with no way in: a line above the
bar on every page (`closedBanner`), no Sign in, every trial button asking for
an address instead (`CLOSED_CTA_LABEL`), and no "Email it to me". A new call
to action that signs up must do the same: check `hosting()`, as `chrome.ts`,
`renderSite.ts` and `sharePage.ts` do. `hosting.test.ts` holds the landing
page to it.

### Section eyebrow

Each section opens with a mono coral label with flanking rules. On the landing
page that is `.eyebrow-tag` (`landing.css`); elsewhere it is `.bs-eyebrow` from
the token file.

### Scroll rhythm

The five sections between the chaos strip and the founder note — The Solution,
The Record, the before/after, The Review, The Editor — each have a **different
silhouette, on purpose**:

| Section        | Shape                                               | Tone   |
| -------------- | --------------------------------------------------- | ------ |
| The Solution   | sticky left lede + three numbered rows on hairlines | paper  |
| The Record     | one framed chain diagram + a divided claims line    | tinted |
| Before / after | one ledger, the pairs answering across each row     | paper  |
| The Review     | a three-column strip divided by hairlines           | tinted |
| The Editor     | a full-width copy of the editor + a line of notes   | paper  |

They used to be four consecutive "centred header, then a row of bordered
cards" sections. The eye pattern-matches that by the second one and starts
skimming — on the half of the page that leads to the CTA, which is exactly
where interest should be building instead.

So when you add or rework a section in this stretch: **do not reach for a
three-across card grid**, and keep the tinted/paper alternation intact
(`.section-band` puts a bare `<section>` on the tinted beat). If a new section
needs a shape, give it one nothing adjacent already has.

Every new section needs an eyebrow, a Lora headline, and one clear action —
never two competing CTAs.

### The editor window

The Editor section's window is a copy of the real editor, and only the
editor, drawn in HTML (`.edw-*` in `landing.css`): the ribbon, the sheet and
the status bar, with lucide's icons as the editor uses. No app chrome, no Files
pane, no top bar: the section's one job is to show there is an editor and that
it looks good. It is laid out at a laptop's width and zoomed to fit by
`installEditorDemoZoom` (`landing.ts`). When the editor's look changes, change
this copy with it, or the landing page is showing customers something the
product doesn't look like.

### Scroll reveal

Add `.reveal` (`landing.css`) to any block-level element below the fold, and
`.reveal-d1` through `.reveal-d3` for staggered delays. `installScrollReveal`
in `landing.ts` adds `.in` on intersect. Marketing pages only.

### Dark sections

When a section uses `--brand-ink` as the background (the chaos strip — always
dark, regardless of theme), text uses `--brand-on-dark-primary`, secondary text
uses `--brand-on-dark-secondary`, and rules use `--brand-on-dark-rule`.
