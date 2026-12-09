import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  guidesByKind,
  HELP_KINDS,
  helpSectionId,
  type HelpGuide,
} from "../app/helpGuides";
import { analyticsTag } from "../site/analytics";
import { SIGNUP_SOURCE_SCRIPT } from "../site/signupSource";
import {
  breadcrumbLd,
  jsonLdScript,
  ROBOTS_META,
  SHARE_IMAGE_LD,
  SITE,
  WEBSITE_LD,
  ORGANIZATION_LD,
} from "../site/structuredData";
import {
  chromeCss,
  linkCard,
  pageHero,
  siteFooter,
  siteHeader,
} from "../site/chrome";

/**
 * The help guides as ordinary web pages: `/help`, `/help/{slug}`.
 *
 * **Plain HTML, with nothing to run.** Help is for somebody deciding whether to
 * sign up as much as for somebody signed in, and it is read by search engines
 * and AI agents that fetch a page and never run its scripts. So every page is
 * complete as served: its words, a list of every guide, and links onward. The
 * app opens it in a new tab rather than inside the binder, so reading about a
 * step never loses the place where you were doing it.
 *
 * The same words also come as Markdown (`/help/{slug}.md`), listed in
 * `/help/llms.txt`, for an agent that would rather not parse HTML.
 *
 * Built into `dist/help` for GitHub Pages by `scripts/build-help.ts`, and
 * served from the same function by `server.ts` in development.
 */

const TOKENS_CSS = join(
  import.meta.dir,
  "../../packages/ui-tokens/css/bindersnap-tokens.css",
);

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function helpHref(slug?: string): string {
  return slug ? `/help/${slug}` : "/help";
}

const FONTS = "/fonts/fonts.css";

/**
 * The theme the app would show: the choice made in the app on this browser,
 * else the system's. The page reads correctly without it.
 */
const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("bs-theme");var d=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-theme",s||(d?"dark":"light"));}catch(e){}})();`;

