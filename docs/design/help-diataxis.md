# Help, by Diátaxis

Epic #988. How the help guides (`apps/app/helpGuides.ts`, served by
`apps/help`) are sorted into the four kinds of documentation that
[Diátaxis](https://diataxis.fr) names, what was wrong with them, and the table
of contents the rewrite builds.

## The four kinds

| Kind            | Reader                           | Is                                            | Is not                               |
| --------------- | -------------------------------- | --------------------------------------------- | ------------------------------------ |
| **Tutorial**    | New, learning                    | A lesson: do one real thing, start to finish  | A list of options, or a reason       |
| **How-to**      | At work, knows the goal          | Numbered steps toward one goal                | A lesson, or a tour of every setting |
| **Reference**   | At work, needs a fact            | Terms and what each means, in the same layout | Steps, or opinions                   |
| **Explanation** | Not at work, wants to understand | The reasons, the trade-offs, what it protects | Steps or settings                    |

The help audience is the one in `AGENTS.md`: a compliance or operations lead
at a small provider, not technical. Help is also read by somebody deciding
whether to sign up, and by search engines and AI agents.

Each guide has a `kind`, and `/help`, the list beside every guide and
`/help/llms.txt` are grouped by it: **Tutorials**, **How-to guides**, **Reference**
and **Explanation**, the names Diátaxis and most documentation sites use. A
line under each heading says what it is for in plain words.

## The audit: today's ten guides, section by section

T = tutorial, H = how-to, R = reference, E = explanation.

| Guide (slug)       | Section                                            | Kind  | Note                                               |
| ------------------ | -------------------------------------------------- | ----- | -------------------------------------------------- |
| `getting-started`  | What you are setting up                            | E     | The binder idea, in a how-to                       |
|                    | The five steps                                     | H     | Step 4 is an explanation of approvals in miniature |
|                    | You can stop at any point                          | R     | About the Home page guide                          |
| `adding-documents` | A whole folder at once                             | H     |                                                    |
|                    | Writing a new policy here                          | H     | Says "policy": the app says "document"             |
|                    | Why it does not appear in the binder straight away | E     |                                                    |
| `writing`          | Edit works in a draft                              | E + H | Reasons and steps in the same paragraphs           |
|                    | When somebody is already changing it               | H     | Linked from `EditChoiceDialog`                     |
|                    | Saving                                             | E + R | Linked from the editor                             |
|                    | Renaming, moving and archiving                     | H     | Its own goal                                       |
|                    | Word documents and PDFs                            | H     | Its own goal                                       |
|                    | Proposing your changes                             | H     |                                                    |
|                    | Picking a draft up later, or throwing it away      | H     |                                                    |
| `approvals`        | The path every change takes                        | E     |                                                    |
|                    | How many approvals                                 | H + R | Settings paths inside an explanation               |
|                    | Who approves changes                               | H + E | Linked from settings                               |
|                    | Who signs off on a folder or a document            | H + E | Linked from `SignOffPanel`                         |
|                    | If the document changes after it was approved      | R     | A setting                                          |
| `reviewing`        | Where to start                                     | H     |                                                    |
|                    | Your three answers                                 | R     | Written as steps; they are choices                 |
|                    | If you cannot approve                              | E     | Linked from a change request                       |
|                    | Commenting on the words                            | H     |                                                    |
|                    | Discussions                                        | E + R |                                                    |
|                    | What the panel at the top means                    | R     |                                                    |
| `out-of-date`      | What out of date means                             | E     |                                                    |
|                    | Bring up to date                                   | H     |                                                    |
|                    | Resolve conflicts                                  | H     | Linked from a change request                       |
|                    | Who can do it                                      | R     |                                                    |
| `exporting`        | A document as PDF or Word                          | H     |                                                    |
|                    | The audit packet                                   | H + E |                                                    |
|                    | Always free                                        | E     | The heading breaks the copy rules ("free, always") |
| `finding`          | All five sections                                  | H     | Sound                                              |
| `people`           | The roles                                          | R     | Written as steps; they are not steps               |
|                    | Who costs a seat                                   | R     | Linked from organization People                    |
|                    | Adding a colleague                                 | H     |                                                    |
|                    | Groups                                             | E     |                                                    |
|                    | Open to everyone, or only some people              | H + E |                                                    |
| `notifications`    | What the bell shows                                | R     |                                                    |

### What is missing

- **No tutorial.** "Moving your policy manual in" is steps for a real job,
  not a lesson.
- **No reference** for the roles and what each can do, the states a draft and
  a change go through, a binder's settings, the files Bindersnap takes, or
  Bindersnap's own words (draft, change request, version, approver,
  co-editor).
- **Explanation is scattered.** Why drafts, why access is not approval, why a
  published version never changes: each is a sentence or two inside steps.

## The new table of contents

Every address that exists today is kept, as the page closest to its old
meaning, so nothing needs a redirect. New pages are marked _new_.

### Tutorials — #993

| Slug             | Title                             |
| ---------------- | --------------------------------- |
| `first-document` | Publish your first document _new_ |

### How-to guides — #991

| Slug                 | Title                                                      |
| -------------------- | ---------------------------------------------------------- |
| `getting-started`    | Move your policy manual in                                 |
| `adding-documents`   | Add documents: one file, or a whole folder                 |
| `writing`            | Write and edit in a draft                                  |
| `organizing`         | Rename, move or archive a document _new_                   |
| `word-and-pdf`       | Turn a Word file or PDF into a document you can edit _new_ |
| `reviewing`          | Review a change                                            |
| `out-of-date`        | Bring a change up to date                                  |
| `choosing-approvers` | Choose who approves _new_                                  |
| `people`             | Add people and give them access                            |
| `finding`            | Find a document, a version or a change                     |
| `exporting`          | Hand a surveyor the record                                 |

### Reference — #992

| Slug              | Title                                  |
| ----------------- | -------------------------------------- |
| `roles`           | Roles and what each can do _new_       |
| `change-states`   | What a draft and a change can be _new_ |
| `binder-settings` | Binder settings _new_                  |
| `notifications`   | Notifications                          |
| `files`           | Files you can add _new_                |
| `words`           | Words Bindersnap uses _new_            |

### Explanation — #990

| Slug                  | Title                                       |
| --------------------- | ------------------------------------------- |
| `approvals`           | How a change becomes the record             |
| `drafts`              | Why you work in a draft _new_               |
| `access-and-approval` | Access and approval are separate _new_      |
| `the-record`          | Why a published version never changes _new_ |

## Rules for writing a page

- **One kind per page.** A how-to guide links to the explanation instead of
  giving it; an explanation never says which button to press.
- **A how-to guide is a goal, as a title**: "Choose who approves", not
  "Approvers".
- **A reference page is terms and what each means** (`terms` in a section,
  rendered as a definition list), in the same layout on every page.
- **The tutorial explains nothing along the way.** Each step says what to do
  and what you will see.
- **Help says only what the app does.** Every step is checked against the app,
  and a screen that changes changes its guide in the same PR
  (`apps/app/AGENTS.md`).
- **The voice-and-copy rules apply**: "document" in the app, never "HIPAA
  compliant", never "free, always".
- **A heading the app links to keeps its words**, or moves with its link in
  the same PR (`helpLinks.test.ts`).
