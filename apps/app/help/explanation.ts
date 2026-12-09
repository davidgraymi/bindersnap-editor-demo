import type { HelpGuide } from "../helpGuides";

/**
 * Explanation: why Bindersnap works the way it does.
 *
 * Read away from the work, by somebody who wants to understand rather than to
 * get a job done. **No steps and no settings paths here**: those are in the
 * how-to guides, which these link to through `related`. A heading the app
 * links to keeps its words (`helpLinks.test.ts`).
 */
export const EXPLANATION: HelpGuide[] = [
  {
    slug: "approvals",
    kind: "explanation",
    title: "How a change becomes the record",
    summary:
      "Every version on the record was proposed, read and approved by the people your binder names. Here is why each step is there.",
    sections: [
      {
        heading: "The path every change takes",
        paragraphs: [
          "A change starts in somebody's draft. When they propose it, it becomes a change request. The people who sign off read exactly what changed, comment, and approve it or ask for changes. Once it has every approval the binder needs, it is published, and the new version is the record, with who approved it and when.",
          "Nothing reaches the record any other way. No button edits a published version, and no setting lets one person skip the others. That is why the answer to a surveyor's question is the same however often it is asked.",
        ],
      },
      {
        heading: "How many approvals",
        paragraphs: [
          "A new binder needs no approvals. Moving a manual in is one person's job, and asking colleagues to approve a hundred documents they have already approved on paper helps nobody. Raise the number when colleagues should sign off.",
          "Nobody can approve their own change, so a binder needing one approval needs one person besides the author.",
          "The number is a minimum, not the whole story. A reviewer who asks for changes holds the change until they are happy, however many others have approved it.",
        ],
      },
      {
        heading: "Who approves changes",
        paragraphs: [
          "Only a binder's approvers can approve its changes. They are a list the binder's admins choose: groups, people, or both. Being able to read a binder never puts anyone on it, so giving a colleague access never quietly changes who signs off.",
          "The number of approvals is shared across the whole list. Ask for 3 from the Board and the medical staff, and any 3 of them together will do, not 3 from each. When one group must always sign off, that is a sign-off rule.",
          "Everyone else with access can still read, comment and ask questions. Their comments are part of the record too.",
        ],
      },
      {
        heading: "Who signs off on a folder or a document",
        paragraphs: [
          "Some documents need a particular person or group, whatever else the binder asks. Infection control needs the infection preventionist; the HR folder needs HR. A sign-off rule says so, on the binder, a folder or a single document, and every change that touches it needs one of the people it names.",
          "Rules flow down. A document follows the rules set on it, on the folders above it, and on the binder. Every binder, folder and document page shows them under Who signs off here.",
          "Changing who signs off is itself a change, reviewed like any other, and whoever signs off on the rules has to approve it. A new rule governs the next change after it is published, never the change that adds it: otherwise a rule could approve itself.",
          "Every published version records the rule it met: how many approvals it needed, whose counted, and who gave them.",
        ],
      },
      {
        heading: "If the document changes after it was approved",
        paragraphs: [
          "People approve what they read, not what came after. So by default, a new version of a change clears the approvals already given, and approvers are asked again. A binder can choose to let approvals stand instead. Whichever it chose is recorded with each version it publishes.",
        ],
      },
    ],
    related: ["access-and-approval", "the-record", "drafts"],
  },
  {
    slug: "drafts",
    kind: "explanation",
    title: "Why you work in a draft",
    summary:
      "Your draft is yours until you propose it, and the version on record does not move while you write.",
    sections: [
      {
        heading: "Your own copy of the binder",
        paragraphs: [
          "Edit opens a draft: your own copy of the binder, where you change as many documents as you like. The version on record stays as it is, and nobody is asked to look at anything, however long you take.",
          "That keeps half-written words away from readers. It also lets one draft hold a whole change: a new document, the two it replaces and a renamed folder, reviewed and published together, so the record never shows the new without the old being retired.",
        ],
      },
      {
        heading: "Why saving changes once you propose",
        paragraphs: [
          "Until you propose a draft, nobody reads it, so it saves on its own as you type.",
          "Once you propose it, reviewers are reading it, and in most binders a new version clears the approvals already given. A save is now a decision that reaches other people, so you make it yourself, and the editor asks first.",
        ],
      },
      {
        heading: "Why only some people can write in a change",
        paragraphs: [
          "An approval is for exactly the words that were read. If anyone with access could write into a change, an approval could end up on words nobody chose. So only the change's author, and the co-editors they name, can change what it proposes. Everyone else comments, or starts a change of their own.",
          "A co-editor helps write the change, so a co-editor cannot approve it. Nobody approves their own words.",
        ],
      },
      {
        heading: "When two drafts change the same document",
        paragraphs: [
          "Two people can each have a draft that changes the same document. Neither waits for the other. Whichever is published second has to be brought up to date first, and where both changed the same words, its author chooses between them. Nothing is overwritten without somebody deciding it should be.",
        ],
      },
    ],
    related: ["writing", "out-of-date", "approvals"],
  },
  {
    slug: "access-and-approval",
    kind: "explanation",
    title: "Access and approval are separate",
    summary:
      "Being able to read a binder never makes someone an approver. Here is why the two are kept apart.",
    sections: [
      {
        heading: "Access is who can see and write",
        paragraphs: [
          "A binder is open to everyone in your organization, or only to the people and groups you add. Each of them is a reviewer, who reads and comments; an editor, who writes and publishes; or an admin, who runs the binder. That is access: what somebody can see and do.",
        ],
      },
      {
        heading: "Approval is a list somebody chose",
        paragraphs: [
          "Approvers are named on their own list, and a new binder's list is empty. If access made people approvers, adding a colleague so they could read the manual would quietly change who signs it off.",
          "When a surveyor asks who may approve your infection control policy, the answer should be a list a person chose on purpose, and it is.",
        ],
      },
      {
        heading: "An approver has to be able to read",
        paragraphs: [
          "An approver signs off on words they have read, so only people and groups with access to the binder can be chosen. The list shows everyone in your organization, and the ones without access are there but cannot be picked, so it is clear why.",
        ],
      },
      {
        heading: "One number, shared",
        paragraphs: [
          "The number of approvals counts across the whole list. Choose the Board and the medical staff and ask for 3, and any 3 of them together will do. When a group must always sign off, whatever the others do, give it a sign-off rule on the binder, the folder or the document.",
        ],
      },
      {
        heading: "Groups keep it current",
        paragraphs: [
          "Choose a group rather than its members, and nobody has to remember to update every binder. When somebody joins the Quality Committee or leaves it, every binder that names the committee follows.",
        ],
      },
    ],
    related: ["approvals", "people"],
  },
  {
    slug: "the-record",
    kind: "explanation",
    title: "Why a published version never changes",
    summary:
      "A version on the record stays exactly as it was approved. Here is what that protects, and what the audit packet lets anybody check.",
    sections: [
      {
        heading: "A new version, never an edit",
        paragraphs: [
          "Once a version is published, it stays exactly as it was approved. Changing a document means a new version, proposed and approved like the first. The old one is still there to read and download, with who approved it and when.",
          "That is what lets you answer “which version did we approve in March?” in a minute, years from now, without hunting for a file called FINAL_v3.",
        ],
      },
      {
        heading: "Nothing is deleted from a discussion",
        paragraphs: [
          "Resolving a discussion adds to it: who raised the concern, who answered and who closed it all stay on the change. If it is reopened, that stays too. A record that could lose the history of a concern would not be worth showing anybody.",
        ],
      },
      {
        heading: "Each version keeps its own rules",
        paragraphs: [
          "When a change is published, the rules it met are written onto the version: how many approvals it needed, whose counted and who gave them. Changing the binder's settings later never rewrites what an older version was approved under.",
        ],
      },
      {
        heading: "Archived is not deleted",
        paragraphs: [
          "Archiving takes a document off the binder once the change is published. Every version stays in its history, and restoring it brings it back as its next version, so its numbering carries on from where it stopped.",
        ],
      },
      {
        heading: "What the audit packet proves",
        paragraphs: [
          "The audit packet is one file with every version of a document, every approval, every discussion, and fingerprints that let anybody check nothing was changed afterwards. A surveyor can read it without an account.",
        ],
      },
      {
        heading: "Your record stays readable",
        paragraphs: [
          "Reading and exporting keep working whatever happens with your subscription. A lapsed payment stops new writing, never your answer to a surveyor. It is your record.",
        ],
      },
    ],
    related: ["exporting", "finding", "approvals"],
  },
];
