import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { HELP_GUIDES, HELP_KINDS, type HelpGuide } from "../app/helpGuides";
import {
  helpContentType,
  helpFiles,
  renderGuideMarkdown,
  renderHelpGuide,
  renderLlmsTxt,
} from "./renderHelp";

const files = helpFiles(HELP_GUIDES);

/** The icons and share card, which the build copies to the site root. */
const atSiteRoot = (href: string) =>
  existsSync(join(import.meta.dir, "../app/public", href.slice(1)));

/** Every `href` on a page that stays on this site. */
function localLinks(html: string): string[] {
  // The shared bar and footer are checked in apps/site/chrome.test.ts.
  const own = html
    .replace(/<header class="site-header">[\s\S]*?<\/header>/, "")
    .replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, "");
  return [...own.matchAll(/href="(\/[^"#]*)"/g)].map((match) => match[1]!);
}

describe("the help pages", () => {
  test("there is a page and a Markdown copy for every guide", () => {
    expect(files.has("/help")).toBe(true);
    for (const guide of HELP_GUIDES) {
      expect(files.get(`/help/${guide.slug}`)).toContain(guide.title);
      expect(files.get(`/help/${guide.slug}.md`)).toStartWith(
        `# ${guide.title}`,
      );
    }
  });

  test("every page links only to pages that exist, or to the app", () => {
    // Navigable on its own: a person or an agent that lands anywhere can
    // reach every guide, and nothing points at a page that is not there.
    for (const [path, body] of files) {
      if (!path.endsWith("/help") && path.includes(".")) continue;
      for (const href of localLinks(body)) {
        if (href === "/") continue;
        expect(
          files.has(href) || atSiteRoot(href),
          `${path} links to ${href}`,
        ).toBe(true);
      }
      for (const guide of HELP_GUIDES) {
        expect(body).toContain(`href="/help/${guide.slug}"`);
      }
    }
  });

  test("a page says which guide it is, and leads to the next", () => {
    // Previous and next stay within a kind, so two guides of one kind.
    const [first, second] = HELP_GUIDES.filter((g) => g.kind === "how-to");
    const html = files.get(`/help/${first!.slug}`)!;
    expect(html).toContain(
      `<a href="/help/${first!.slug}" aria-current="page">`,
    );
    expect(html).toContain(`href="/help/${second!.slug}" rel="next"`);
    expect(html).toContain(`<link rel="alternate" type="text/markdown"`);
  });

  test("a page is whole without running anything", () => {
    // The scripts that run set the theme and tag the signup links
    // (`apps/site/signupSource.ts`); the other is JSON-LD data. The words are
    // in the HTML as served.
    const html = files.get("/help/approvals")!;
    expect(
      html.match(/<script(?! type="application\/ld\+json")/g),
    ).toHaveLength(2);
    // A section has an address, and the page lists its sections first.
    expect(html).toContain(
      '<h2 id="how-many-approvals">How many approvals</h2>',
    );
    expect(html).toContain('<a href="#how-many-approvals">');
    expect(html).toContain("Still stuck?");
  });

  test("a link to a page unfurls into the Bindersnap card", () => {
    // Pasted into a text or a post, a guide shows its own title and summary
    // over the same card and icon as the rest of the site.
    const guide = HELP_GUIDES[0]!;
    const html = files.get(`/help/${guide.slug}`)!;
    const meta = (property: string) =>
      new RegExp(
        `<meta (?:property|name)="${property}" content="([^"]*)"`,
      ).exec(html)?.[1];

    expect(meta("og:url")).toBe(`https://bindersnap.com/help/${guide.slug}`);
    expect(meta("og:title")).toContain(guide.title);
    expect(meta("og:description")).toBeTruthy();
    expect(meta("twitter:card")).toBe("summary_large_image");
    const image = meta("og:image")!;
    expect(image).toStartWith("https://bindersnap.com/");
    expect(atSiteRoot(new URL(image).pathname)).toBe(true);
  });

  test("words are escaped, not trusted as markup", () => {
    const guide: HelpGuide = {
      slug: "odd",
      kind: "reference",
      title: "Fish & <chips>",
      summary: 'A "quoted" summary',
      sections: [
        {
          heading: "<b>",
          paragraphs: ["1 < 2"],
          terms: [{ term: "<i>", text: "a & b" }],
        },
      ],
    };
    const html = renderHelpGuide(guide, [guide]);
    expect(html).toContain("<dt>&lt;i&gt;</dt><dd>a &amp; b</dd>");
    expect(html).toContain("Fish &amp; &lt;chips&gt;");
    expect(html).toContain("&quot;quoted&quot;");
    expect(html).toContain("<p>1 &lt; 2</p>");
    expect(html).not.toContain("<chips>");
  });

  test("the Markdown numbers steps and keeps every paragraph", () => {
    const md = renderGuideMarkdown(
      HELP_GUIDES.find((guide) => guide.slug === "approvals")!,
    );
    expect(md).toContain("## How many approvals\n\nA new binder needs no");
    expect(
      renderGuideMarkdown(
        HELP_GUIDES.find((guide) => guide.slug === "getting-started")!,
      ),
    ).toMatch(/\n1\. .+\n2\. /);
  });

  test("llms.txt lists every guide; the site's own is apps/site's", () => {
    const text = renderLlmsTxt(HELP_GUIDES);
    for (const guide of HELP_GUIDES) {
      expect(text).toContain(
        `](https://bindersnap.com/help/${guide.slug}.md): ${guide.summary}`,
      );
    }
    expect(files.has("/llms.txt")).toBe(false);
    expect(files.get("/help/llms.txt")).toBe(text);
  });

  test("each file says what it is", () => {
    expect(helpContentType("/help")).toStartWith("text/html");
    expect(helpContentType("/help/approvals.md")).toStartWith("text/markdown");
    expect(helpContentType("/llms.txt")).toStartWith("text/plain");
    expect(helpContentType("/help/help.css")).toStartWith("text/css");
    expect(files.get("/help/help.css")).toContain("--bs-page-bg");
  });
});

describe("four kinds of page", () => {
  const twoKinds: HelpGuide[] = [
    { slug: "a", kind: "how-to", title: "A", summary: "a", sections: [] },
    { slug: "b", kind: "explanation", title: "B", summary: "b", sections: [] },
    { slug: "c", kind: "how-to", title: "C", summary: "c", sections: [] },
  ];

  test("/help lists the guides under their kind, in the kinds' order", () => {
    const html = helpFiles(twoKinds).get("/help")!;
    const howTo = html.indexOf('id="kind-how-to"');
    const why = html.indexOf('id="kind-explanation"');
    expect(howTo).toBeGreaterThan(0);
    expect(why).toBeGreaterThan(howTo);
    // A kind with no guides has no heading.
    expect(html).not.toContain('id="kind-tutorial"');
    // C is listed with A, before the explanation.
    expect(html.indexOf('href="/help/c"')).toBeLessThan(why);
  });

  test("previous and next stay within a kind", () => {
    const html = renderHelpGuide(twoKinds[0]!, twoKinds);
    expect(html).toContain('href="/help/c" rel="next"');
    expect(html).not.toContain('href="/help/b" rel="next"');
  });

  test("llms.txt and the Markdown copy group and keep everything", () => {
    const text = renderLlmsTxt(twoKinds);
    expect(text.indexOf("## How-to guides")).toBeLessThan(
      text.indexOf("## Explanation"),
    );
    const md = renderGuideMarkdown({
      ...twoKinds[0]!,
      sections: [
        {
          heading: "Terms",
          lead: "First.",
          terms: [{ term: "Draft", text: "Yours alone." }],
        },
      ],
    });
    expect(md).toContain("## Terms\n\nFirst.\n\n- **Draft**: Yours alone.");
  });

  test("a guide leads on to the guides it names", () => {
    const html = files.get("/help/approvals")!;
    expect(html).toContain('<h2 id="help-related-title">Read next</h2>');
    expect(html).toContain('<a href="/help/access-and-approval">');
    expect(files.get("/help/approvals.md")).toContain(
      "## Read next\n\n- [Access and approval are separate](https://bindersnap.com/help/access-and-approval.md)",
    );
    const slugs = new Set(HELP_GUIDES.map((guide) => guide.slug));
    for (const guide of HELP_GUIDES) {
      for (const slug of guide.related ?? []) {
        expect(slugs.has(slug), `${guide.slug} → ${slug}`).toBe(true);
        expect(slug).not.toBe(guide.slug);
      }
    }
  });

  test("an explanation gives reasons, not steps", () => {
    for (const guide of HELP_GUIDES.filter((g) => g.kind === "explanation")) {
      for (const section of guide.sections) {
        expect(
          section.steps,
          `${guide.slug}: ${section.heading}`,
        ).toBeUndefined();
      }
    }
  });

  test("a reference page is terms to look up, not steps", () => {
    for (const guide of HELP_GUIDES.filter((g) => g.kind === "reference")) {
      expect(
        guide.sections.some((section) => (section.terms ?? []).length > 0),
        guide.slug,
      ).toBe(true);
      for (const section of guide.sections) {
        expect(
          section.steps,
          `${guide.slug}: ${section.heading}`,
        ).toBeUndefined();
      }
    }
  });

  test("the tutorial is listed first, under Start here", () => {
    const html = files.get("/help")!;
    const start = html.indexOf('id="kind-tutorial"');
    expect(start).toBeGreaterThan(0);
    expect(start).toBeLessThan(html.indexOf('id="kind-how-to"'));
    expect(html).toContain('href="/help/first-document"');
  });

  test("every guide has a kind that /help shows", () => {
    const kinds = new Set(HELP_KINDS.map((entry) => entry.kind));
    for (const guide of HELP_GUIDES) expect(kinds.has(guide.kind)).toBe(true);
  });

  // Search results, bookmarks and the app link to these. A rewrite keeps
  // every one of them, as the page closest to what it used to say.
  test("every address help has ever had still has a page", () => {
    for (const slug of [
      "getting-started",
      "adding-documents",
      "writing",
      "approvals",
      "reviewing",
      "out-of-date",
      "exporting",
      "finding",
      "people",
      "notifications",
    ]) {
      expect(files.has(`/help/${slug}`), slug).toBe(true);
    }
  });
});

describe("what search engines and AI assistants read", () => {
  test("a page carries its breadcrumb and a TechArticle in JSON-LD", () => {
    const html = files.get("/help/approvals")!;
    expect(html).toContain("max-snippet:-1");
    const graph = JSON.parse(
      html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )![1]!,
    )["@graph"] as { "@type": string }[];
    expect(graph.map((node) => node["@type"])).toEqual([
      "Organization",
      "WebSite",
      "BreadcrumbList",
      "TechArticle",
    ]);
  });
});
