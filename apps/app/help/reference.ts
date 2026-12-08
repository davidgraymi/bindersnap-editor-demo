import type { HelpGuide } from "../helpGuides";

/**
 * Reference: facts to look up, laid out the same way on every page.
 *
 * Each section is a short lead and a list of terms, each with what it means.
 * **No steps and no reasons**: a reader here wants one fact and is back to
 * work. Every term is the word the app shows, checked against the component
 * that shows it. A heading the app links to keeps its words
 * (`helpLinks.test.ts`).
 */
export const REFERENCE: HelpGuide[] = [
  {
    slug: "roles",
    kind: "reference",
    title: "Roles and what each can do",
    summary:
      "Owner, admin, editor, reviewer and reader: what each can do, and which cost a seat.",
    sections: [
      {
        heading: "In the organization",
        lead: "Everybody in an organization is a member or an owner.",
        terms: [
          {
            term: "Member",
            text: "Belongs to the organization. What they can do in each binder is set binder by binder.",
          },
          {
            term: "Owner",
            text: "Manages the organization's people, binders and billing, and can delete a binder. A paid seat.",
          },
        ],
      },
      {
        heading: "In a binder",
        lead: "Set per binder, for a person or a group. The same person can be an editor in one binder and a reviewer in another.",
        terms: [
          {
            term: "Admin",
            text: "Runs the binder: its people, its rules, its approvers and its settings. Can also do everything an editor can. A paid seat.",
          },
          {
            term: "Editor",
            text: "Writes documents, proposes changes, and publishes changes that have their approvals. A paid seat.",
          },
          {
            term: "Reviewer",
            text: "Reads the binder, comments on changes, and approves or asks for changes if they are one of its approvers. Free.",
          },
          {
            term: "Reader",
            text: "Anyone in the organization, when a binder is open to everyone. Reads it and comments on changes. Free.",
          },
        ],
      },
      {
        heading: "On a change",
        lead: "What a person can do on one change request depends on their part in it, as well as their role.",
        terms: [
          {
            term: "Author",
            text: "Proposed the change. Writes in it, names co-editors, and can close it without publishing. Can never approve it.",
          },
          {
            term: "Co-editor",
            text: "Named by the author or a binder admin. Writes in the change and resolves its conflicts. Cannot approve it.",
          },
          {
            term: "Approver",
            text: "On the binder's list of approvers. Approves the change or asks for changes, unless they are its author or a co-editor.",
          },
          {
            term: "Anyone with access",
            text: "Reads the change, comments on it, and brings it up to date if they can edit in the binder.",
          },
        ],
      },
      {
        heading: "Who costs a seat",
        paragraphs: [
          "Owners, and anyone who is an admin or an editor in at least one binder, are paid seats: $39 a month each. Each person is counted once, however many binders they write in. Reviewers and readers are free, and there is no limit on them.",
        ],
      },
    ],
    related: ["people", "access-and-approval"],
  },
  {
    slug: "change-states",
    kind: "reference",
    title: "What a draft and a change can be",
    summary:
      "Every state a draft and a change request show, and what moves one to the next.",
    sections: [
      {
        heading: "A draft",
        terms: [
          {
            term: "Not proposed",
            text: "Yours alone. Nothing in it is published or up for review, and it saves as you type.",
          },
          {
            term: "Proposed · #N",
            text: "Proposed as change request N. Still yours to write in, saved when you choose Save.",
          },
        ],
      },
      {
        heading: "A change request",
        lead: "Every list of changes shows one of these beside each change.",
        terms: [
          {
            term: "Awaiting approval",
            text: "Open, and short of the approvals the binder needs.",
          },
          {
            term: "Awaiting review",
            text: "Open in a binder that needs no approvals, waiting on a reviewer somebody asked.",
          },
          {
            term: "Changes requested",
            text: "A reviewer asked for changes. It cannot be published until they approve.",
          },
          {
            term: "Approved",
            text: "Has every approval it needs. Anyone who can publish can publish it.",
          },
          {
            term: "Ready to publish",
            text: "In a binder that needs no approvals: nothing is holding it.",
          },
          {
            term: "Published",
            text: "On the record, as each document's next version. It cannot be changed or reopened.",
          },
          {
            term: "Closed",
            text: "Closed without publishing, by its author or a binder admin. Nothing in it reached the record. It can be reopened.",
          },
        ],
      },
      {
        heading: "Notices on an open change",
        terms: [
          {
            term: "Out of date",
            text: "Another change was published after this one began. Bring up to date adds what was published.",
          },
          {
            term: "Conflicts",
            text: "This change and a published one altered the same part of the same document. Its author or a co-editor resolves them.",
          },
        ],
      },
    ],
    related: ["approvals", "out-of-date", "reviewing"],
  },
  {
    slug: "binder-settings",
    kind: "reference",
    title: "Binder settings",
    summary: "Every setting a binder has, tab by tab, and what each one does.",
    sections: [
      {
        heading: "General",
        terms: [
          {
            term: "Name and description",
            text: "What the binder is called, and a line about what belongs in it.",
          },
          {
            term: "Delete this binder",
            text: "Permanent. Only an owner of the organization can do it.",
          },
        ],
      },
      {
        heading: "People & access",
        terms: [
          {
            term: "Open to everyone",
            text: "Ticked, everyone in the organization can read the binder and comment on changes. Unticked, only the people and groups listed can see it.",
          },
          {
            term: "People and groups",
            text: "Who has access, each as a reviewer, an editor or an admin.",
          },
        ],
      },
      {
        heading: "Change requests",
        terms: [
          {
            term: "Every change: Who approves",
            text: "The binder's approvers: groups, people, or both. Empty in a new binder.",
          },
          {
            term: "Every change: Approvals required",
            text: "How many of the approvers must approve each change. 0 in a new binder. The author never counts.",
          },
          {
            term: "Sign-off rules",
            text: "Every rule set on a folder or a document, each linked to where it is set. They are changed in the editor, in a draft.",
          },
          {
            term: "Ask approvers again after the change is edited",
            text: "Ticked, an edit clears the approvals already given, so every approval is for exactly what was published. Unticked, approvals stand.",
          },
          {
            term: "Every discussion must be resolved",
            text: "Ticked, a change cannot be published while a discussion on it is open.",
          },
        ],
        paragraphs: [
          "Only a binder's admins can change its settings. Every change to them is recorded.",
        ],
      },
    ],
    related: ["choosing-approvers", "people"],
  },
  {
    slug: "notifications",
    kind: "reference",
    title: "Notifications and emails",
    summary:
      "What puts a number on the bell, and which emails Bindersnap sends.",
    sections: [
      {
        heading: "What the bell shows",
        lead: "The bell in the top bar counts what is new on changes you are part of. Opening a change marks it read.",
        terms: [
          {
            term: "Asked for your review",
            text: "Somebody asked you to review their change.",
          },
          {
            term: "New activity on your change",
            text: "Something new happened on a change you proposed.",
          },
          {
            term: "New activity",
            text: "Something happened on another change you are part of.",
          },
          {
            term: "Published",
            text: "A change you are part of was published.",
          },
          {
            term: "Closed without publishing",
            text: "A change you are part of was closed.",
          },
        ],
      },
      {
        heading: "Emails",
        lead: "Every email is on until you turn it off, in Email on your profile, or from the link at the foot of any email.",
        terms: [
          {
            term: "Someone asks you to review a change",
            text: "Including when a change touches a folder you sign off on.",
          },
          {
            term: "A reviewer asks for changes to yours",
            text: "With what they said.",
          },
          {
            term: "Your change is ready to publish",
            text: "When it has every approval it needs.",
          },
          {
            term: "A change you were part of is published",
            text: "As its author, a reviewer, or someone asked to review.",
          },
        ],
        paragraphs: ["Nobody is emailed about something they did themselves."],
      },
    ],
    related: ["reviewing"],
  },
  {
    slug: "files",
    kind: "reference",
    title: "Files you can add",
    summary:
      "What Bindersnap takes, how big, what it can show and compare, and what converts.",
    sections: [
      {
        heading: "Adding files",
        terms: [
          {
            term: "One file",
            text: "Any kind of file, up to 25 MB.",
          },
          {
            term: "A folder or many files",
            text: "Word documents (.doc, .docx) and PDFs, up to 300 at once, each up to 25 MB. Anything else, and files your computer leaves behind, are left out and listed.",
          },
        ],
      },
      {
        heading: "Reading and comparing",
        terms: [
          {
            term: "Documents written in Bindersnap",
            text: "Shown as written, and compared word by word.",
          },
          {
            term: "Word documents (.docx) and PDFs",
            text: "Shown on the page, and compared word by word, with additions and deletions marked inside the document.",
          },
          {
            term: "Pictures",
            text: "Shown, and compared side by side.",
          },
          {
            term: "Older Word files (.doc), spreadsheets and slide decks",
            text: "Kept and versioned, but not shown. Each version downloads as it was.",
          },
        ],
      },
      {
        heading: "Making a file editable",
        terms: [
          {
            term: "Word documents (.docx)",
            text: "Headings, lists, tables, emphasis and pictures come across. Page layout, headers, footers, page numbers and text boxes do not.",
          },
          {
            term: "PDFs",
            text: "The words come across. Headings are guessed from type size; everything else becomes plain paragraphs. A scanned PDF with no text in it cannot be converted.",
          },
          {
            term: "Everything else",
            text: "Cannot be converted. Edit it in the program that made it and upload a new version.",
          },
        ],
      },
      {
        heading: "Pictures in a document",
        terms: [
          {
            term: "What goes in",
            text: "Photographs and images (not SVG drawings), scaled to at most 1600 pixels wide and 1.5 MB.",
          },
          {
            term: "Where they are kept",
            text: "Inside the document, so a picture is versioned and approved with the words around it.",
          },
        ],
      },
      {
        heading: "Downloading",
        terms: [
          {
            term: "Documents written in Bindersnap",
            text: "As a PDF or a Word document, exactly as written, with nothing added.",
          },
          {
            term: "Uploaded files",
            text: "Exactly as uploaded.",
          },
          {
            term: "Audit packet",
            text: "A zip file of every version, approval and discussion, with fingerprints to check them.",
          },
        ],
      },
    ],
    related: ["adding-documents", "word-and-pdf", "exporting"],
  },
  {
    slug: "words",
    kind: "reference",
    title: "Words Bindersnap uses",
    summary:
      "Binder, draft, change request, version and the rest, each in a sentence.",
    sections: [
      {
        heading: "Where things live",
        terms: [
          {
            term: "Organization",
            text: "Your practice, agency or center. It holds your binders and your people, and it is what is billed.",
          },
          {
            term: "Binder",
            text: "A set of documents run the same way: the same people read them, and the same people approve changes to them.",
          },
          {
            term: "Folder",
            text: "A way to sort a binder's documents. Folders can carry their own sign-off rules.",
          },
          {
            term: "Document",
            text: "One policy, procedure or form, with every version of it.",
          },
          {
            term: "Archive",
            text: "Where a binder keeps the documents taken off it, with all their history. Each can be restored.",
          },
        ],
      },
      {
        heading: "How a change happens",
        terms: [
          {
            term: "Draft",
            text: "Your own copy of a binder, where you write before anybody reviews it.",
          },
          {
            term: "Change request",
            text: "A proposed draft: what it changes, who has reviewed it, and the discussion about it.",
          },
          {
            term: "Discussion",
            text: "A comment on a change and its replies, resolved when the question is settled. Nothing in one is ever deleted.",
          },
          {
            term: "Publish",
            text: "Put an approved change on the record.",
          },
          {
            term: "Version",
            text: "A document as it was published, numbered v1, v2 and on. A version never changes.",
          },
          {
            term: "The record",
            text: "Every document's published versions, with who approved each one and when.",
          },
          {
            term: "Audit packet",
            text: "One file of a document's whole record, for a surveyor.",
          },
        ],
      },
      {
        heading: "Who decides",
        terms: [
          {
            term: "Approver",
            text: "Somebody on a binder's list of approvers, whose approval counts toward a change being published.",
          },
          {
            term: "Sign-off rule",
            text: "A rule on a binder, folder or document that one of the people it names must approve every change to it.",
          },
          {
            term: "Co-editor",
            text: "Somebody the author named to help write a change.",
          },
          {
            term: "Group",
            text: "A named set of people, such as your Board, given access or chosen as approvers as one.",
          },
          {
            term: "Everyone",
            text: "The group of everybody in your organization, kept up to date as people join and leave.",
          },
        ],
      },
    ],
    related: ["roles", "change-states", "approvals"],
  },
];
