# Choose Your Legend

A React app with four AI-narrated solo tabletop systems. The player picks a system on a starfield picker screen, makes a character, and plays through a chat-style story where the model acts as narrator/game master. Currently a single-file React component (originally built as a Claude artifact). Goal now: turn it into a normal runnable web app without changing behavior.

## The four systems

- **The Descent** (key `dungeon`): tight room-by-room dark-fantasy dungeon crawl. 5e-based: 12 classes, Xanathar's-style subclasses, real XP and proficiency table, sidekick system (Warrior / Expert / Spellcaster), advantage/normal/disadvantage d20 roller, inspiration. Dark amber theme (Cinzel + EB Garamond).
- **The Realm** (key `realm`): open-world epic fantasy with kingdoms, factions, dragons, prophecy. Same 5e engine as The Descent plus 9 races (Human, Elf, Dwarf, Halfling, Dragonborn, Gnome, Half-Elf, Half-Orc, Tiefling). Deep navy and gold theme.
- **Good Society** (key `goodSociety`): Jane Austen Regency RPG. Reputation Tags, Reputation Conditions (3 of one type triggers one), Resolve Tokens (start at 2), Rumours (whispered / spread / crossed), Entanglements, Inner Conflict, 10 Roles, 8 Family Backgrounds. Ivory, rose and sage theme (Playfair Display + EB Garamond). No right-hand party panel. Uses "Connections" for deep bonds and "Encounters" for passing acquaintances. Dice are optional (a d20 mention only).
- **The Crawl** (key `crawler`): LitRPG game-show dungeon with original races and mechanics. 8 races (Unaltered, Chassis, Mimicborn, Verdant, Hollow, Ironhide, Skykin, Voidtouched). Class is assigned by the System AI. 3 Sponsor slots, Fame and Viewer Favor, Prize Carousel, Achievements, Legacy Items, Personal Space, Softer/Hardcore stakes, varied floor formats. Dark teal theme (JetBrains Mono + Inter).

## Architecture

- State per game: `character`, `inventory`, `quests`, `gs` (Good Society data), `crawlerMeta`, `companions`, `encounters`, `notepad`, `log`, plus `abilities`.
- Saves are per system via `saveKeyFor`, 4 slots each. Currently uses `window.storage` (artifact-only API). `normalizeCharacter` and `normalizeCompanion` upgrade old saves, so keep them working when the shape changes.
- Each turn the model returns narration plus a hidden fenced `STATE` JSON block. `STATE_BLOCK_RE` parses it and `extractState` strips it from what the player sees. If the response is cut off, `extractState` also removes a dangling "```STATE" fence and everything after it. State update helpers: `addUnique`, `removeMatching`, `applyEncounterUpdates`, `makeSidekick`.
- Prompt builders per system. `FORMATTING_GUIDANCE` is one shared block used by all four. Edit it once and all four games change.
- Context pruning: `formatQuestList` sends all active quests plus the 5 most recently completed. `recentSlice` caps abilities and achievements at 8 each in what goes to the model. The sidebar UI still shows everything.
- UI: collapsible left sidebar sections (quests, encounters, notepad, etc.), right party panel for Descent, Realm and Crawl (with a Skills & Spells sub-section), and a player input bar with a d20 button (advantage/disadvantage row only in Descent and Realm) and a formatting toolbar.
- Formatting toolbar: Bold / Italic / Underline / emoji / Undo, collapsible to an "Aa +" strip. `renderInline` handles `**bold**`, `*italic*`, `_italic_` and `__underline__`. Undo tracks toolbar actions only (10 steps), not typing. The input is a plain textarea, so formatting shows as markers while typing. Leaving it that way for now. If it comes up again, a live preview line below the input is the low-risk fix. A contenteditable rewrite is riskier (cursor handling, mobile keyboards, Enter-to-send).
- An error boundary wraps the whole app.

## Moving off the artifact environment (first job)

The app only works inside Claude artifacts right now. To run it as a normal app:

1. Wrap it in a Vite + React project. Dependencies include `react`, `react-dom` and `lucide-react`.
2. Replace `window.storage` with `localStorage` (same get/set/delete behavior, keep the per-system slot keys).
3. The app calls the Anthropic API straight from the browser with no key, which only works in artifacts. Add a small backend or serverless proxy that holds the API key and forwards requests. Never put the key in browser code. Keep `max_tokens` at 2500 (see below).

Behavior should stay identical. The original single file is the baseline to compare against, so commit it untouched before changing anything.

## Decisions to keep

- "Dungeon Crawl" was renamed **The Descent**.
- Use official content wherever it's legally open: The Descent and The Realm may use SRD 5.1 creatures, spells, items, conditions and rules by name with real stats (CC-BY-4.0; the attribution on the picker screen must stay). Nothing outside the SRD is reproduced: other books' text and Monster Manual-only creatures stay out, and subclass blurbs stay paraphrased. The chat DM in claude-dungeon-master follows the same rule.
- The Crawl's races, classes and items are all original. No Dungeon Crawler Carl names or items.
- Player agency rules (built into the prompts): the player controls her own character, parenthetical text is out-of-character, each turn ends on something to react to, NPCs have their own agendas, the world keeps moving off-screen, outcomes are unpredictable. Dice rules apply in Descent, Realm and Crawl.
- Narration style: prose paragraphs, dialogue on its own line, sparing italics and bold, no headers or bullets inside narration. Voice is casual and direct with minimal metaphor. Plain means literal, not flat. Don't end every paragraph on a closing beat.

## Lessons learned

- `max_tokens` was 1000, which cut responses off mid-STATE block and leaked raw JSON into the chat. It's 2500 now (two API call sites, change both).
- Don't put `overflow: hidden` on the input container. It clipped the emoji popover.
- Don't call a state setter inside another setState updater function. React warns about it.
- Browsers and the artifact viewer cached old builds aggressively when testing. If a change doesn't show up, suspect a stale build before suspecting the code.

## Working style

- Keep replies casual and conversational, direct, and say when something looks like a bad idea.
- Prefer plain description over metaphor.
- Test changes before calling them done. Build it, and exercise the actual behavior (not just a syntax check).
- When making up names for test users or sample content, use obviously fictional names. Never use "Lloyd" or "Sam", and no real last names.
- Smaller tasks beat big ones. One change at a time, and commit after each one that works.

## Current status

- The original single file `choose_your_legend_v5.jsx` is committed untouched and is still the baseline.
- `artifact/` is a build that runs the unchanged app as a published Claude artifact (https://claude.ai/artifact/UWrAqyRgKg2X7Pkbxqxrnu). `artifact/shim.js` swaps `window.storage` for per-player saves in the artifact database (localStorage fallback), routes the Anthropic `fetch` calls through the artifact's built-in Claude access (no key), and routes the transcript download. Rebuild with `cd artifact && npm install && npm run build`, then republish `artifact/dist/index.html`.
- Known differences in the artifact build: the artifact's Claude access picks its own model and length limit (the app's `model` and `max_tokens` are ignored; `extractState` still handles a cut-off STATE block), and the system prompt is sent wrapped in `<instructions>` inside the first user message because that API has no separate system field.
- The Vite + localStorage + backend-proxy route above has not been done yet. It's only needed to run the app outside Claude, and it needs a paid Anthropic API key.
- Known UI issue, also in the original: on a narrow phone screen the left edge of the story text is clipped.
