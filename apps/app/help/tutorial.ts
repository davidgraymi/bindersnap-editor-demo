import type { HelpGuide } from "../helpGuides";

/**
 * Tutorials: a lesson, worked through once, start to finish.
 *
 * Somebody new does one real thing and sees it work. Every step says what to
 * do and what they will see, so they know they are on track. **It explains
 * nothing on the way**: the reasons wait in `related`, read afterwards. It
 * must work for anyone who has just signed up, alone, with nothing set up,
 * so it makes its own practice binder and needs nobody else to approve.
 */
export const TUTORIAL: HelpGuide[] = [
  {
    slug: "first-document",
    kind: "tutorial",
    title: "Publish your first document",
    summary:
      "In about ten minutes, on your own: write a document, publish it, change it, and download its record.",
    sections: [
      {
        heading: "What you will do",
        paragraphs: [
          "You will make a practice binder, write a short document, publish it, change one sentence and publish it again, and then download the record a surveyor would ask for. You need a Bindersnap account and nobody else.",
        ],
      },
      {
        heading: "1. Make a practice binder",
        steps: [
          "Choose + in the top bar, then New binder.",
          "Under Binder name, type Practice.",
          "Under Who can see it, choose Only people you add.",
          "Leave Approvals required at 0, and choose Create binder.",
        ],
        paragraphs: [
          "You are on the Practice binder's page. It has no documents yet.",
        ],
      },
      {
        heading: "2. Write a document",
        steps: [
          "Choose Edit. The editor opens, with the binder's empty top folder on the desk.",
          "Choose New document here. A blank page opens, called Untitled.",
          "Choose the title Untitled at the top of the editor, type Hand hygiene, and press Enter.",
          "On the page, type: Staff wash their hands before and after every patient contact.",
        ],
        paragraphs: [
          "Watch the top of the editor: it says Saving…, then when it saved. Nobody else can see this yet.",
        ],
      },
      {
        heading: "3. Propose it",
        steps: [
          "Choose Propose at the top of the editor.",
          "Under What you are asking for, type Add the hand hygiene policy.",
          "Choose Open the change request.",
        ],
        paragraphs: [
          "You are on your first change request. Publish is ready to choose, because this binder needs no approvals.",
        ],
      },
      {
        heading: "4. Publish it",
        steps: ["Choose Publish."],
        paragraphs: [
          "The change says Published. Open the binder, then Hand hygiene. Under Versions, on the right, v1 is marked Current. That version is now the record, with who published it and when.",
        ],
      },
      {
        heading: "5. Change one sentence",
        steps: [
          "On Hand hygiene's page, choose Edit.",
          "Change the sentence to: Staff wash their hands for 20 seconds before and after every patient contact.",
          "Choose Propose. Under What you are asking for, type Set a 20-second minimum, and choose Open the change request.",
          "Open the Changes tab. “for 20 seconds” is marked in green, inside the sentence as it will read.",
          "Choose Publish.",
        ],
      },
      {
        heading: "6. Find the version before",
        steps: [
          "Open Hand hygiene again. Versions lists v2, marked Current, and v1 under it.",
          "Choose v1. You are reading exactly what was published the first time.",
          "Choose History in the binder's sidebar. Both changes are listed, with who published each.",
        ],
      },
      {
        heading: "7. Download the record",
        steps: [
          "Open Hand hygiene, and choose Audit packet under Versions.",
          "Open the zip file it downloads.",
        ],
        paragraphs: [
          "It holds both versions, when each was published, and fingerprints that show nothing was changed since. This is the file you would hand a surveyor who asks which version you approved.",
        ],
      },
      {
        heading: "What you have done",
        paragraphs: [
          "You wrote a document in a draft, proposed it, published it as version 1, changed it, saw exactly what changed, published version 2, and downloaded the record of both. Every document in Bindersnap goes the same way. With your real manual, other people approve before anything is published.",
          "When you are done practising, an owner of your organization can delete the Practice binder from its Settings, under General.",
        ],
      },
    ],
    related: ["approvals", "getting-started", "choosing-approvers"],
  },
];
