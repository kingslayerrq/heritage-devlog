---
name: devlog-enrich
description: Write or enrich a Heritage devlog entry from Perforce history, the game's code and assets, earlier entries, and whatever the author supplies (a Discord post, screenshots, a build, notes, or nothing). Use when asked to write, draft, enrich or expand a devlog.
---

# Enrich a devlog

An entry has a **spine** and **evidence**. The spine is what the author supplied; with nothing supplied, it is the scope they confirm in step 4. Evidence is what Perforce, the code, the assets and earlier entries show. Every sentence added to the spine traces to evidence or to an answer the author gave.

[README.md](../../../README.md) owns the authoring rules: fields, filenames, media limits, `hx-*` blocks, the publish flow. This skill owns finding and shaping the content.

## 1. Preflight

Run `node .claude/skills/devlog-enrich/scripts/preflight.mjs`.

- **FAIL**: show the failed lines with their fixes, point to [setup](references/setup.md), and wait for a passing rerun. The user runs installs and `p4 login` themselves.
- **WARN**: continue, and tell the user which enrichment is lost.
- **`project stream` fails as ambiguous**: ask the user which stream holds the game, then save `{"stream": "..."}` in `.claude/devlog-enrich.local.json` (ignored by Git).

Done when the exit code is 0 and you have noted the `Workspace state` line; step 8 compares against it.

## 2. Read the house style

Read [style memory](references/style-memory.md), then every entry in `src/content/posts/` newer than the last ledger row, adding a row for each.

Done when the ledger has a row for every published entry.

## 3. Discover

No input is required; supplied material only narrows the search.

1. Take the previous entry's end changelist (its `<hx-build changelist>`, else its ledger row, else its date). For a living entry, take the last row of its update log.
2. List what was submitted since: `p4 changes -s submitted -l <stream>/...@<start>,@now`, written to a scratchpad file and read from there.
3. Note candidate end points: changelists tagged `[build]`, and the `_CL<N>` in a supplied build's filename.
4. Group the changelists into candidate themes by ticket key and area (gameplay code, levels, UI, art, audio, setup, tooling).

Done when every changelist in the candidate range sits in a theme or is marked setup/tooling.

## 4. Scope interview

Ask in one `AskUserQuestion` round, your best guess first in each question:

- **Start and end** of the period, as dates or changelists. Always confirmed by the user, even when the guess looks obvious.
- **Themes** to feature. Defaults: leave out basic project setup; offer tooling and pipeline work as its own tools devlog and record it under *Deferred topics* in the ledger.
- **Spoilers**: how much of a puzzle's answer to reveal. Default: the mechanic, not the answers.
- **Playtests and what's next**: Perforce cannot know these. Default: stay with what the author wrote; they may add notes later, and some entries have none.
- **Credits**, and whether supplied text is kept as written or is only a prompt.

Done when the user has confirmed start, end and featured themes.

## 5. Gather evidence

Perforce is **read-only** here: `info`, `set`, `login -s`, `clients`, `client -o`, `streams`, `changes`, `describe`, `files`, `sizes`, `filelog`, `print`, `diff2`, `opened`, `have`, and in Tier C `sync`. Use the lowest tier that answers the question.

- **Tier A, descriptions.** `p4 describe -s <CL>` for each featured changelist: what changed, who, which files.
- **Tier B, file content at the end changelist.** `p4 print -q -o <scratchpad>/<name> <depot path>@<end>` for code, docs and config; `p4 diff2` across the range for what moved. The workspace is untouched. Read design docs in the depot first: they state intent the code only implies. `.uasset` files are opaque outside the editor; FBX, GLB and image sources can be rendered when Blender is available.
- **Tier C, the editor at the end changelist.** For visuals only the editor can show. If the workspace's have-changelist differs from the end changelist only by setup/tooling changelists, it already matches: capture without syncing. Otherwise, with zero opened files, `p4 sync <stream>/...@<end>`, capture, then `p4 sync` back to the noted have-changelist. With opened files, ask the user first.
- **Tier D, the packaged build.** Downloading, unzipping or running a build needs the user's approval each time. Ask, and wait.

Keep **evidence notes** in the scratchpad: one line per claim with its changelist or file. They are reported to the user and stay out of the entry.

Done when each featured theme has its changelists, one concrete detail read from file content, and either a visual or a noted visual gap.

## 6. Write

Copy `templates/devlog-entry.md` to `src/content/posts/YYYY-MM-DD-short-topic.md` and write to the house style.

- **Spine first.** The author's own words open the entry or frame it; enrichment extends them.
- **Shape.** What changed, how it works (walkthrough, Mermaid diagram, a short code excerpt), per-feature detail, what testing showed, what comes next, then `<hx-build version changelist date>` whose `changelist` is the confirmed end. The next run starts from that number.
- **Continuity.** Pick up the previous entry's open threads from the ledger, and say so when the design has moved on from what an earlier entry described.
- **Disclosure.** Code, Blueprints, assets and diagrams may be shown. Server addresses, credentials, webhook and tool internals, depot paths and teammates' email addresses stay out; so do puzzle answers beyond the confirmed spoiler level.
- **Credits.** `authors`: the spine's author first, then whoever ran the enrichment. Name other contributors in prose only with the author's agreement.
- **Pending author knowledge.** Where the entry waits on notes (playtest findings), write only what is known and list the gap in the report.

Done when every paragraph is spine or matches a line in the evidence notes.

### Living entries

A **living entry** covers a topic that keeps growing, such as the AI tools entry. An update edits that entry in place, at the same filename and URL, where a period entry would start a new file.

- **Range.** Start after the changelist in the last row of its update log.
- **Edit.** Add a row to the update log (date, what was added, changelist covered), change its "Last updated" date, then add or revise sections. Earlier rows stay as written.
- **Ledger.** Update the entry's existing row.
- **Publish.** Pushing the edit updates the entry's Discord card and adds a revision to its thread.

Done when the update log's last row matches what the entry now says.

## 7. Verify

Run `npm run sync:authors`, `npm run validate` and `npm run build`; preview with `draft: false` and look at the rendered page itself, scrolled to each block: cover, each gallery, diagram, code block and build block. A block can be present and still unreadable.

Done when validation reports no errors and you have seen every block render.

## 8. Restore and report

1. `node .claude/skills/devlog-enrich/scripts/preflight.mjs --state` matches the state noted in step 1.
2. Append the entry's row to the ledger, with its open threads and deferred topics.
3. Report: what was added and from which changelists, questions still open for the author, visual gaps.
4. Ask before pushing. A `devlog/<topic>` branch holding only the entry and its media publishes itself once pushed. The ledger lives outside the paths contributors may change, so its update goes to the repository owner on a `site/` branch.

Done when the workspace state matches and the user has the report.