function page(params: {
  title: string;
  description: string;
  path: string;
  markdown?: string;
  guides: readonly HelpGuide[];
  current?: string;
  hero: Parameters<typeof pageHero>[0];
  body: string;
  /** schema.org nodes beside the organization and the website. */
  structuredData: object[];
}): string {
  // Grouped as /help is, so the list says what kind of page each one is.
  const nav = guidesByKind(params.guides)
    .map(({ kind, guides }) => {
      const links = guides
        .map((guide) => {
          const here = guide.slug === params.current;
          return `<li><a href="${helpHref(guide.slug)}"${
            here ? ' aria-current="page"' : ""
          }>${escape(guide.title)}</a></li>`;
        })
        .join("");
      return `<p class="help-nav-kind">${escape(kind.heading)}</p><ul>${links}</ul>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(params.title)}</title>
<meta name="description" content="${escape(params.description)}">
${ROBOTS_META}
<link rel="canonical" href="${SITE}${params.path}">
${
  params.markdown
    ? `<link rel="alternate" type="text/markdown" href="${params.markdown}">\n`
    : ""
}<link rel="alternate" type="text/plain" href="/help/llms.txt" title="Every guide, for AI agents">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Bindersnap">
<meta property="og:url" content="${SITE}${params.path}">
<meta property="og:title" content="${escape(params.title)}">
<meta property="og:description" content="${escape(params.description)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Bindersnap: The surveyor asks which version you approved. Show them.">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/help/help.css">
<script>${THEME_SCRIPT}</script>
<script>${SIGNUP_SOURCE_SCRIPT}</script>
${jsonLdScript(params.structuredData)}
${analyticsTag(process.env.BINDERSNAP_GA_MEASUREMENT_ID, "/help")}
</head>
<body>
<a class="help-skip" href="#content">Skip to the guide</a>
${siteHeader(params.path)}
${pageHero(params.hero)}
<div class="help-layout">
  <nav class="help-nav" aria-label="Guides">
    <a class="help-nav-home" href="/help"${
      params.current ? "" : ' aria-current="page"'
    }>All guides</a>
    ${nav}
  </nav>
  <main id="content" class="help-main">
${params.body}
  </main>
</div>
${siteFooter()}
</body>
</html>
`;
}

function sectionHtml(section: HelpGuide["sections"][number]): string {
  const lead = section.lead ? `<p>${escape(section.lead)}</p>` : "";
  const terms = section.terms
    ? `<dl class="help-terms">${section.terms
        .map(
          (entry) =>
            `<dt>${escape(entry.term)}</dt><dd>${escape(entry.text)}</dd>`,
        )
        .join("")}</dl>`
    : "";
  const steps = section.steps
    ? `<ol>${section.steps.map((step) => `<li>${escape(step)}</li>`).join("")}</ol>`
    : "";
  const paragraphs = (section.paragraphs ?? [])
    .map((paragraph) => `<p>${escape(paragraph)}</p>`)
    .join("");
  // The id is what a link from the app, or from one colleague to another,
  // lands on: `/help/approvals#how-many-approvals`.
  return `<section><h2 id="${helpSectionId(section.heading)}">${escape(section.heading)}</h2>${lead}${steps}${terms}${paragraphs}</section>`;
}

/**
 * The guide's sections, as links, above it.
 *
 * A guide is read by somebody stuck on one step. The list lets them see
 * whether their question is on the page, and jump to it, before reading
 * anything. A guide with one or two sections is short enough to need none.
 */
function onThisPage(guide: HelpGuide): string {
  if (guide.sections.length < 3) return "";
  const links = guide.sections
    .map(
      (section) =>
        `<li><a href="#${helpSectionId(section.heading)}">${escape(section.heading)}</a></li>`,
    )
    .join("");
  return `<nav class="help-toc" aria-label="On this page"><p class="help-toc-title">On this page</p><ul>${links}</ul></nav>\n`;
}

/**
 * Where a guide that did not answer the question leads: to us. Send feedback
 * is in the app's sidebar on every page, and takes a question as readily as
 * a bug.
 */
const STILL_STUCK = `<aside class="help-stuck" aria-label="Still stuck?">
<h2>Still stuck?</h2>
<p>Ask us. In Bindersnap, choose <strong>Send feedback</strong> at the foot of the sidebar and write your question. It reaches the people who build Bindersnap, along with the page you were on, so you do not have to explain where you were.</p>
</aside>`;

/**
 * The guides to read next. A page keeps to its kind — a how-to guide gives
 * steps, not reasons — so this is where it leads to the rest.
 */
function relatedGuides(guide: HelpGuide, guides: readonly HelpGuide[]): string {
  const found = (guide.related ?? [])
    .map((slug) => guides.find((entry) => entry.slug === slug))
    .filter((entry): entry is HelpGuide => entry !== undefined);
  if (found.length === 0) return "";
  const links = found
    .map(
      (entry) =>
        `<li><a href="${helpHref(entry.slug)}">${escape(entry.title)}</a><span>${escape(kindHeading(entry))}</span></li>`,
    )
    .join("");
  return `<nav class="help-related" aria-labelledby="help-related-title"><h2 id="help-related-title">Read next</h2><ul>${links}</ul></nav>\n`;
}

export function renderHelpIndex(guides: readonly HelpGuide[]): string {
  const groups = guidesByKind(guides)
    .map(({ kind, guides: inKind }) => {
      const cards = inKind
        .map((guide) =>
          linkCard({
            path: helpHref(guide.slug),
            title: guide.title,
            description: guide.summary,
          }),
        )
        .join("");
      return `<section class="help-kind" aria-labelledby="kind-${kind.kind}"><h2 id="kind-${kind.kind}">${escape(kind.heading)}</h2><p class="help-kind-lede">${escape(kind.lede)}</p><ul class="site-cards help-index">${cards}</ul></section>`;
    })
    .join("\n");
  return page({
    title: "Help and guides — Bindersnap",
    description:
      "Short answers to the questions everybody asks in their first week with Bindersnap.",
    path: "/help",
    guides,
    hero: {
      eyebrow: "Help",
      title: "Help and guides",
      lede: "Start with a ten-minute lesson, follow the steps for a job, look up a fact, or read why Bindersnap works the way it does.",
    },
    structuredData: [
      {
        "@type": "CollectionPage",
        name: "Help and guides",
        url: `${SITE}/help`,
        isPartOf: { "@id": WEBSITE_LD["@id"] },
        hasPart: guides.map((guide) => ({
          "@type": "TechArticle",
          headline: guide.title,
          url: `${SITE}${helpHref(guide.slug)}`,
        })),
      },
    ],
    body: groups,
  });
}

export function renderHelpGuide(
  guide: HelpGuide,
  guides: readonly HelpGuide[],
): string {
  // Previous and next stay among guides of the same kind: the reader of a
  // how-to guide wants another one, not a lesson.
  const sameKind = guides.filter((entry) => entry.kind === guide.kind);
  const index = sameKind.findIndex((entry) => entry.slug === guide.slug);
  const previous = index > 0 ? sameKind[index - 1] : undefined;
  const next = index >= 0 ? sameKind[index + 1] : undefined;
  const pager = [
    previous
      ? `<a class="help-pager-prev" href="${helpHref(previous.slug)}" rel="prev"><span>Previous</span>${escape(previous.title)}</a>`
      : "",
    next
      ? `<a class="help-pager-next" href="${helpHref(next.slug)}" rel="next"><span>Next</span>${escape(next.title)}</a>`
      : "",
  ].join("");

  return page({
    title: `${guide.title} — Bindersnap Help`,
    description: guide.summary,
    path: helpHref(guide.slug),
    markdown: `${helpHref(guide.slug)}.md`,
    guides,
    current: guide.slug,
    hero: {
      eyebrow: "Help",
      title: guide.title,
      lede: escape(guide.summary),
      crumbs: [
        { name: "Help", path: helpHref() },
        { name: guide.title, path: helpHref(guide.slug) },
      ],
    },
    structuredData: [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Help", path: helpHref() },
        { name: guide.title, path: helpHref(guide.slug) },
      ]),
      {
        "@type": "TechArticle",
        headline: guide.title,
        description: guide.summary,
        articleSection: kindHeading(guide),
        inLanguage: "en-US",
        image: SHARE_IMAGE_LD,
        mainEntityOfPage: `${SITE}${helpHref(guide.slug)}`,
        isPartOf: { "@id": WEBSITE_LD["@id"] },
        about: { "@type": "SoftwareApplication", name: "Bindersnap" },
        author: { "@id": ORGANIZATION_LD["@id"] },
        publisher: { "@id": ORGANIZATION_LD["@id"] },
      },
    ],
    body: `${onThisPage(guide)}<article>
${guide.sections.map(sectionHtml).join("\n")}
</article>
${relatedGuides(guide, guides)}${STILL_STUCK}
<nav class="help-pager" aria-label="More guides">${pager}</nav>`,
  });
}

