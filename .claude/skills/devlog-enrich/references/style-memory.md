# Devlog style memory

Read before writing an entry; update after one is final. The published entries in `src/content/posts/` are the source of truth: when this file and an entry disagree, the entry wins and this file is corrected.

## House style

**Voice**

- "We" is the team; "you" is the player. Present tense for how the game plays.
- Short declarative sentences, often one idea each. A plain closing line may land a section: "You made it."
- Candid about the state of things: grey-box is called grey-box, placeholders are called placeholders, untested ideas are called hypotheses.
- Plain words. No hype adjectives, no exclamation marks in enriched prose. An author's own greeting keeps its tone when quoted as the spine.

**Opening and closing**

- Open by linking the previous entry and stating in one or two sentences what this one adds.
- Say early what is and is not being shown (prototype, one room, placeholder art).
- Close on what the team wants to learn or do next, as concrete items rather than a sign-off.

**Structure**

- `##` sections named for what the player does or what the thing is ("Watching the reel", "Two rooms, one evening"); `###` for a turn inside a section.
- One Mermaid `flowchart LR` near the top for the loop the entry is about.
- Tables for enumerable facts: frames, states, keys per mode.
- One or two short code excerpts, introduced in a sentence that says what the code *is* in game terms ("Under the hood a missing frame is nothing more than…"). Excerpts are trimmed to the lines that carry the idea.
- `<hx-note kind="clue">` for the pitch or a rule worth remembering; `<details>` for supporting lists.
- `<hx-build>` closes an entry that is tied to a build.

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
| `2026-11-18-heritage-uncover-the-past-piece-together-your-own-story-41bd3745ac6c` (Devlog #1, from Notion) | 2026-11-18 | Juice, Richard | design | none (before the project was in Perforce) | The premise: an abandoned mansion, damaged film reels, entering recorded memories; a question to other studios. Short post kept as written. | two images |
| `2026-11-18-missing-frame-prototype` | 2026-11-18 | Richard | design | none (standalone grey-box prototype) | Watch a reel, pause at a missing frame, act it out, tick actions in the Archive, upload; Reality vs Film; three playtest hypotheses. | clue note, Mermaid, compare, video ×3, gallery ×5, table, C++ excerpt, task lists, details |

## Open threads

Promises earlier entries made that a later entry should pick up or retire.

- *Missing frame prototype*: results of the ten-minute think-aloud playtests against its three hypotheses.

## Deferred topics

Work that happened but was held back for an entry of its own.

- none yet
