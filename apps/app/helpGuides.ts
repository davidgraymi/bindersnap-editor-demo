/**
 * The help guides: short, plain, and about the job rather than the buttons.
 *
 * Each one answers a question somebody actually asks in their first week —
 * "how do I get our manual in here?", "who has to approve this?", "what do I
 * hand the surveyor?". Kept as data so the page is one component and the
 * words can be reviewed in one place.
 *
 * **Every guide is one of four kinds** (https://diataxis.fr), and keeps to it:
 * a lesson, a recipe, facts to look up, or the reasons. A page that mixes them
 * makes a reader dig for the one they came for. Steps go in a how-to guide and
 * link to the explanation; an explanation has no steps. See
 * `docs/design/help-diataxis.md`.
 */

import { EXPLANATION } from "./help/explanation";
import { HOW_TO } from "./help/howTo";

/**
 * - `tutorial`: a lesson. A newcomer does something real once, start to
 *   finish, and learns by doing it.
 * - `how-to`: a recipe. Somebody who knows what they want gets it done.
 * - `reference`: facts to look up — roles, states, settings, limits, words.
 * - `explanation`: why Bindersnap works the way it does.
 */
export type HelpKind = "tutorial" | "how-to" | "reference" | "explanation";

/**
 * The four kinds in the order `/help` lists them, with what each is for.
 *
 * **Headed by Diátaxis's own names.** Tutorials, how-to guides and reference
 * are what nearly every documentation site calls them, so a reader knows what
 * is under each before reading it, and the page says what the code says. The
 * line under each heading is the plain-words version.
 */
export const HELP_KINDS: readonly {
  kind: HelpKind;
  heading: string;
  lede: string;
}[] = [
  {
    kind: "tutorial",
    heading: "Tutorials",
    lede: "A lesson to work through once, start to finish.",
  },
  {
    kind: "how-to",
    heading: "How-to guides",
    lede: "Steps for a job you already know you need to do.",
  },
  {
    kind: "reference",
    heading: "Reference",
    lede: "Roles, states, settings, files and words, laid out to scan.",
  },
  {
    kind: "explanation",
    heading: "Explanation",
    lede: "Why Bindersnap works the way it does.",
  },
];

/** A word or a setting, and what it means: a reference page's entries. */
export interface HelpTerm {
  term: string;
  text: string;
}

/**
 * A section renders in this order: `lead`, `steps`, `terms`, `paragraphs`.
 */
export interface HelpSection {
  heading: string;
  /** A paragraph before the steps or the terms. */
  lead?: string;
  steps?: string[];
  terms?: HelpTerm[];
  paragraphs?: string[];
}

export interface HelpGuide {
  slug: string;
  kind: HelpKind;
  title: string;
  summary: string;
  sections: HelpSection[];
  /**
   * Guides to read next, by slug: a how-to guide's explanation, an
   * explanation's how-to guides. Listed under the guide, so a page keeps to
   * its kind and still leads to the rest.
   */
  related?: string[];
}

export const HELP_GUIDES: HelpGuide[] = [
  ...HOW_TO,
  {
    slug: "notifications",
    kind: "reference",
    title: "Knowing when it is your turn",
    summary:
      "The bell tells you when a change needs you, or when one you are part of moves.",
    sections: [
      {
        heading: "What the bell shows",
        paragraphs: [
          "When somebody asks for your review, comments on a change you are part of, or publishes one, the bell in the top bar gets a number. Open it to see what happened, and open a change to mark it read.",
        ],
      },
    ],
  },
  ...EXPLANATION,
];

/**
 * A section's anchor on its guide's page: "Who signs off on a folder or a
 * document" is `#who-signs-off-on-a-folder-or-a-document`.
 *
 * Derived from the heading so the app can link to one section
 * (`helpLinks.ts`) and the page renders the same id (`renderHelp.ts`).
 * Rewording a heading moves its anchor: `helpGuides.test.ts` fails when a
 * link in the app points at a section that is no longer there.
 */
export function helpSectionId(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * The guides grouped by kind, in `HELP_KINDS` order, each group in the order
 * the guides are listed. A kind with no guides is left out.
 */
export function guidesByKind(
  guides: readonly HelpGuide[],
): { kind: (typeof HELP_KINDS)[number]; guides: HelpGuide[] }[] {
  return HELP_KINDS.map((kind) => ({
    kind,
    guides: guides.filter((guide) => guide.kind === kind.kind),
  })).filter((group) => group.guides.length > 0);
}

export function findGuide(slug: string | undefined): HelpGuide | null {
  return HELP_GUIDES.find((guide) => guide.slug === slug) ?? null;
}