function kindHeading(guide: HelpGuide): string {
  return HELP_KINDS.find((entry) => entry.kind === guide.kind)?.heading ?? "";
}

export function renderGuideMarkdown(
  guide: HelpGuide,
  guides: readonly HelpGuide[] = [],
): string {
  const lines = [`# ${guide.title}`, "", guide.summary, ""];
  for (const section of guide.sections) {
    lines.push(`## ${section.heading}`, "");
    if (section.lead) lines.push(section.lead, "");
    (section.steps ?? []).forEach((step, index) =>
      lines.push(`${index + 1}. ${step}`),
    );
    if (section.steps) lines.push("");
    for (const entry of section.terms ?? []) {
      lines.push(`- **${entry.term}**: ${entry.text}`);
    }
    if (section.terms) lines.push("");
    for (const paragraph of section.paragraphs ?? []) {
      lines.push(paragraph, "");
    }
  }
  const related = (guide.related ?? [])
    .map((slug) => guides.find((entry) => entry.slug === slug))
    .filter((entry): entry is HelpGuide => entry !== undefined);
  if (related.length > 0) {
    lines.push("## Read next", "");
    for (const entry of related) {
      lines.push(`- [${entry.title}](${SITE}${helpHref(entry.slug)}.md)`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

/** The index an agent reads first: https://llmstxt.org. */
export function renderLlmsTxt(guides: readonly HelpGuide[]): string {
  return [
    "# Bindersnap Help",
    "",
    "> Bindersnap keeps an organization's policies and procedures in binders: every document with its current published version, and the record of who approved it and when. These guides explain how to use it.",
    "",
    "Each guide is also a web page at the same address without `.md`.",
    "",
    ...guidesByKind(guides).flatMap(({ kind, guides: inKind }) => [
      `## ${kind.heading}`,
      "",
      kind.lede,
      "",
      ...inKind.map(
        (guide) =>
          `- [${guide.title}](${SITE}${helpHref(guide.slug)}.md): ${guide.summary}`,
      ),
      "",
    ]),
  ].join("\n");
}

export function renderHelpCss(): string {
  return `${readFileSync(TOKENS_CSS, "utf8")}\n${chromeCss()}\n${HELP_CSS}`;
}

/** Every file under `/help`, by the path it is served at. */
export function helpFiles(guides: readonly HelpGuide[]): Map<string, string> {
  const files = new Map<string, string>([
    ["/help", renderHelpIndex(guides)],
    ["/help/llms.txt", renderLlmsTxt(guides)],
    ["/help/help.css", renderHelpCss()],
  ]);
  for (const guide of guides) {
    files.set(helpHref(guide.slug), renderHelpGuide(guide, guides));
    files.set(`${helpHref(guide.slug)}.md`, renderGuideMarkdown(guide, guides));
  }
  return files;
}

export function helpContentType(path: string): string {
  if (path.endsWith(".css")) return "text/css; charset=utf-8";
  if (path.endsWith(".md")) return "text/markdown; charset=utf-8";
  if (path.endsWith(".txt")) return "text/plain; charset=utf-8";
  return "text/html; charset=utf-8";
}

const HELP_CSS = `
*, *::before, *::after { box-sizing: border-box; }
html { background: var(--bs-page-bg); }
body {
  margin: 0;
  background: var(--bs-page-bg);
  color: var(--bs-text-secondary);
  font-family: var(--brand-font-sans);
  font-size: var(--brand-text-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; }
.help-skip {
  position: absolute;
  left: -9999px;
}
.help-skip:focus {
  left: var(--brand-space-4);
  top: var(--brand-space-3);
  z-index: calc(var(--brand-z-nav) + 1);
  padding: var(--brand-space-2) var(--brand-space-3);
  border-radius: var(--brand-radius-md);
  background: var(--bs-surface-1);
}
/* content-box: the 1200px is the hero's, so the sidebar lines up under it. */
.help-layout {
  box-sizing: content-box;
  display: grid;
  grid-template-columns: 220px minmax(0, var(--brand-max-width-text));
  gap: var(--brand-space-16);
  max-width: var(--brand-max-width);
  margin: 0 auto;
  padding: var(--brand-space-12) var(--brand-page-padding-x) var(--brand-space-20);
}
.help-nav {
  position: sticky;
  top: calc(var(--brand-nav-height) + var(--brand-space-8));
  align-self: start;
  font-size: var(--brand-text-sm);
}
.help-nav-kind {
  margin: var(--brand-space-6) 0 0;
  font-weight: var(--brand-weight-semibold);
  color: var(--bs-text-primary);
}
.help-nav ul {
  list-style: none;
  margin: var(--brand-space-2) 0 0;
  padding: 0;
  border-left: 1px solid var(--bs-rule);
}
.help-nav li { margin: 0; }
.help-nav ul a {
  display: block;
  margin-left: -1px;
  padding: var(--brand-space-1-5) var(--brand-space-4);
  border-left: 2px solid transparent;
  line-height: var(--brand-leading-normal);
  text-decoration: none;
  color: var(--bs-text-secondary);
}
.help-nav ul a:hover { color: var(--bs-text-primary); }
.help-nav ul a[aria-current="page"] {
  border-left-color: var(--brand-coral);
  color: var(--bs-text-primary);
  font-weight: var(--brand-weight-semibold);
}
.help-nav-home {
  font-family: var(--brand-font-mono);
  font-size: var(--brand-text-label);
  letter-spacing: var(--brand-tracking-wide);
  text-transform: uppercase;
  text-decoration: none;
  color: var(--bs-text-muted);
}
.help-nav-home:hover,
.help-nav-home[aria-current="page"] { color: var(--bs-text-primary); }
.help-main { min-width: 0; }
.help-main h2 {
  margin: var(--brand-space-12) 0 var(--brand-space-3);
  font-family: var(--brand-font-serif);
  font-size: 1.625rem;
  font-weight: var(--brand-weight-semibold);
  line-height: var(--brand-leading-snug);
  letter-spacing: var(--brand-tracking-snug);
  color: var(--bs-text-primary);
}
/* A section linked to by its anchor stops below the bar, not under it. */
.help-main h2[id] {
  scroll-margin-top: calc(var(--brand-nav-height) + var(--brand-space-6));
}
.help-toc {
  margin: 0 0 var(--brand-space-10);
  padding: var(--brand-space-4) var(--brand-space-5);
  border: 1px solid var(--bs-rule);
  border-radius: var(--brand-radius-lg);
  background: var(--bs-surface-1);
  font-size: var(--brand-text-sm);
}
.help-toc-title {
  margin: 0 0 var(--brand-space-2);
  font-family: var(--brand-font-mono);
  font-size: var(--brand-text-label);
  letter-spacing: var(--brand-tracking-wide);
  text-transform: uppercase;
  color: var(--bs-text-muted);
}
.help-toc ul { list-style: none; margin: 0; padding: 0; }
.help-toc li { margin: 0; }
.help-toc a {
  display: block;
  padding: var(--brand-space-1) 0;
  color: var(--bs-text-secondary);
  text-decoration: none;
}
.help-toc a:hover { color: var(--bs-coral-text); text-decoration: underline; }
.help-related { margin-top: var(--brand-space-12); }
.help-main .help-related h2 {
  margin: 0 0 var(--brand-space-3);
  font-size: var(--brand-text-body-lg);
}
.help-related ul { list-style: none; margin: 0; padding: 0; }
.help-related li {
  display: flex;
  justify-content: space-between;
  gap: var(--brand-space-4);
  padding: var(--brand-space-2) 0;
  border-top: 1px solid var(--bs-rule);
}
.help-related span { color: var(--bs-text-muted); font-size: var(--brand-text-sm); }
.help-stuck {
  margin-top: var(--brand-space-12);
  padding: var(--brand-space-5) var(--brand-space-6);
  border-radius: var(--brand-radius-xl);
  background: var(--bs-surface-2);
  color: var(--bs-text-secondary);
}
.help-main .help-stuck h2 {
  margin: 0 0 var(--brand-space-2);
  font-size: var(--brand-text-body-lg);
}
.help-stuck p { margin: 0; }
.help-main article > :first-child h2,
.help-main article > h2:first-child { margin-top: 0; }
.help-main p { margin: 0 0 var(--brand-space-4); }
.help-main ol { margin: 0 0 var(--brand-space-4); padding-left: 1.4em; }
.help-main article li { margin: var(--brand-space-1-5) 0; }
.help-index { margin: 0; }
.help-kind + .help-kind { margin-top: var(--brand-space-12); }
.help-main .help-kind h2 { margin-top: 0; margin-bottom: var(--brand-space-1); }
.help-kind-lede { color: var(--bs-text-muted); }
.help-terms { margin: 0 0 var(--brand-space-4); }
.help-terms dt {
  margin-top: var(--brand-space-4);
  font-weight: var(--brand-weight-semibold);
  color: var(--bs-text-primary);
}
.help-terms dd { margin: var(--brand-space-1) 0 0; }
.help-pager {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--brand-space-4);
  margin-top: var(--brand-space-16);
}
.help-pager a {
  display: flex;
  flex-direction: column;
  gap: var(--brand-space-1);
  padding: var(--brand-space-4) var(--brand-space-5);
  border: 1px solid var(--bs-rule);
  border-radius: var(--brand-radius-lg);
  background: var(--bs-surface-1);
  text-decoration: none;
  font-family: var(--brand-font-serif);
  font-weight: var(--brand-weight-semibold);
  color: var(--bs-text-primary);
  transition: border-color var(--brand-transition-base);
}
.help-pager a:hover { border-color: var(--brand-coral); }
.help-pager span {
  font-family: var(--brand-font-mono);
  font-size: var(--brand-text-label);
  font-weight: var(--brand-weight-regular);
  letter-spacing: var(--brand-tracking-wide);
  text-transform: uppercase;
  color: var(--bs-text-muted);
}
.help-pager-next { grid-column: 2; text-align: right; }
a:focus-visible {
  outline: 2px solid var(--brand-coral);
  outline-offset: 2px;
}
@media (max-width: 900px) {
  .help-layout {
    grid-template-columns: 1fr;
    gap: var(--brand-space-10);
    padding: var(--brand-space-8) var(--brand-page-padding-x-sm) var(--brand-space-16);
  }
  .help-nav {
    position: static;
    order: 2;
    padding-top: var(--brand-space-6);
    border-top: 1px solid var(--bs-rule);
  }
}
@media (max-width: 560px) {
  .help-pager { grid-template-columns: 1fr; }
  .help-pager-next { grid-column: auto; }
}
`;
