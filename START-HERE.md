# Building Divide & Conquer: Indo-Pacific with Claude Code

This folder is the starting kit. Claude Code reads `CLAUDE.md` automatically. That file holds the rules, the decisions you've
made, where things live in the old game, and how to test. The design itself is `docs/divide-and-conquer-outline.md`.

## 1. Add the five files from your Project

These live in your claude.ai Project "vibe coded games", in its `claude/` folder. Download them into this folder as shown.

| File | Put it in |
| --- | --- |
| `forces-units.js` | `src/pack/` |
| `forces-flying-carriers.js` | `src/pack/` |
| `forces-new-units.js` | `src/pack/` |
| `forces-grey-team.js` | `src/pack/` |
| `falcon-sweep-island-drawings.js` | `src/drawings/` |

`forces-balance.js` is already in `src/pack/`, and the original game is already in `reference/`.

## Using Claude Code in the browser (claude.ai/code)

This repository is already on GitHub, so skip section 2 below.

1. Add the five files above on github.com: open `src/pack`, choose Add file → Upload files, drop in the four `forces-*.js` files and commit. Do the same in `src/drawings` for the island drawings.
2. At claude.ai/code, start a session on this repository and choose Sonnet.
3. In the first session, start with: "Run npm install and npx playwright install chromium", then paste the Phase 0 prompt below.
4. Claude Code works on a branch and commits there. To playtest, open the branch on github.com and download `divide-and-conquer.html`, or turn on GitHub Pages.

## 2. Set up, once (on your own computer)

1. Install Node.js 20 or later, Git and Claude Code.
2. In a terminal, in this folder:
   ```
   git init
   git add -A
   git commit -m "Starting kit"
   npm install
   npx playwright install chromium
   ```

## 3. Work with Claude Code

1. Run `claude` in this folder.
2. Choose Sonnet: `/model sonnet`.
3. Paste the prompt for the phase you're on (below).
4. Each phase starts with a written plan in `docs/plans/`. Read it and say OK, or ask for changes, before Claude Code edits the game.
5. Do one phase per session; the big ones (0, 3 and 5) will take several. Type `/clear` before starting a new session. `CLAUDE.md` and `docs/progress.md` carry the context from one session to the next.
6. Claude Code commits after every step and tags each passed gate. If a step goes wrong, ask it to go back to the last commit.

### Prompts

**Phase 0, first session**
> Read CLAUDE.md, docs/divide-and-conquer-outline.md and docs/falcon-sweep-handoff.md. We are starting Phase 0. First copy the reference game to divide-and-conquer.html, write the baseline regression tests against that unmodified copy and make them pass. Then plan the three-sided core in docs/plans/phase-0.md and show me the plan before you change the game.

**Every later session**
> Read CLAUDE.md and docs/progress.md, then continue with Phase N. If this phase has no plan yet, write docs/plans/phase-N.md and show it to me before editing.

**At a gate**
> Run the gate test for Phase N and the baseline suite, tell me the results, and tell me what to playtest by hand.

## 4. Playtest on a tablet

1. On your computer, in this folder, run `npx serve .`.
2. On the tablet, on the same Wi-Fi, open the address it shows, followed by `/divide-and-conquer.html`.

Or put the repository on GitHub and turn on GitHub Pages.

## 5. Before you start

The outline ends with "Assumptions to confirm", for example three Ulyanovsks in all and 11 YF-23s plus 11 Su-47s on each CL-1201. If you change any of them, tell Claude Code at the start of the next session.
