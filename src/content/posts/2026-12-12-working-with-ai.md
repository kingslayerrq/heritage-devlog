---
title: "Working with AI: the shared rules, skills and tools behind Heritage"
date: 2026-12-12
discipline: production
authors: [author-1225896471812112426, author-1192433182113538100]
summary: "A living entry about how Heritage gets made rather than how it plays: the rulebook people and AI agents both follow, the checklists an agent runs before it touches Perforce, and the path from a submit to a playable build. We add to it as the toolset grows."
tags: [AI Tools, Workflow, Perforce]
draft: false
---

This entry is not about the game. It is about how the game gets made, and in particular how a small team shares one project with AI agents without the project falling over.

It is also a different kind of entry. The others are a record of a week. This one is a **living entry**: it stays at this address and we add to it whenever the toolset grows. The log below says what was added and when.

<hx-note>

**Living entry.** Last updated 2026-12-12. Nothing here is a product; it is a set of text files, checklists and one script, versioned alongside the game.

</hx-note>

## Update log

| Date | What was added | Covers the project up to |
| --- | --- | --- |
| 2026-12-12 | First version: the shared knowledge base, the Perforce skills, the editor connection, playable builds, and how these devlogs are written. | Changelist 11008 |

## One rulebook, two kinds of reader

Heritage is an Unreal Engine project in Perforce. Several people change it, and so do the AI agents those people work with. An agent that edits a file is a contributor like any other: it can break a build, overwrite a teammate's asset, or submit something half-finished.

Our answer is not a separate set of rules for the AI. It is one set of rules, written down, that both kinds of reader follow. The Perforce workflow page opens with exactly that:

> For everyone who changes the project, people and AI agents alike.

And the first paragraph of the project's instruction file says where knowledge has to live:

> Team knowledge belongs here or in `Docs/`, never only in a personal memory or chat.

Everything below follows from those two sentences.

```mermaid
flowchart LR
  subgraph know [Know]
    direction TB
    A[Project instructions] --> B[Convention pages] --> C[Data contract]
  end
  subgraph change [Change]
    direction TB
    D[Check out and lock] --> E[Edit in code or the editor]
  end
  subgraph submit [Submit]
    direction TB
    F[Seven checks] --> G[Rebuild tag] --> H[Submit and report]
  end
  subgraph deliver [Deliver]
    direction TB
    I[Package a build] --> J[Upload] --> K[Post to Discord]
  end
  know --> change --> submit --> deliver
```

## The knowledge base

Four text files hold what an agent, or a new teammate, needs before changing anything. They are versioned in Perforce next to the game, so they change in the same changelists as the things they describe.

