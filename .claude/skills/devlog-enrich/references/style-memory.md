# Devlog style memory

Read before writing an entry; update after one is final. The published entries in `src/content/posts/` are the source of truth: when this file and an entry disagree, the entry wins and this file is corrected.

## House style

**Voice**

- "We" is the team; "you" is the player. Present tense for how the game plays.
- Short declarative sentences, often one idea each. A plain closing line may land a section: "You made it."
- Candid about the state of things: grey-box is called grey-box, placeholders are called placeholders, untested ideas are called hypotheses.
- Plain words. No hype adjectives, no exclamation marks in enriched prose. An author's own greeting keeps its tone when quoted as the spine.

**Opening and closing**

- Open by linking the previous entry and stating in one or two sentences what this one adds. When the entry grows from a team member's post, their post opens the entry as written, the first gallery follows it, and "That is the short version" hands over to the enrichment.
- Say early what is and is not being shown (prototype, one room, placeholder art).
- Close on what the team wants to learn or do next, as concrete items rather than a sign-off.

**Structure**

- `##` sections named for what the player does or what the thing is ("Watching the reel", "Two rooms, one evening"); `###` for a turn inside a section.
- One Mermaid `flowchart LR` near the top for the loop the entry is about. A straight chain of more than six nodes renders too flat to read: group the steps into three or four `subgraph` blocks with `direction TB` and link the groups.
- Tables for enumerable facts: frames, states, keys per mode.
- One or two short code excerpts, introduced in a sentence that says what the code *is* in game terms ("Under the hood a missing frame is nothing more than…"). Excerpts are trimmed to the lines that carry the idea.
- `<hx-note kind="clue">` for the pitch or a rule worth remembering; `<details>` for supporting lists.
- `<hx-build>` closes an entry that is tied to a build.

**Living entries**

- Say in the first two paragraphs that the entry is living and what that means; follow with an `<hx-note>` giving the last-updated date, then an `## Update log` table: date, what was added, changelist covered.
- An entry about how the team works has no player. Write "we" and "an agent"; avoid "you".
- Quote the team's own rule text as blockquotes and tell the mistake behind a rule with its cause. Leave out addresses, folder links, variable names and anything a secret sits next to.
- Close with a short list of what will arrive as later rows.

**Media**

- `<hx-gallery>` groups two to four images that tell one beat; its caption is a single sentence that reads on its own.
- `<hx-compare>` for the same view in two states. `<hx-video>` with a poster and a caption saying what happens in the clip.
- Alt text describes what is visible, including on-screen text, in one sentence.
- Keys are `<kbd>E</kbd>`; code names and states are `` `Backticked` ``.
- Media files are WebP or JPEG, lowercase hyphenated names that say what they show.

**Front matter**

- Title: sentence case; a short name, a colon, then what it is ("The missing frame: a prototype you play by acting out the past").
- Summary: two sentences, what the entry shows and why it matters.
- Tags: two to four, Title Case, reusing existing tags before adding new ones.
- `coverAlt` follows the alt-text rule.

**Recurring terms**

| Term | Meaning |
| --- | --- |
| Reality / Film | The room today / the same room as recorded |
| reel, film, frame | A film belongs to a room; it is made of frames |
| gap | The damaged area of a frame that a photo is pasted onto (`Slot` in code) |
| photo, Archive | What the camera takes; the photos taken in one room |
| copy | The object that appears in the room when a photo is pasted on a gap |
| toolbox | Where the film is repaired: film strip, photos, tweezers |
| knowledge-lock | A puzzle opened by understanding, with no key item |
| the historian | The player character |

## Ledger

One row per published entry, oldest first. *Range* is the Perforce changelist range the entry covers.

| Entry | Date | Authors | Discipline | Range | Told | Blocks used |
| --- | --- | --- | --- | --- | --- | --- |
| `2026-11-18-heritage-uncover-the-past-piece-together-your-own-story-41bd3745ac6c` (Devlog #1, from Notion) | 2026-11-18 | Juice, Kingslayerrq | design | none (before the project was in Perforce) | The premise: an abandoned mansion, damaged film reels, entering recorded memories; a question to other studios. Short post kept as written. | two images |
| `2026-11-18-missing-frame-prototype` | 2026-11-18 | Kingslayerrq | design | none (standalone grey-box prototype) | Watch a reel, pause at a missing frame, act it out, tick actions in the Archive, upload; Reality vs Film; three playtest hypotheses. | clue note, Mermaid, compare, video ×3, gallery ×5, table, C++ excerpt, task lists, details |
| `2026-12-12-acceleration-week` (Devlog #2, from Juice's Discord post) | 2026-12-12 | Juice, Kingslayerrq | design | 10822 → 10992 (build 10992, 2026-12-11) | The move into the real project; the photograph → Archive → toolbox → paste → copy loop; four player modes; outline, state and angle as the knowledge-lock; Levels 1–3 without their answers; step-by-step prompts; logic and UI built against one contract. Film playback said to be planned, not in the build. | spine post, gallery ×1, clue note, Mermaid (grouped), table ×2, C++ excerpt ×2, quote, task list, build block |
| `2026-12-12-working-with-ai` (living entry) | 2026-12-12, last updated 2026-12-12 | Kingslayerrq | production | tooling changelists 10850 → 11008, plus this repository's devlog tooling | One rulebook for people and AI; the four knowledge-base files; the five skills and the seven submit checks; `[rebuild]` and `[build]` tags; the editor's tools and three mistakes that became rules; submit to playable build and the write-test lesson; how entries are written. | living note, update log table, Mermaid (grouped), table ×4, blockquote ×11, text and JSON excerpts, task list |

## Open threads

Promises earlier entries made that a later entry should pick up or retire.

- *Missing frame prototype*: results of the ten-minute think-aloud playtests against its three hypotheses. Not picked up in Devlog #2, whose build has no film playback.
- *Acceleration Week*: playtest findings (the author will add notes after talking to whoever ran the sessions); the settled angle tolerance; the return of story film playback; the historian's real lines; grey boxes replaced by the manor.
- *Acceleration Week* shipped with only the two supplied screenshots. Captures of the toolbox, the viewfinder and a copy appearing would strengthen a follow-up.
- *Working with AI* (living): more project knowledge written down, workflows beyond submitting and building, the Mac build decision. Each arrives as a new update-log row. No images yet; a Discord build post or submit report would be the first to add. Teammates who wrote parts of the tooling are not named.

## Deferred topics

Work that happened but was held back for an entry of its own.

- Project layout and template clean-up (changelists 10842–10850) were left out of both December entries as basic setup.
