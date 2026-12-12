# Setting up a machine for devlog-enrich

The preflight tells you which of these you still need:

```sh
node .claude/skills/devlog-enrich/scripts/preflight.mjs
```

It only reads. Run it again after each fix until it ends with `Ready.`

## Required

| What | Windows | macOS | Check |
| --- | --- | --- | --- |
| Node.js 22 or later | `winget install OpenJS.NodeJS.LTS` | `brew install node` | `node -v` |
| Git | `winget install Git.Git` | `brew install git` | `git --version` |
| Site dependencies and the pre-push check | `npm ci` | `npm ci` | `node_modules/` exists |
| Perforce command line (`p4`) | `winget install Perforce.P4V`, keeping **Command-Line Client (P4)** ticked | `brew install --cask p4` | `p4 -V` |

Open a new terminal after installing so `PATH` is refreshed. On Linux, install Node and Git from your package manager and `helix-cli` from <https://package.perforce.com>.

## Connecting to Perforce

The server address and your user name come from team onboarding. This repository is public, so they are not written here.

1. Point `p4` at the server:
   - Windows and macOS: `p4 set P4PORT=<server address>` and `p4 set P4USER=<your user>`
   - Linux: export `P4PORT` and `P4USER` in your shell profile
2. Trust the server once: `p4 trust`. Compare the fingerprint with the one in team onboarding before answering yes.
3. Log in: `p4 login`. Type the password yourself; the skill never asks for it or stores it. Tickets expire, so repeat this when the preflight reports `perforce login`.
4. Check: `p4 info` prints your user name and the server.

Reading history and file contents (Tiers A and B) needs only the steps above.

## A workspace on this machine (Tier C only)

Editor captures need the project on disk. In P4V: **Connection → New Workspace**, choose the game's stream, pick a folder on this machine, and sync. The preflight then reports `workspace on this machine`.

If you have several workspaces of the stream here, or the preflight cannot tell which stream is the game, save your choice in `.claude/devlog-enrich.local.json` (ignored by Git):

```json
{ "stream": "//depot/Stream", "client": "your_workspace_name" }
```

## Author registration

Run `/devlog-access status` in the team's Discord server for your author ID, then `npm run sync:authors` so local previews show names and avatars. See [README.md](../../../../README.md#one-time-author-setup).

## Optional

Each of these widens what the skill can do; without one it skips that enrichment and says so.

| What | Used for | Windows | macOS |
| --- | --- | --- | --- |
| ffmpeg | Converting clips and screenshots under the 25 MiB limit | `winget install Gyan.FFmpeg` | `brew install ffmpeg` |
| Blender, with its MCP add-on connected | Rendering FBX or GLB source art | `winget install BlenderFoundation.Blender` | `brew install --cask blender` |
| Atlassian connector in Claude | Ticket titles behind the `[HERITAGE-N]` keys in changelists | connect it in Claude's connector settings | same |