| File | What it holds |
| --- | --- |
| Project instructions (`CLAUDE.md`) | The principles, the Perforce rules and the editor pitfalls. It is 33 lines long. |
| Content structure | Where each kind of asset goes, how it is named, how levels are built, and what belongs in C++ versus Blueprint. |
| Perforce workflow | The daily loop: get latest, check out, lock, changelists, what never goes into the depot, what to do when something goes wrong. |
| Data contract | What the gameplay logic and the interface share. [The last entry](https://kingslayerrq.github.io/heritage-devlog/posts/2026-12-12-acceleration-week/) covers what it let us build. |

The convention pages are written in English and Chinese side by side, line for line, because the team reads both.

Two of the principles do most of the work:

> **Build only what is decided.** Do not add folders, classes, options or settings for something that might be needed later. Work from the ticket.

> **Decisions live in C++.** State, rules and gameplay outcomes are C++. Blueprints are thin children that hold asset references, exposed tuning values and presentation.

The first one is stated twice: it leads the instruction file, and the content page repeats it as its section zero, before any folder is named.

The second is not a ban on Blueprints. The content page says so directly:

> This rule limits where decisions live, not which tool draws the result.

### Keeping it true

A knowledge base that is out of date is worse than none, because an agent believes it.

On December 10 a level design meeting changed what two of the levels are. The instruction file and the content page still described the old design. They were corrected the same day, in a changelist of their own. The same week, the rules for building grey-box levels were moved out of tickets and into the content page, so that they no longer lived only where an agent would not look.

## Skills: checklists an agent runs

A skill is a short instruction file an agent loads when the task matches. It is a checklist with the judgement written in: what to check, in what order, and when to stop and ask a person.

| Skill | When it runs | What it does |
| --- | --- | --- |
| `p4-edit-lock` | Before editing any existing file | Checks who else has the file open and that it is at the latest revision, checks it out, and locks binary assets |
| `p4-submit` | When someone asks to submit | Runs seven checks against one changelist, submits only if all pass, and reports |
| `p4-rebuild-check` | Before every submit | Works out whether teammates will need to recompile, and tags the changelist if so |
| `discord-build` | On a build request or a `[build]` tag | Packages a playable build, uploads it and posts it to Discord |
| `devlog-enrich` | When writing one of these entries | Reads the project's history, asks what to cover, and drafts the entry |

### Before an edit

Unreal assets are binary. Two people cannot both change one and merge afterwards, so the rule is one person at a time, enforced with locks. The first version of our rules said so and checkouts still skipped the checks. So the checks became a skill:

> If a **binary file** is opened or locked by another user, **STOP immediately** and report who holds it. Do not proceed.

The pattern repeats through every skill. Where the right answer is a person's to give, the agent stops.

### Before a submit

`p4-submit` runs these, in order, and starts again from the top after any fix:

1. **Scope and description.** One ticket per changelist, and every open file belongs to it.
2. **Nothing that should not be versioned.** No build output, no local settings, no secrets, no placeholder files.
3. **Up to date and resolved.** Sync first, then resolve.
4. **It builds.** Required whenever source or project files were touched, by the change or by the sync.
5. **Content follows the conventions.** Folder, name, no redirectors left behind.
6. **Blueprints.** Each changed Blueprint compiles, and its graph is read as text.
7. **Reflected C++ names.** A renamed class or property that a Blueprint uses needs a redirect.

Check 3 has the clearest line about what an agent may not decide:

> **Binary files** (`.uasset`, `.umap`): these cannot be merged. Stop and ask the person which version to keep. Never accept either side on your own.

Check 6 is where the "decisions live in C++" principle gets teeth. The agent reads the Blueprint graph as text and fails the submit if the graph decides a gameplay outcome. A principle in a document is advice. The same principle in a submit check is a gate.

### Tags a changelist can carry

A changelist description starts with its ticket, and can carry two tags after it:

```text
[HERITAGE-123] [rebuild] [build] Add the clock puzzle.
```

| Tag | Meaning | What happens |
| --- | --- | --- |
| `[rebuild]` | Teammates must recompile after syncing this | The Discord report of the submit carries a warning |
| `[build]` | A playable build should follow this submit | The build is packaged, uploaded and posted |

The `[rebuild]` tag exists because of something easy to forget: a change that compiles on the submitter's machine does not arrive compiled on anyone else's. The skill decides from the files in the changelist, not from whether the local build passed. The warning goes into the normal submit report and never pings the whole channel.

## The editor answers questions

When the Unreal Editor is open, it serves a set of tools to the agent on the same machine. Through them the agent can read a Blueprint as text, edit assets and levels, and check source-control state. That is what makes check 6 above possible.

Nothing has to be set up per person. The project's configuration starts the server with the editor, and one small versioned file points the agent at it:

```json
{
  "mcpServers": {
    "unreal-mcp": {
      "type": "http",
      "url": "http://127.0.0.1:8000/mcp"
    }
  }
}
```

That file holds a local address and nothing else, on purpose. The submit skill spells out the rule: a connection that needs a token goes in a person's own settings, never in a versioned file.

### Rules that used to be mistakes

The editor section of the instruction file is short and specific, and several of its lines are things that went wrong once.

- **A redirector clean-up deleted a level.** Fixing up redirectors in bulk, with the option to delete them, removed the level a map redirector pointed to. The rule now: fix up map redirectors one at a time and check the target afterwards.
- **A key mapping came out scrambled.** One edit both added and removed entries in an array of input mappings. It was half-applied, and one key ended up with another's modifiers. The rule now: remove in one call, add in the next, and read the array back after each.
- **Bulk operations touch more than intended.** After any of them, the list of open files is compared with the list of files that were meant to change, and anything else is reverted.

We keep these as written, with the cause attached. A rule that says why is one an agent can apply to the next case, not only the last one.

## From a submit to a playable build

A `[build]` tag, or a plain request for a build, runs one script: it packages a Windows build of the submitted changelist, zips it, uploads it to a shared folder, and posts the result in Discord. Builds are Windows-only for now. A Mac build is not decided.

Two lines in the skill draw the boundaries:

> The build contains submitted work only.

> A build request alone never authorizes a submit.

Before any build the skill checks the machine: the tools it needs, the engine install, the upload destination. If something is missing it says what, and fixes what it can with the person's agreement. That check is the part we got wrong first.

The original check listed the upload folder and called it good. Listing proves read access. A teammate's machine passed the check, packaged for tens of minutes, and then failed at the upload because the account could not write. The check now writes a small file and removes it before any packaging starts. The fix is one sentence in the skill:

> Listing the folder proves read access only, so verify with a write and remove the file afterwards.

The same skill handles the one real secret in this toolset, the address the script posts to in Discord:

> The webhook URL is a secret: anyone who has it can post to the channel. Do not ask for it in chat, echo it, or write it to any file in the workspace.

The person types it into their own terminal. The agent only ever checks that it exists.

## How these entries are written

The devlog itself runs on the same idea. An author pushes a Markdown file on a branch. Checks run. A valid entry is merged and deployed without anyone pressing a button, and Discord gets a card for it. When an entry is edited later, as this one will be, the card updates and the change is added to its thread.

As of the last entry, the writing has a skill of its own. Given a team member's short post, or nothing at all, it:

1. checks that the machine can reach the project's history, and says how to fix what is missing;
2. reads the earlier entries and a memory of their style;
3. lists what was submitted since the last entry and asks the author what period and which themes to cover;
4. reads the code and documents as they were at that point, without touching the workspace;
5. drafts the entry, and reports which changelist each claim came from.

One rule in it matters more than the rest: every sentence it adds must trace to a changelist, a file, or something the author said. What the history cannot show, such as what a playtest found, it asks about or leaves out.

This entry was written that way.

## What we would tell another team

- **Write one rulebook.** If a rule is good for an agent it is good for a person, and the reverse.
- **Version the rules with the work.** They change in the same place and at the same time.
- **Turn a repeated mistake into a check, and keep the reason.** A document is advice. A check is a gate.
- **Test the expensive step's last requirement first.** The upload comes at the end of a long build; the write test comes at the start.
- **Decide where the agent stops.** Binary conflicts, other people's locks and anything secret are a person's call, and the skills say so in as many words.

## What comes next

- [ ] Write down more of what the team knows about the project, for both kinds of reader.
- [ ] Add workflows beyond submitting and building.
- [ ] Decide whether builds are made on Mac as well.

Each of these will arrive here as a new row in the update log and a new section below it.
