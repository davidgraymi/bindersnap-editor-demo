import type { HelpGuide } from "../helpGuides";

/**
 * How-to guides: one goal per page, for somebody who knows what they want.
 *
 * The title is the goal ("Choose who approves"); the body is numbered steps
 * and what to do when something gets in the way. **No reasons**: a sentence
 * of why at most, then `related` leads to the explanation. A heading the app
 * links to keeps its words (`helpLinks.test.ts`).
 */
export const HOW_TO: HelpGuide[] = [
  {
    slug: "getting-started",
    kind: "how-to",
    title: "Move your policy manual in",
    summary:
      "From a shared drive of FINAL_v3 files to one record everyone trusts.",
    sections: [
      {
        heading: "Before you start",
        paragraphs: [
          "You need an organization to hold your binders. If you have none yet, Bindersnap asks you to make one the first time you try to write anything.",
          "Most teams start with one binder for the whole manual. Make a second only when a different set of people should read it or sign it off: a clinical binder and an HR binder, say.",
        ],
      },
      {
        heading: "Move it in",
        steps: [
          "Choose + in the top bar, then New binder. Call it what your team already calls it: “Policy manual” works.",
          "Leave Approvals required at 0 for now, so you can publish on your own while you move in, and choose Create binder.",
          "Open the binder and choose Edit. In the file panel, choose Upload files, then drop your manual's folder on the box. Its subfolders become the binder's folders.",
          "Choose Add documents, then Propose at the top of the editor, and open the change request.",
          "Choose Publish. Your manual is now the record.",
          "Choose who approves from now on, and raise the number of approvals.",
        ],
      },
      {
        heading: "You can stop at any point",
        paragraphs: [
          "The getting-started guide on your Home page reads where you actually are, so it picks up where you left off, on any computer, even if a colleague did a step for you.",
        ],
      },
    ],
    related: ["adding-documents", "choosing-approvers", "approvals"],
  },
  {
    slug: "adding-documents",
    kind: "how-to",
    title: "Add documents: one file, or a whole folder",
    summary:
      "Bring in what you already have, or write something new. Nothing is published until it is approved.",
    sections: [
      {
        heading: "A whole folder at once",
        steps: [
          "Open the binder and choose Edit.",
          "In the editor's file panel, choose Upload files. To put them in one folder, right-click the folder and choose Upload files here.",
          "Drop the folder onto the box, or choose Add a whole folder.",
          "Check the list. Take out anything you did not mean to send. Word documents and PDFs go in; anything else is left out, and the list says so.",
          "Choose Add documents. They go into your draft.",
          "Choose Propose when you are ready for them to be reviewed.",
        ],
        paragraphs: [
          "Everything goes in as one change, so your existing manual is approved once, not a hundred times.",
        ],
      },
      {
        heading: "One file",
        steps: [
          "Open the binder and choose Edit, then Upload files in the file panel.",
          "Choose Upload a file, and pick it. Any kind of file can be added, up to 25 MB.",
          "Check what it will be called and which folder it goes in, then choose Add document.",
        ],
        paragraphs: [
          "To write the document in Bindersnap instead of keeping the file as it is, tick Make it editable in Bindersnap before you add it.",
        ],
      },
      {
        heading: "Write a new document here",
        steps: [
          "Open the binder and choose Edit.",
          "In the file panel, choose New document. To start it in a folder, right-click the folder and choose New document here.",
          "Give it a name: choose the title at the top of the editor and type over it.",
          "Write. Your draft saves as you type.",
        ],
      },
      {
        heading: "If it does not appear in the binder",
        paragraphs: [
          "A binder shows only what has been published. Until then, your document is in your draft, and then in a change request. Choose Propose, and publish the change once it is approved.",
        ],
      },
    ],
    related: ["word-and-pdf", "writing"],
  },
  {
    slug: "writing",
    kind: "how-to",
    title: "Write and edit in a draft",
    summary:
      "Open your draft, change what you need, and propose it for review.",
    sections: [
      {
        heading: "Start editing",
        steps: [
          "Open the binder, folder or document you want to change, and choose Edit.",
          "The editor opens in your draft. Its name is at the top: choose it to switch to another of your drafts, or to start a new one.",
          "Change as many documents as you like. Open another from the file panel without leaving the editor.",
        ],
        paragraphs: [
          "Reading somebody else's change request, the button says Edit in your draft, and opens yours at the same document.",
        ],
      },
      {
        heading: "When somebody is already changing it",
        lead: "If the document is already in an open change request, Edit asks what you want to do first. Each change is listed with the one thing that is yours to do in it:",
        steps: [
          "Continue in it: the change is yours, or its author named you a co-editor. Your saves go straight into that change, and its reviewers see them.",
          "Comment on it: somebody else is writing it. Select the words on its Changes tab and comment, and the author decides whether to change them.",
          "Start a separate change: your own draft, reviewed on its own. If both change the same words, whichever is published second chooses between them first.",
        ],
      },
      {
        heading: "Saving",
        paragraphs: [
          "Until you propose a draft, it saves on its own as you type. The editor says Saving… while it does, and then when it last saved.",
          "After you propose it, choose Save yourself. The editor asks first, because reviewers are reading it and a new version can clear approvals already given.",
          "If your browser closes before a save, the editor offers your unsaved words back the next time you open that document on the same computer.",
          "If a co-editor saved the same document after you opened it, your save is refused and nothing is written. Copy what you wrote, reload to see their words, then add yours back.",
        ],
      },
      {
        heading: "Propose your changes",
        steps: [
          "Choose Propose at the top of the editor.",
          "Under What you are asking for, say what the change is in a line. Add why if it helps: reviewers read it now, and a surveyor may read it later.",
          "Choose who should review it, then Open the change request.",
        ],
        paragraphs: [
          "You can keep editing: every save after this goes into the same change request.",
        ],
      },
      {
        heading: "Name a co-editor",
        paragraphs: [
          "Only you and the co-editors you name can change what your change proposes. To share the writing, open the change request and add them under Co-editors. A co-editor cannot approve the change they help write.",
        ],
      },
      {
        heading: "Pick a draft up later, or throw it away",
        steps: [
          "Choose Drafts in the sidebar. Every draft you have is listed, in every binder, with the ones you have not proposed first.",
          "Open one to carry on.",
          "To throw away a draft you have not proposed, open it and choose Discard in the bar at the foot of the page.",
        ],
        paragraphs: [
          "A proposed draft is closed from its change request instead: choose Close without publishing.",
        ],
      },
    ],
    related: ["drafts", "organizing", "word-and-pdf"],
  },
  {
    slug: "organizing",
    kind: "how-to",
    title: "Rename, move or archive a document",
    summary:
      "Tidy the binder in your draft. Each change is reviewed with the rest.",
    sections: [
      {
        heading: "Rename a document or a folder",
        steps: [
          "Choose Edit, and find it in the file panel.",
          "Choose the pencil on its row, or select it and press F2.",
          "Type the new name and press Enter.",
        ],
        paragraphs: [
          "Renaming the document that is open also works from its title at the top of the editor. A renamed document keeps its history and its version numbers.",
        ],
      },
      {
        heading: "Move a document",
        steps: [
          "Choose Edit, and find the document in the file panel.",
          "Drag it onto the folder it belongs in, or right-click it and choose Move to….",
        ],
      },
      {
        heading: "Make a folder",
        steps: [
          "Choose Edit, then New folder at the top of the file panel. To make one inside another, right-click that folder and choose New folder here.",
          "Name it, and move documents into it.",
        ],
      },
      {
        heading: "Archive a document",
        steps: [
          "Choose Edit, and find the document in the file panel.",
          "Right-click it and choose Archive. Choose Undo straight away if you did not mean to.",
          "Propose the draft. The document leaves the binder when the change is published.",
        ],
        paragraphs: [
          "A document that was never published says Delete instead: it only exists in your draft. To archive a whole folder, right-click it and choose Archive folder.",
        ],
      },
      {
        heading: "Restore an archived document",
        steps: [
          "Open the binder's archive, at the foot of its list of documents. In the editor, it is at the foot of the file panel.",
          "Choose Restore as version, beside the document.",
          "The restore opens a change. Have it approved and publish it like any other.",
        ],
      },
    ],
    related: ["writing", "the-record"],
  },
  {
    slug: "word-and-pdf",
    kind: "how-to",
    title: "Turn a Word file or PDF into a document you can edit",
    summary:
      "Convert a file once, so its next version is written in Bindersnap.",
    sections: [
      {
        heading: "A file already in the binder",
        steps: [
          "Open the document and choose Edit. The file is shown in the editor, read only.",
          "Choose Edit in Bindersnap, in the note at the top right. In the file panel, right-click the file and choose Edit in Bindersnap.",
          "Read what the conversion will lose, then confirm.",
          "Read the converted document through, fix anything that came across wrong, then propose it.",
        ],
        paragraphs: [
          "It becomes the document's next version, in your draft. The original stays in the document's history, and reviewers compare the two.",
        ],
      },
      {
        heading: "A file you are adding",
        steps: [
          "Add it as usual, with Upload files or Upload new version.",
          "Tick Make it editable in Bindersnap before you add it. With several files, the box reads Make the Word files and PDFs editable in Bindersnap.",
        ],
        paragraphs: [
          "The box is unticked every time, because a file is often added to be kept exactly as it is.",
        ],
      },
      {
        heading: "Keep it as a file instead",
        steps: [
          "Edit the file in the program that made it.",
          "Open the document in Bindersnap and choose Edit, then Upload new version, and pick the new file.",
        ],
      },
      {
        heading: "What comes across",
        paragraphs: [
          "From a Word file (.docx): headings, lists, tables, emphasis and pictures. Page layout, headers, footers, page numbers and text boxes do not.",
          "From a PDF: the words. A PDF has no headings, lists or tables, only text on a page, so headings are guessed from type size and the rest is plain paragraphs.",
          "An older .doc file, a spreadsheet, a slide deck, or a PDF that is a scan with no text in it cannot be converted.",
        ],
      },
    ],
    related: ["adding-documents"],
  },
  {
    slug: "reviewing",
    kind: "how-to",
    title: "Review a change",
    summary: "Read what changed, ask about it, and give your answer.",
    sections: [
      {
        heading: "Find what is waiting on you",
        paragraphs: [
          "Home lists what is waiting on you under Your turn: changes you were asked to review, your own that were sent back or approved, and drafts you have not proposed. The bell in the top bar tells you when something new arrives. Change requests in the sidebar lists every change in flight, yours or not.",
        ],
      },
      {
        heading: "Review it",
        steps: [
          "Open the change, and read the Changes tab. Additions are marked in green and deletions are struck through, inside the document as it will read.",
          "Check the panel at the top. Needs sign-off lists each rule the change has to meet, who can sign off under it, and who already has.",
          "Ask about anything that is not clear: select the words and choose Comment.",
          "Give your answer: Approve if this should become the record, or Ask for changes and say what needs to change.",
        ],
        paragraphs: [
          "A change you asked changes on cannot be published until you approve it, or the author changes it and you are satisfied.",
        ],
      },
      {
        heading: "If you cannot approve",
        paragraphs: [
          "Only a binder's approvers see Approve and Ask for changes. If you see neither, you can still comment, and your comment is part of the record. The author of a change and its co-editors can never approve it. To become an approver, ask one of the binder's admins.",
        ],
      },
      {
        heading: "Comment on the words",
        steps: [
          "On the Changes tab, select the words you have a question about.",
          "Choose Comment, write your question, and post it.",
        ],
        paragraphs: [
          "Your comment is kept with those words: it is marked in the document, listed under it, and shown with the passage on the Overview. If the passage is rewritten later, the comment stays and says the words have changed since.",
        ],
      },
      {
        heading: "Settle a discussion",
        paragraphs: [
          "When a question is answered, choose Resolve on its discussion. Choose Reopen if it comes back. Some binders publish nothing while a discussion is open.",
        ],
      },
    ],
    related: ["approvals", "access-and-approval"],
  },
  {
    slug: "out-of-date",
    kind: "how-to",
    title: "Bring a change up to date",
    summary:
      "Something else was published while your change waited. Bring it up to date, and settle anything both changed.",
    sections: [
      {
        heading: "Bring up to date",
        lead: "A change request starts from the binder as it was that day. If another change is published first, a notice at the top of yours says it is out of date. Nothing is lost.",
        steps: [
          "Open the change request and choose Bring up to date.",
          "Bindersnap adds everything published since to your change. What your change proposes stays the same, so its approvals stay too.",
        ],
        paragraphs: [
          "If your change and a published one altered the same part of the same document, the notice offers Resolve conflicts instead.",
        ],
      },
      {
        heading: "Resolve conflicts",
        steps: [
          "Open Resolve conflicts. It lists only the places both sides changed. Everything else is already settled.",
          "For each place, choose this change's wording, the published wording, both, or neither.",
          "For a Word file or a PDF, choose one whole file or the other: they cannot be merged a paragraph at a time.",
          "Finish. The change is up to date, with your choices in it, and reviewers see them like any other edit.",
        ],
        paragraphs: [
          "Your choices change what the change proposes. If the binder asks approvers again after an edit, approvals already given are cleared. The notice tells you which before you start.",
        ],
      },
      {
        heading: "Who can do it",
        paragraphs: [
          "Anyone who can edit in the binder can bring a change up to date. Only its author and its co-editors can resolve its conflicts, because choosing wording changes what the change proposes.",
        ],
      },
    ],
    related: ["drafts"],
  },
  {
    slug: "choosing-approvers",
    kind: "how-to",
    title: "Choose who approves",
    summary:
      "Name a binder's approvers and how many must approve, and who signs off on a folder or a document.",
    sections: [
      {
        heading: "Approvers for every change",
        steps: [
          "Open the binder, choose Settings, then Change requests.",
          "In the Every change row, choose Edit beside Who approves.",
          "Choose groups, people, or both, then Save. Anyone without access to the binder is listed but cannot be chosen: give them access on the People & access tab first.",
          "Set Approvals required to how many of them must approve each change.",
        ],
        paragraphs: [
          "Choose approvers before you raise the number. A binder that needs an approval from nobody who can give one cannot publish anything.",
          "You can choose approvers when you make a binder, too, under Who approves changes.",
        ],
      },
      {
        heading: "Who signs off on a folder or a document",
        steps: [
          "Open the folder or document and choose Edit.",
          "In the panel on the right, Who signs off here, use Add a group or a person under Set here. To take one off, remove it from the list.",
          "Propose the draft. The rule is reviewed like any change, and takes effect from the next change after it is published.",
        ],
        paragraphs: [
          "The binder's Settings, under Change requests, lists every rule, each linked to where it is set.",
        ],
      },
      {
        heading: "Ask approvers again after an edit",
        steps: [
          "Open the binder, choose Settings, then Change requests.",
          "Under Before publishing, tick or untick Ask approvers again after the change is edited.",
        ],
        paragraphs: [
          "Under the same heading, Every discussion must be resolved holds a change until every discussion on it is resolved.",
        ],
      },
    ],
    related: ["approvals", "access-and-approval"],
  },
  {
    slug: "people",
    kind: "how-to",
    title: "Add people and give them access",
    summary:
      "Bring colleagues into your organization, and give each the access they need, binder by binder.",
    sections: [
      {
        heading: "Add a colleague",
        steps: [
          "Open your organization and choose People & access.",
          "If they have never used Bindersnap, enter their email under Invite by email and choose Send invitation. They get a link, make their account, and join.",
          "If they already have an account, add them by their username under Add someone.",
          "Open the binder they should work in, choose Settings, then People & access, and add them as an admin, an editor or a reviewer.",
        ],
        paragraphs: [
          "Joining the organization costs nothing on its own. A person takes a paid seat only once they are an owner, or an admin or editor of a binder.",
        ],
      },
      {
        heading: "Who costs a seat",
        paragraphs: [
          "Owners, and anyone who is an admin or an editor in at least one binder, are paid seats. Each person is counted once, however many binders they write in. Reviewers and readers are free, and there is no limit on them.",
        ],
      },
      {
        heading: "Use a group",
        steps: [
          "In your organization's People & access, under New group, name the group and choose Create group: your Quality Committee, your Board, your nursing leads. Add its members.",
          "Add the group to a binder, at the level its members need.",
          "When somebody joins or leaves, change the group. Every binder follows.",
        ],
      },
      {
        heading: "Open a binder to everyone, or close it",
        steps: [
          "Open the binder, choose Settings, then People & access.",
          "At the top, tick Open to everyone to let everyone in your organization read it and comment, or untick it to allow only the people and groups listed.",
        ],
        paragraphs: [
          "An HR investigations binder is usually closed. A safety manual is usually open.",
        ],
      },
    ],
    related: ["access-and-approval", "choosing-approvers"],
  },
  {
    slug: "finding",
    kind: "how-to",
    title: "Find a document, a version or a change",
    summary:
      "Search every binder you can open, and get back to any version that was ever approved.",
    sections: [
      {
        heading: "Search everything",
        steps: [
          "Choose Search at the top of any page, or press Ctrl+K (⌘K on a Mac).",
          "Type a few letters of a name, or a phrase you remember from inside a document.",
        ],
        paragraphs: [
          "Search reads the current version of every document in the binders you can open, and finds binders, pages and these guides too. A draft or a change request that has not been published is not in it yet.",
        ],
      },
      {
        heading: "Inside a binder",
        paragraphs: [
          "Filter this binder narrows the binder's list as you type. On a document's page, Go to file in the Files panel jumps to any document in the binder by name.",
        ],
      },
      {
        heading: "An older version",
        steps: [
          "Open the document.",
          "Under Versions, on the right, choose the version. Every version that was ever approved is listed, newest first.",
        ],
        paragraphs: [
          "You are reading exactly what was in force then, and can download it as it was.",
        ],
      },
      {
        heading: "What changed, and when",
        steps: [
          "Open the binder and choose History in its sidebar.",
          "Narrow it to one folder or a span of dates if you need to, and download the list.",
        ],
        paragraphs: [
          "Every change the binder has published is listed: what it did to which documents, who published it and who approved it.",
        ],
      },
      {
        heading: "A document that was archived",
        paragraphs: [
          "Open the archive, at the foot of the binder's list of documents. Any version of an archived document can be read from there.",
        ],
      },
    ],
    related: ["exporting", "the-record"],
  },
  {
    slug: "exporting",
    kind: "how-to",
    title: "Hand a surveyor the record",
    summary:
      "Download a document as PDF or Word, or the audit packet that proves who approved it.",
    sections: [
      {
        heading: "The audit packet",
        steps: [
          "Open the document.",
          "Choose Audit packet, under Versions.",
          "Send or hand over the file it downloads. A surveyor needs no account to read it.",
        ],
        paragraphs: [
          "It holds every version, every approval, every discussion, and the fingerprints that let anybody check nothing was changed afterwards.",
        ],
      },
      {
        heading: "A document as PDF or Word",
        steps: [
          "Open the document. To download an older version, choose it under Versions first.",
          "Choose PDF or Word.",
        ],
        paragraphs: [
          "A document written in Bindersnap downloads exactly as it was written: the same words, fonts and spacing, with nothing added. To show a header or a version number on the page, put it in the document. A file you uploaded downloads exactly as you uploaded it.",
        ],
      },
      {
        heading: "If your subscription has lapsed",
        paragraphs: [
          "Reading and exporting still work. Nothing above needs a paid subscription.",
        ],
      },
    ],
    related: ["the-record", "finding"],
  },
];
