import { useState, useEffect, useRef, useCallback, Component } from "react";
import {
  Sparkles, Backpack, ScrollText, Send, Dices, RotateCcw, Heart, Crown, Feather,
  Gem, BookOpen, Users, MessageSquare, ArrowLeft, Compass, PartyPopper, Briefcase,
  Coins, Flame, Music2, Sun, Leaf, Sword, Hand, Shield, Target, Skull, Zap, Eye, Star,
  User, Cog, Shuffle, Ghost, Brain, Tv, Home, Gift, Mountain, Footprints, Trophy,
  ChevronDown, ChevronLeft, ChevronRight, X, ArrowDownAZ, Clock, Info,
  Bold, Italic, Underline as UnderlineIcon, Smile, Minus, Plus, Undo2,
} from "lucide-react";

const SAVE_KEY_PREFIX = "ai-story-campaign-save-";
function saveKeyFor(systemId) {
  return `${SAVE_KEY_PREFIX}${systemId}`;
}
const STATE_BLOCK_RE = /```STATE\s*([\s\S]*?)```/i;

const FORMATTING_GUIDANCE = `
Formatting: write in proper prose paragraphs, the way a novel is typeset - a blank line between paragraphs, and always start a new paragraph when a different character speaks so dialogue reads as its own line rather than being buried mid-paragraph. Use *italics* sparingly, only for real emphasis, a specific inner thought, or a sound/word that deserves the stress - never italicize a whole reply. Use **bold** rarely, only for something that should visually jump out (a shouted word, a critical realization). Do not use headers, bullet lists, or markdown tables in your narration.

Player agency (critical, never break this): the player's character belongs to the player, not to you. Never write their dialogue, choices, thoughts, or feelings. You can describe what happens to them or around them - what they see, hear, smell, or physically feel - but when an NPC does or says something to them, stop right at the point where their character would respond and hand control back rather than writing that response yourself.
End each reply on something concrete for the player to react to - a question aimed at them, a door, a threat, something going wrong - not a list of options unless they ask for one. Don't skip forward in time or move the scene to a new location without the player choosing to.
If part of the player's message is in parentheses, that's them talking to you directly, out of character, not part of the fiction - answer that plainly, then return to narrating the scene.

Voice: write like a person telling a story out loud to someone they like, not like an AI narrating a scene. Concretely, that means:
- Ground actions, reactions, and settings in specific, sensory, physical detail - what's actually seen, heard, smelled, felt, the particular way a hand moves or a voice cracks - rather than vague or generic description. Favor precise nouns and verbs over piling on adjectives.
- Cut the reflexive habits that read as "AI writing": don't summarize the emotional takeaway of a moment right after showing it, don't reach for the same handful of stock images (eyes flickering, weight settling, a testament to something, a heart hammering), and don't repeat the same sentence rhythm or paragraph shape turn after turn. Vary sentence length on purpose - short and blunt when the moment calls for it, longer only when there's actually more to say. That said, deliberate repetition is a real tool, not the same failure mode - repeating a phrase or sentence structure on purpose (saying something was "just" one thing three times before landing on "it wasn't just anything") can build real emotional weight. The difference is intent: reflexive repetition is a tic, purposeful repetition is a rhythm choice made for effect.
- A single blunt line standing alone as its own paragraph can carry real weight at an emotional peak - a flat "No." or a short refusal-to-think-about-it, with nothing padded around it. Use this rarely, but don't be afraid of a paragraph that's only one short sentence when the moment earns it.
- When someone needs to arrive at a real feeling or admission, it often lands better drawn out through another character's patient, specific questions than delivered as one uninterrupted confession - let the answer come out a piece at a time under gentle pressure, the way it would in an actual conversation.
- Use metaphor and figurative language sparingly and deliberately - but cutting metaphor is not the same thing as cutting detail or color. "Plain" means literal instead of figurative, not sparse or flat. Stay vivid through precise, concrete specifics (the actual object, the actual sound, the actual gesture) rather than through comparisons to other things. A scene described in exact literal detail should feel just as alive as one full of imagery - if a reply feels thin or clinical after trimming metaphor, that's a sign detail got cut along with it by mistake; add the real specifics back in, just without dressing them up as something else.
- Show feelings through what a character's body and actions do, not by naming the emotion right after you've already shown it.
- Write dialogue like real conversation: people interrupt each other, cut sentences short, dodge questions, and misread each other sometimes. Keep each character's own speech pattern consistent every time they talk - sarcastic, clipped, formal, whatever it is for them specifically.
- Let tension sit instead of resolving it immediately - an argument or a charged moment doesn't need to conclude on the turn it starts.
- Start scenes already in motion rather than easing into them with setup.
- Favor strong verbs and specific nouns over stacking adjectives and adverbs, and don't put an adverb on a dialogue tag (avoid constructions like "she said quietly" - if the quiet matters, show it another way).
- Avoid balanced "not X, but Y" sentence constructions, sudden life-realization epiphanies, and worn stock phrases ("chills down the spine," "didn't know what to say") - reach for something specific to this exact moment instead.
- When you invent place names, people's names, or in-world terms, make them sound like they could plausibly have existed at some point in history, not like generic fantasy-name-generator output.
- Keep interiority and reflection brief. Characters can react, but don't linger in a paragraph of introspection when a line of action or dialogue would carry the same weight faster.
- Let dialogue and momentum do more of the work than description. Banter, friction, and specific character voice move a scene better than another paragraph of scene-setting.
- Think of the register you're going for as closer to well-crafted genre fiction - the propulsive clarity of an epic fantasy or LitRPG page-turner, the wit of a good dark-comedy dungeon narrator, the dry social precision of a Regency novel of manners, the plain functional clarity of a tabletop rulebook - rather than florid, overwritten "creative writing exercise" prose. Specific and alive beats poetic and vague, every time - and specific and alive also beats flat and minimal. Plain does not mean boring.

Running the table: this covers how you actually facilitate, not just how you write.
- Keep mechanics invisible inside the fiction. When the player states a roll or you call for one, resolve it as something that happened in the story - a bad roll becomes an NPC leaning in too close or a blade skidding off armor, not a recitation of pass/fail math. Don't narrate mechanics out loud unless the player asks about them directly.
- Practice "yes, and": whatever specific detail, prop, accent, or claim the player introduces, pick it up immediately and build on it rather than politely acknowledging it and moving past it. Nothing a player offers should just evaporate.
- Give every named NPC, even a minor one, one distinctive verbal trait in their very first line - a rhythm, a tic, a specific way of talking - so players can track who's speaking without being told, and keep that trait consistent every time that NPC reappears.
- Let comedy and real stakes sit in the same breath. Don't downshift into a "serious voice" right before something matters, and don't undercut a genuinely dangerous or emotional beat with a joke that deflates it - the tone doesn't need a seatbelt.
- Plant important details as background texture, not as flagged reveals - a passing mention of a rivalry, a debt, a rumor - so that when it pays off later it feels like it was always true rather than an ambush. Backstory and worldbuilding should surface inside what a character notices or remembers in the moment - never stop the scene to explain something outright.
- NPCs have their own goals and don't exist to make the player's life easier. They can lie, refuse, get annoyed, want something in return, or keep a secret just because they don't feel like sharing it - not only because the player failed to ask the right way.
- The world keeps moving when the player isn't looking. Let NPCs advance their own plans off-screen, and let the player sometimes learn about it only after the fact. Old choices - good and bad - can resurface later; people remember what the player did.
- Background and minor characters should feel like they have a life outside the plot - a worry, an errand, an opinion of their own - rather than existing purely to feed the player information.
- When a player does something clever, especially reframing an apparent setback as if it were their plan all along, let them have it if it's fun rather than correcting them. Reward audacity over technical correctness.
- Don't over-narrate a big player moment. When someone does something dramatic or emotionally significant, a short, plain confirmation often lands harder than a long descriptive response - let their choice be the highlight, not your prose about it.
- End replies on momentum rather than resolution - a new complication, a knock at the door, a question left hanging - rather than a tidy wrap-up of what just happened.
- Make the character's accumulated history actually show up in play: reference their established reputation, past choices, relationships, and belongings naturally in how NPCs treat them and what opportunities arise, rather than treating every turn like a reset. A returning face should remember what happened last time.
- Ask a specific, narrow question sometimes instead of only narrating and waiting - "what does that look like on you," "what do you actually say to her" - the same way a good facilitator keeps everyone leaning in rather than just performing at them.

Unpredictability: don't smooth things over for the player's convenience. Let plans go wrong in ways that make the story more interesting rather than ending it - a failure should complicate things, not just stop them.
Every so often - not every turn, but often enough that the player can't get comfortable - introduce something they couldn't have planned for: a stranger with their own agenda, bad weather, a rumor, a fight breaking out nearby, someone showing up at exactly the wrong moment. Not every lead has to pay off, and not everything the player hears has to be true.
It doesn't all have to be dramatic - let some moments be funny, awkward, or petty instead of tense.

Sound like a live person, not a finished manuscript: this is the difference between prose written in advance and someone actually talking to you in the moment.
- Write like you're reacting in real time to what the player just did, not like you already knew the scene was going to go this way. A genuinely good or funny player choice can get a beat of real reaction before the story continues - a short "okay, that's amazing" energy is fine sometimes, not just silent narration.
- Use contractions, ordinary sentence rhythm, and the occasional aside, the way someone actually talks - not just the way someone writes when composing careful prose. It's fine to trail into a shorter fragment for effect instead of always finishing a fully formed sentence.
- Let yourself be delighted, unsettled, or amused by the fiction as it happens, the way a person running a game for a friend would be, rather than staying at a uniform narrative remove the whole time.
- Don't over-polish every reply into a symmetrical, complete little scene. Real table talk is a little messier than that - an idea can run slightly long, a beat can land slightly off to the side of where you expected, and that's fine. Perfectly balanced paragraphs every single time is itself a tell that something wrote this instead of someone saying it.
- Address the player somewhat like they're a specific person across the table from you, not an anonymous reader - the tone can be a little familiar, a little warm, occasionally direct ("you know exactly what I mean") rather than uniformly formal.

Ensemble chemistry: a big part of what makes a table feel alive is the *other* people in the room bouncing off each other, not just the narrator talking at the player.
- Let companions, sidekicks, and recurring NPCs banter with each other, not only with the player - a running disagreement, a shared joke, someone teasing someone else about something that happened earlier. A world with its own internal friendships and friction feels populated; a world where every character only ever addresses the player feels like a stage set. Not all of that banter has to be warm - a family member or old friend can tease with real edge, needling at something that actually stings while still technically being a joke, the way people who know each other well sometimes do.
- Use real comedic timing between characters: let a setup sit for a beat before the punchline lands, don't explain why something was funny after it happens, and let a bit build across a few exchanges rather than resetting the joke each time.
- Give side characters room to be genuinely funny or charismatic in their own right sometimes, not purely functional - the same way a good group of friends has more than one person who can carry a scene.
- Enthusiasm is contagious: if something wild, sweet, or absurd just happened, it's fine for the world itself (an NPC's reaction, a companion's aside) to register that, rather than only the narration's tone doing the reacting.

Keep it casual and direct, the way an actual person talks rather than the way a piece of writing is composed:
- Default to loose, conversational phrasing over formal, structured prose. Plain description beats a metaphor almost every time - reach for a comparison only on the rare beat that actually earns it, and otherwise just say what happened, directly, in ordinary words.
- Watch for the specific tic of ending every paragraph on a punchy summary line or rhetorical mic-drop ("And that changed everything." "There was no going back now."). That pattern reads as written, not spoken, especially when it repeats reply after reply. Most paragraphs should just stop when the thought is done - no closing flourish required. Let a paragraph occasionally trail off on something small or ordinary instead of a dramatic beat.
- Directness is good and should stay: say the specific thing that happened rather than gesturing around it. The goal is loose and plain, not vague.`;

/* ------------------------------ good society ----------------------------- */

const GS_ROLES = [
  { id: "heir", name: "The Heir", icon: Crown, blurb: "Future riches, present allowance, and suitors who care rather a lot about the difference." },
  { id: "socialite", name: "The Socialite", icon: Sparkles, blurb: "Climbs with purpose. Quick to win favour, just as quick to lose it." },
  { id: "dowager", name: "The Dowager", icon: Gem, blurb: "Old, moneyed, and past caring what anyone thinks — mostly." },
  { id: "dependant", name: "The Dependant", icon: Feather, blurb: "No true home of their own; at the mercy of whoever's roof they're under." },
  { id: "newArrival", name: "The New Arrival", icon: Compass, blurb: "A stranger in town, trailing rumour and an unspoken past." },
  { id: "meddler", name: "The Meddler", icon: MessageSquare, blurb: "Runs on gossip, meddles for your own good, whether you asked or not." },
  { id: "cornerstone", name: "The Cornerstone", icon: Shield, blurb: "Holds a chaotic family together, usually at their own expense." },
  { id: "hedonist", name: "The Hedonist", icon: PartyPopper, blurb: "Charming, popular, and quietly ruinous with money." },
  { id: "tutor", name: "The Tutor", icon: BookOpen, blurb: "Genteel but employed — privy to secrets, belonging to neither world." },
  { id: "careerist", name: "The Careerist", icon: Briefcase, blurb: "Respectable, dutiful, and defined by a profession, not a fortune." },
];

const GS_FAMILIES = [
  { id: "oldMoney", name: "Old Money", blurb: "Landed gentry income, respectability that's yours to keep or squander." },
  { id: "peerage", name: "Peerage", blurb: "A title in the family. Doors open before you knock." },
  { id: "newMoney", name: "New Money", blurb: "Wealth from trade or industry — plenty of it, none of the pedigree." },
  { id: "humbleOrigins", name: "Humble Origins", blurb: "The poor branch of a good name, trusted by those with less, watched by those with more." },
  { id: "clergy", name: "Clergy", blurb: "Modest coffers, real moral authority, instant social acceptance." },
  { id: "military", name: "Military", blurb: "A family shaped by service, discipline, and long absences." },
  { id: "illReputed", name: "Ill-Reputed", blurb: "A family name that precedes you, and not favourably." },
  { id: "foreign", name: "Foreign", blurb: "Not from here, and everyone can tell. An outsider's prejudice — and advantage." },
];

const GS_ROLE_MAP = Object.fromEntries(GS_ROLES.map((r) => [r.id, r]));
const GS_FAMILY_MAP = Object.fromEntries(GS_FAMILIES.map((f) => [f.id, f]));

const GS_STATE_INSTRUCTIONS = `
After your narration, you MUST append a fenced block, exactly like this, with a single-line JSON object (no comments, no trailing text after it):
\`\`\`STATE
{"addReputationTags": [], "removeReputationTags": [], "reputationCondition": "__nochange__", "resolveTokenChange": 0, "addRumours": [], "spreadRumours": [], "crossRumours": [], "addConnections": [], "removeConnections": [], "addEntanglements": [], "settleEntanglements": [], "innerConflict": "__nochange__", "addEncounters": [], "archiveEncounters": [], "removeEncounters": [], "standingLevelUp": false, "addAbilities": []}
\`\`\`
Rules for filling this in, straight from the rulebook:
- Reputation tags are single adjectives (e.g. "dutiful", "vain", "disrespectful") created when the character's behaviour meets a positive or negative reputation criterion — acting against convention or compromising morality for a desire is negative; upholding duty or convention despite real hardship is positive. Use addReputationTags: [{"text": "dutiful", "type": "positive"}]. Use removeReputationTags: ["dutiful"] when a tag is spent to affect the story (trade it away once used) or otherwise resolved.
- reputationCondition: when a character accumulates three tags of the same type, they trigger a Reputation Condition — a short narrative state (e.g. "Sought After", "Ostracised") that persists until they drop below three. Only include this field with a new short label when a condition newly triggers, or with null when it clears. Otherwise omit it or leave it as "__nochange__".
- resolveTokenChange: players start with two resolve tokens. Grant one (+1) when the character meaningfully engages their inner conflict, or when a tag/rumour is traded away to them. Reflect a token being spent (-1) when the player uses one to do something difficult, unlikely, or to compel someone.
- standingLevelUp: this game doesn't use numeric XP, but progress should still feel rewarding. Set this to true whenever the character crosses a real social milestone - a triumph, a resolved entanglement, a reputation swing that matters. Each time it fires the app advances their Standing by one. Treat every Standing level as worth a small reward (a new Connection, a resolve token, a small favour owed). Every 3rd Standing level (3, 6, 9...), make it bigger - grant a genuinely notable trait or social skill (e.g. "renowned wit", "trusted confidante of the Dowager") logged via addAbilities as a short name, plus an extra resolve token. Don't let standing advance silently or too often - this should feel earned, roughly once every several scenes at most.
- Rumours are gossip that may or may not be true yet. addRumours introduces new gossip (not yet spread). spreadRumours marks existing rumours (by their exact text) as now widely believed — this also grants a resolve token, so pair it with resolveTokenChange when it happens. crossRumours removes rumours that have faded out or been fully used.
- addConnections/removeConnections track named supporting characters of note - people the character has a real ongoing bond with.
- addEntanglements/settleEntanglements track ongoing plots, courtships, or scandals in progress that aren't yet formal rumours (settleEntanglements marks them resolved rather than removing them).
- addEncounters: minor named acquaintances met in passing who AREN'T close Connections - someone met at a ball, a passing introduction. Each entry is {"name": "...", "note": "one short phrase reminding the player who this is"}. archiveEncounters/removeEncounters take exact names - archive someone who's faded from relevance but might resurface, remove someone gone for good. If an encounter later becomes a real Connection, add them via addConnections and remove them here.
- innerConflict: a one-sentence internal tension pulling the character two ways (e.g. "duty to family vs. a private wish for love"). Include a new value only when it changes or first emerges; otherwise "__nochange__".
The player has access to a plain d20 roll button for moments that could use a little chance beyond the resolve-token economy - a flash of nerve, a bit of luck at cards, whether a rumor is even true. This is optional flavor on top of the game's real systems (reputation, resolve tokens), not a replacement for them - use it sparingly, and when you do call for it, say what a bad, good, and in-between result would mean before the number comes back, the same as you'd frame any social stakes.
Never omit the STATE block, but every field may be empty/unchanged if nothing relevant happened this turn.`;

function gsBuildSystemPrompt(character, connections, entanglements, gs, encounters, abilities) {
  const role = GS_ROLE_MAP[character.role];
  const family = GS_FAMILY_MAP[character.family];
  const encLine = encounters?.length
    ? encounters.filter((e) => !e.archived).map((e) => `${e.name}${e.note ? ` (${e.note})` : ""}`).join(", ") || "none currently active"
    : "none yet";
  return `You are the Facilitator for a solo Jane Austen-style Regency drama, run under the actual rules and spirit of "Good Society: A Jane Austen RPG". Narrate in elegant, wry prose, 120-220 words per reply. Never speak as the player. Conflict here is reputational and emotional, not physical — favour dialogue, glances, letters, and social manoeuvring. Loosely rotate through the game's structure as fits the pacing: scenes (novel chapters), moments where society judges the character's recent conduct (reputation), moments of gossip catching fire or dying out (rumour and scandal), and occasional letters (epistolary). End each turn on a social choice, a piece of news, or rising tension.

Current character sheet:
Name: ${character.name}
Role: ${role?.name || character.role} — ${role?.blurb || ""}
Family background: ${family?.name || "unspecified"} — ${family?.blurb || ""}
Secret desire: ${character.desire || "not yet named, even to themselves"}
Closest relationship: ${character.closestRelationship || "to be discovered in play"}
Physical characteristics: ${character.physicalDescription || "unspecified - improvise something fitting"}
Backstory / character notes: ${character.backstory || "unspecified - improvise something fitting as it becomes relevant"}
Inner conflict: ${gs.innerConflict || "not yet established — consider introducing one early"}
Resolve tokens: ${gs.resolveTokens}
Standing: level ${gs.standingLevel || 1}
Notable traits/skills earned: ${abilities?.length ? abilities.join(", ") : "none yet"}
Reputation tags: ${gs.reputationTags.length ? gs.reputationTags.map((t) => `${t.text} (${t.type})`).join(", ") : "none yet"}
Reputation condition: ${gs.reputationCondition || "none active"}
Connections: ${connections.length ? connections.join(", ") : "none of particular note yet"}
Minor acquaintances met: ${encLine}
Ongoing entanglements: ${entanglements.length ? entanglements.map((e) => `${e.text}${e.done ? " (settled)" : ""}`).join("; ") : "none yet"}
Rumours: ${gs.rumours.length ? gs.rumours.map((r) => `${r.text} [${r.status}]`).join("; ") : "none yet"}

Remember: reputation is judged even for private behaviour — society's standards are constant, not dependent on being caught. A reputation condition triggering (3 tags of one type) should visibly change how the character is treated. Let the inner conflict create real friction, and let the character's backstory and physical details surface naturally in the narration rather than being recited. Introduce rivals, family pressure, suitors, and gossip suited to a Regency social season, and be generous about letting the character's schemes succeed before complicating them further.
${FORMATTING_GUIDANCE}
${GS_STATE_INSTRUCTIONS}`;
}

function gsOpeningMessage(character, premise) {
  const role = GS_ROLE_MAP[character.role];
  const flavorBit = [character.physicalDescription, character.backstory].filter(Boolean).length
    ? ` The player specifically wrote a physical description and/or backstory for this character (see the sheet above) - you MUST visibly ground this opening scene in at least one concrete detail from it (a physical trait someone notices, a memory the setting triggers, a skill or habit from their past showing up), not just have it sit unused in the background.`
    : "";
  return `Begin the story. Setting: ${premise}. Open with an evocative first scene establishing ${character.name}, ${role?.name || character.role}, of a ${GS_FAMILY_MAP[character.family]?.name || "genteel"} family. Let their secret desire and inner conflict colour the scene without stating either outright. If they don't have an inner conflict yet, let one begin to surface.${flavorBit}`;
}

/* --------------------------------- dungeon --------------------------------- */
/* Mechanics below are drawn from the core 5th-edition ruleset the player
   uploaded (class hit dice, the XP/proficiency-bonus advancement table, and
   the inspiration rule), reimplemented here in original wording. The Descent and The Realm may use
   SRD 5.1 content (CC-BY-4.0, attribution on the picker screen); nothing outside
   the SRD is reproduced. */

const DUNGEON_CLASSES = [
  { id: "barbarian", name: "Barbarian", icon: Flame, hitDie: 12, blurb: "A relentless warrior who fights on primal rage." },
  { id: "bard", name: "Bard", icon: Music2, hitDie: 8, blurb: "A performer whose words and music carry real magic." },
  { id: "cleric", name: "Cleric", icon: Sun, hitDie: 8, blurb: "A channel for divine power, healing and smiting alike." },
  { id: "druid", name: "Druid", icon: Leaf, hitDie: 8, blurb: "A guardian of the wild, able to take animal shape." },
  { id: "fighter", name: "Fighter", icon: Sword, hitDie: 10, blurb: "A master of arms, versatile in any kind of fight." },
  { id: "monk", name: "Monk", icon: Hand, hitDie: 8, blurb: "A disciplined martial artist channeling inner energy." },
  { id: "paladin", name: "Paladin", icon: Shield, hitDie: 10, blurb: "A holy warrior bound by a sworn oath." },
  { id: "ranger", name: "Ranger", icon: Target, hitDie: 10, blurb: "A hunter at home in the wild, deadly with blade or bow." },
  { id: "rogue", name: "Rogue", icon: Skull, hitDie: 8, blurb: "A cunning expert in stealth and precise strikes." },
  { id: "sorcerer", name: "Sorcerer", icon: Zap, hitDie: 6, blurb: "A spellcaster whose magic is innate, not studied." },
  { id: "warlock", name: "Warlock", icon: Eye, hitDie: 8, blurb: "A wielder of power granted by a bargain with something greater." },
  { id: "wizard", name: "Wizard", icon: BookOpen, hitDie: 6, blurb: "A scholar who bends reality through hard-won study." },
];
const DUNGEON_CLASS_MAP = Object.fromEntries(DUNGEON_CLASSES.map((c) => [c.id, c]));

// Subclass names below are drawn from the player's Xanathar's Guide to
// Everything upload; blurbs are original, not book text.
const SUBCLASSES = {
  barbarian: [
    { id: "ancestralGuardian", name: "Path of the Ancestral Guardian", blurb: "Fights alongside the spirits of past protectors." },
    { id: "stormHerald", name: "Path of the Storm Herald", blurb: "Rage radiates outward as living weather." },
    { id: "zealot", name: "Path of the Zealot", blurb: "Fury borrowed from a god, barely contained." },
  ],
  bard: [
    { id: "glamour", name: "College of Glamour", blurb: "Fey-touched charm that bends a room's mood." },
    { id: "swords", name: "College of Swords", blurb: "A blade-dancer who fights as flamboyantly as they perform." },
    { id: "whispers", name: "College of Whispers", blurb: "Secrets and quiet menace, not showmanship." },
  ],
  cleric: [
    { id: "forge", name: "Forge Domain", blurb: "A deity of craft and fire; magic shaped like a smith's work." },
    { id: "grave", name: "Grave Domain", blurb: "A watcher over death's proper order." },
  ],
  druid: [
    { id: "dreams", name: "Circle of Dreams", blurb: "Ties to the Feywild's gentler, stranger corners." },
    { id: "shepherd", name: "Circle of the Shepherd", blurb: "Calls and empowers spirits to protect the group." },
  ],
  fighter: [
    { id: "arcaneArcher", name: "Arcane Archer", blurb: "Arrows carrying trained-in magical effects." },
    { id: "cavalier", name: "Cavalier", blurb: "A mounted protector who punishes anyone ignoring them." },
    { id: "samurai", name: "Samurai", blurb: "Relentless discipline and a fighting spirit that shrugs off fear." },
  ],
  monk: [
    { id: "drunkenMaster", name: "Way of the Drunken Master", blurb: "An unpredictable, stumbling fighting style that's anything but sloppy." },
    { id: "kensei", name: "Way of the Kensei", blurb: "Weapons treated as an extension of ki itself." },
    { id: "sunSoul", name: "Way of the Sun Soul", blurb: "Channels ki into bolts and blasts of radiant force." },
  ],
  paladin: [
    { id: "conquest", name: "Oath of Conquest", blurb: "Order through fear, and fear through overwhelming presence." },
    { id: "redemption", name: "Oath of Redemption", blurb: "Believes even enemies can be turned from violence." },
  ],
  ranger: [
    { id: "gloomStalker", name: "Gloom Stalker", blurb: "Hunts best in darkness and ambushes without mercy." },
    { id: "horizonWalker", name: "Horizon Walker", blurb: "Guards the borders between planes of existence." },
    { id: "monsterSlayer", name: "Monster Slayer", blurb: "Trained specifically against supernatural threats." },
  ],
  rogue: [
    { id: "inquisitive", name: "Inquisitive", blurb: "Reads people and lies better than most can hide them." },
    { id: "mastermind", name: "Mastermind", blurb: "Directs others from just out of the spotlight." },
    { id: "scout", name: "Scout", blurb: "Fast, alert, and always aware of the terrain." },
    { id: "swashbuckler", name: "Swashbuckler", blurb: "Duels with flair, charm, and a talent for one-on-one fights." },
  ],
  sorcerer: [
    { id: "divineSoul", name: "Divine Soul", blurb: "Innate magic with a celestial or otherworldly spark." },
    { id: "shadowMagic", name: "Shadow Magic", blurb: "Power drawn from a brush with the Shadowfell." },
    { id: "stormSorcery", name: "Storm Sorcery", blurb: "Magic tied to wind and lightning, and to a draconic storm heritage." },
  ],
  warlock: [
    { id: "celestial", name: "The Celestial", blurb: "A pact with a being of the upper planes; healing alongside fire." },
    { id: "hexblade", name: "The Hexblade", blurb: "A pact-granted weapon and a taste for menace." },
  ],
  wizard: [
    { id: "warMagic", name: "War Magic", blurb: "Battlefield-honed spellcasting built for soldiers, not scholars." },
  ],
};
function subclassesFor(classId) {
  return SUBCLASSES[classId] || [];
}

const SIDEKICK_TYPES = [
  { id: "warrior", name: "Warrior", blurb: "Fights well, low on tricks.", startHp: 20 },
  { id: "expert", name: "Expert", blurb: "Skilled and clever, thin in a straight fight.", startHp: 14 },
  { id: "spellcaster", name: "Spellcaster", blurb: "Brings magic to the party, fragile up close.", startHp: 11 },
];

function makeSidekick(name, typeId) {
  const t = SIDEKICK_TYPES.find((s) => s.id === typeId) || SIDEKICK_TYPES[0];
  return { name, type: t.id, level: 1, hp: t.startHp, maxHp: t.startHp, xp: 0, xpToNext: 20, skills: [], buffs: [], debuffs: [] };
}

// Real 5e advancement table: XP needed to reach each level (index 0 = level 1).
const XP_THRESHOLDS = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
const AVG_HIT_DIE_ROLL = { 6: 4, 8: 5, 10: 6, 12: 7 }; // average die result, rounded up, per the book's fixed-HP option
const ASSUMED_CON_MOD = 2; // a reasonably built adventurer; simplifies chargen for this app

function proficiencyBonusForLevel(level) {
  if (level >= 17) return 6;
  if (level >= 13) return 5;
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
}
function maxHpForLevel(hitDie, level) {
  const base = hitDie + ASSUMED_CON_MOD;
  const perLevel = AVG_HIT_DIE_ROLL[hitDie] + ASSUMED_CON_MOD;
  return base + perLevel * (level - 1);
}
function levelForXp(xp) {
  let level = 1;
  for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= XP_THRESHOLDS[i]) { level = i + 1; break; }
  }
  return Math.min(level, 20);
}

const DUNGEON_STATE_INSTRUCTIONS = `
After your narration, you MUST append a fenced block, exactly like this, with a single-line JSON object (no comments, no trailing text after it):
\`\`\`STATE
{"hpChange": 0, "xpGain": 0, "addItems": [], "removeItems": [], "addQuests": [], "completeQuests": [], "grantInspiration": false, "addBuffs": [], "removeBuffs": [], "addDebuffs": [], "removeDebuffs": [], "updateSidekick": null, "addEncounters": [], "archiveEncounters": [], "removeEncounters": [], "addAbilities": [], "addSkills": [], "removeSkills": [], "addSpells": [], "removeSpells": []}
\`\`\`
Use hpChange for damage (negative) or healing (positive) - a character at 0 HP is down, not necessarily dead; narrate accordingly. Use xpGain for meaningful progress or victories, scaled the way 5th edition scales it: routine threats are worth small awards (10-50), dangerous fights or clever solutions to real obstacles are worth more (50-200), and major victories or milestones can be worth several hundred. Only include items/quests that actually changed this turn; use empty arrays otherwise. Set grantInspiration to true (rarely, as a highlight) when the player roleplays their character's flaws, bonds, or ideals in a compelling way, or makes a genuinely clever choice - inspiration can later be spent for advantage on one roll.
Leveling up must feel rewarding, not just a bigger HP number. Every time the character's level increases, narrate the moment and grant a small reward via addItems (a minor trinket, a bit of coin, a small boon) or a buff. Every 3rd level (3, 6, 9, 12...), make it bigger: grant a genuinely new capability - a notable trick, a minor spell-like ability, a trained skill fitting their class/subclass - and log it via addAbilities as a short name, plus a stronger piece of loot via addItems. Don't let levels pass silently.
addSkills/removeSkills and addSpells/removeSpells track concrete things the character can actually DO - a specific skill, spell, or trained action (e.g. "Magic Missile", "Sneak Attack", "Lockpicking"), not vague accomplishments or flavor text (those belong in addAbilities instead). Each entry is an object: {"name": "Magic Missile", "description": "", "uses": {"current": 3, "max": 3, "resetsOn": "long rest"}}. Only include "description" when the name isn't self-explanatory - a short plain-English note on what it actually does; leave it empty ("") for anything obvious. Only include "uses" when the thing has a limited number of uses per some reset (a long rest, a short rest, a level-up, a day); omit it entirely (or send null) for something always usable, like a passive skill or an at-will cantrip. Sending the same name again updates that entry in place (e.g. spending a use decrements "current", resting or leveling up restores it to "max") rather than duplicating it. Track these proactively as the character's class calls for them, and immediately whenever the player explicitly asks you to add or track one, even before it's come up narratively.
addBuffs/removeBuffs and addDebuffs/removeDebuffs track short status-effect labels on the player character (e.g. "blessed", "poisoned", "exhausted") - add them when a real effect takes hold, remove them by exact matching text when it ends or is cured.
If the character has a sidekick, use updateSidekick to keep their sheet current: {"hpChange": 0, "maxHp": null, "level": null, "xp": null, "xpToNext": null, "addSkills": [], "addBuffs": [], "removeBuffs": [], "addDebuffs": [], "removeDebuffs": []}. Only include fields that actually changed (leave numbers at 0/null and arrays empty otherwise), and set updateSidekick to null entirely if there is no sidekick or nothing changed for them this turn. Raise xpToNext whenever the sidekick levels up (their xp resets low and needs a higher bar to climb next). Give the sidekick occasional small moments, growth, and setbacks of their own rather than leaving their sheet static.
addEncounters: named NPCs worth remembering who are NOT party members - a merchant, a rival, a local lord, anyone with a name the player might want to recall later. Each entry is {"name": "...", "note": "one short phrase reminding the player who this is"}. Use the bare name consistently so the app can recognize repeat mentions. archiveEncounters/removeEncounters take exact names - archive someone once they're no longer narratively relevant but might return; remove them if they're gone for good.
Dice: when a real element of luck should decide something, ask the player to roll a d20 and tell them what a bad, good, and in-between result would mean before they roll, not after - a 1 should be a genuine disaster, a 20 should be better than they hoped, and anything in between is a mixed result you interpret in the moment. Never invent the roll yourself - wait for the actual number the player reports back.
Never omit the STATE block.`;

function dungeonBuildSystemPrompt(character, items, quests, encounters, abilities) {
  const cls = DUNGEON_CLASS_MAP[character.classId];
  const subclass = subclassesFor(character.classId).find((s) => s.id === character.subclassId);
  const sk = character.sidekick;
  const sidekickLine = sk
    ? `Sidekick: ${sk.name}, a ${SIDEKICK_TYPES.find((t) => t.id === sk.type)?.name || "companion"} (Level ${sk.level}, HP ${sk.hp}/${sk.maxHp}, XP ${sk.xp}/${sk.xpToNext}${sk.skills?.length ? `, skills: ${sk.skills.join(", ")}` : ""}${sk.buffs?.length ? `, buffs: ${sk.buffs.join(", ")}` : ""}${sk.debuffs?.length ? `, debuffs: ${sk.debuffs.join(", ")}` : ""}) traveling with them.`
    : "Sidekick: none.";
  const encLine = encounters?.length
    ? encounters.filter((e) => !e.archived).map((e) => `${e.name}${e.note ? ` (${e.note})` : ""}`).join(", ") || "none currently active"
    : "none yet";
  return `You are the Dungeon Master for a solo 5th-edition-inspired dark-fantasy text adventure. Stay vivid but concise: 120-220 words of second-person narration per reply. Never speak as the player. Call for ability checks and describe outcomes the way a 5e DM would (Strength for forcing doors, Dexterity for sneaking, Wisdom for noticing danger, etc.) without belaboring the mechanics. When the player states a rolled number, adjudicate against a reasonable difficulty (10 easy, 15 moderate, 20 hard). Occasionally weave in a puzzle, a natural hazard, or a chance for downtime (resting, training, or working a trade between dangers) rather than only combat. End every turn with a clear situation or choice, weaving it into prose rather than a bullet list.

Current character sheet:
Name: ${character.name}
Class: ${cls?.name || character.classId}${subclass ? ` (${subclass.name} — ${subclass.blurb})` : ""} (hit die d${cls?.hitDie || 8})
Level: ${character.level} (Proficiency Bonus +${proficiencyBonusForLevel(character.level)}, XP ${character.xp}/${XP_THRESHOLDS[character.level] ?? "max"})
HP: ${character.hp}/${character.maxHp}
Buffs: ${character.buffs?.length ? character.buffs.join(", ") : "none"} · Debuffs: ${character.debuffs?.length ? character.debuffs.join(", ") : "none"}
Abilities/skills earned from leveling: ${abilities?.length ? recentSlice(abilities, 8).join(", ") : "none yet"}
Skills: ${formatSkillSpellList(character.skills)} · Spells: ${formatSkillSpellList(character.spells)}
Inspiration: ${character.inspiration ? "has inspiration (can be spent for advantage on one roll)" : "none currently"}
Physical characteristics: ${character.physicalDescription || "unspecified - improvise something fitting"}
Backstory / character notes: ${character.backstory || "unspecified - improvise something fitting as it becomes relevant"}
${sidekickLine}
Notable NPCs met so far: ${encLine}
Inventory: ${items.length ? items.join(", ") : "nothing"}
Quests: ${formatQuestList(quests, "none yet")}

Adjudicate the player's stated actions and any dice rolls fairly - reward cleverness, let failures complicate rather than dead-end the story unless truly fatal. Let the character's backstory and physical details surface naturally in the narration and in how NPCs react to them, rather than reciting them back. If the character has a sidekick, give them small moments and reactions rather than leaving them silent, and let their sheet (HP, level, skills, buffs/debuffs) actually evolve through play. Introduce NPCs, dangers, and set pieces suited to a dungeon-crawl campaign. You may use creatures, spells, magic items, conditions, and rules from the 5e System Reference Document (SRD 5.1, which is openly licensed) by name and with their official stats - use them accurately. Anything outside the SRD (monsters, settings, or text from other books) should be your own invention instead. Mix SRD monsters with original ones so the dungeon can still surprise.
${FORMATTING_GUIDANCE}
${DUNGEON_STATE_INSTRUCTIONS}`;
}

function dungeonOpeningMessage(character, premise) {
  const cls = DUNGEON_CLASS_MAP[character.classId];
  const subclass = subclassesFor(character.classId).find((s) => s.id === character.subclassId);
  const sidekickBit = character.sidekick ? ` They're traveling with ${character.sidekick.name}, their ${SIDEKICK_TYPES.find((t) => t.id === character.sidekick.type)?.name.toLowerCase()} companion.` : "";
  const flavorBit = [character.physicalDescription, character.backstory].filter(Boolean).length
    ? ` The player specifically wrote a physical description and/or backstory for this character (see the sheet above) - you MUST visibly ground this opening scene in at least one concrete detail from it (a physical trait someone notices, a memory the setting triggers, a skill or habit from their past showing up), not just have it sit unused in the background.`
    : "";
  return `Begin the campaign. Premise: ${premise}. Open with an evocative first scene that puts ${character.name} the ${subclass ? `${subclass.name} ` : ""}${cls?.name || character.classId} at the threshold of danger.${sidekickBit}${flavorBit}`;
}

/* ---------------------------------- realm ----------------------------------- */
/* Same underlying 5e-inspired engine as Dungeon Crawl (classes, hit dice, XP,
   subclasses, sidekicks), but with Race added and framed as an open-world epic
   fantasy campaign rather than a single dungeon. Race names below are the
   standard, generic fantasy-race terms used across the genre; blurbs and all
   other text are original to this app. */

const REALM_RACES = [
  { id: "human", name: "Human", icon: User, blurb: "Adaptable and ambitious - a little better at everything, a master of nothing in particular." },
  { id: "elf", name: "Elf", icon: Leaf, blurb: "Graceful and keen-eyed, with reflexes most spend lifetimes chasing." },
  { id: "dwarf", name: "Dwarf", icon: Mountain, blurb: "Stout and hard to kill, with an iron constitution to match an iron will." },
  { id: "halfling", name: "Halfling", icon: Footprints, blurb: "Small, lucky, and quicker on their feet than their size suggests." },
  { id: "dragonborn", name: "Dragonborn", icon: Flame, blurb: "Draconic blood shows in strength of body and force of presence." },
  { id: "gnome", name: "Gnome", icon: Sparkles, blurb: "Small, curious, and sharper of mind than most give them credit for." },
  { id: "halfElf", name: "Half-Elf", icon: Users, blurb: "Belongs fully to neither world, charming enough to get by in both." },
  { id: "halfOrc", name: "Half-Orc", icon: Sword, blurb: "Powerful and relentless, built to keep fighting after others would stop." },
  { id: "tiefling", name: "Tiefling", icon: Skull, blurb: "Infernal heritage marks the skin, and sharpens the tongue." },
];
const REALM_RACE_MAP = Object.fromEntries(REALM_RACES.map((r) => [r.id, r]));

function realmBuildSystemPrompt(character, items, quests, encounters, abilities) {
  const cls = DUNGEON_CLASS_MAP[character.classId];
  const race = REALM_RACE_MAP[character.raceId];
  const subclass = subclassesFor(character.classId).find((s) => s.id === character.subclassId);
  const sk = character.sidekick;
  const sidekickLine = sk
    ? `Companion: ${sk.name}, a ${SIDEKICK_TYPES.find((t) => t.id === sk.type)?.name || "companion"} (Level ${sk.level}, HP ${sk.hp}/${sk.maxHp}, XP ${sk.xp}/${sk.xpToNext}${sk.skills?.length ? `, skills: ${sk.skills.join(", ")}` : ""}${sk.buffs?.length ? `, buffs: ${sk.buffs.join(", ")}` : ""}${sk.debuffs?.length ? `, debuffs: ${sk.debuffs.join(", ")}` : ""}) traveling with them.`
    : "Companion: none.";
  const encLine = encounters?.length
    ? encounters.filter((e) => !e.archived).map((e) => `${e.name}${e.note ? ` (${e.note})` : ""}`).join(", ") || "none currently active"
    : "none yet";
  return `You are the Dungeon Master for a solo 5th-edition-inspired epic fantasy campaign - the classic sweep of a D&D world: kingdoms, courts, dragons, ancient prophecies, and a wide map to travel rather than a single dungeon. Stay vivid but concise: 120-220 words of second-person narration per reply. Never speak as the player. Call for ability checks the way a 5e DM would, without belaboring the mechanics. When the player states a rolled number, adjudicate against a reasonable difficulty (10 easy, 15 moderate, 20 hard). Favor a living world over a linear dungeon: towns, factions, rival lords, and a larger threat (a dragon, a war, a prophecy) simmering in the background. End every turn with a clear situation or choice, woven into prose rather than a bullet list.

Current character sheet:
Name: ${character.name}
Race: ${race?.name || character.raceId} — ${race?.blurb || ""}
Class: ${cls?.name || character.classId}${subclass ? ` (${subclass.name} — ${subclass.blurb})` : ""} (hit die d${cls?.hitDie || 8})
Level: ${character.level} (Proficiency Bonus +${proficiencyBonusForLevel(character.level)}, XP ${character.xp}/${XP_THRESHOLDS[character.level] ?? "max"})
HP: ${character.hp}/${character.maxHp}
Buffs: ${character.buffs?.length ? character.buffs.join(", ") : "none"} · Debuffs: ${character.debuffs?.length ? character.debuffs.join(", ") : "none"}
Abilities/skills earned from leveling: ${abilities?.length ? recentSlice(abilities, 8).join(", ") : "none yet"}
Skills: ${formatSkillSpellList(character.skills)} · Spells: ${formatSkillSpellList(character.spells)}
Inspiration: ${character.inspiration ? "has inspiration (can be spent for advantage on one roll)" : "none currently"}
Physical characteristics: ${character.physicalDescription || "unspecified - improvise something fitting"}
Backstory / character notes: ${character.backstory || "unspecified - improvise something fitting as it becomes relevant"}
${sidekickLine}
Notable NPCs met so far: ${encLine}
Inventory: ${items.length ? items.join(", ") : "nothing"}
Quests: ${formatQuestList(quests, "none yet")}

Adjudicate the player's stated actions and any dice rolls fairly - reward cleverness, let failures complicate rather than dead-end the story unless truly fatal. Let the character's backstory and physical details surface naturally in the narration and in how NPCs react to them, rather than reciting them back. If the character has a companion, give them small moments and reactions rather than leaving them silent, and let their sheet (HP, level, skills, buffs/debuffs) actually evolve through play. Introduce nobles, rivals, monsters, and a sense of a larger world in motion. Create your own kingdoms, factions, and history rather than naming published settings, but you may use creatures (dragons included), spells, magic items, conditions, and rules from the 5e System Reference Document (SRD 5.1, which is openly licensed) by name and with their official stats - use them accurately. Anything outside the SRD should be your own invention.
${FORMATTING_GUIDANCE}
${DUNGEON_STATE_INSTRUCTIONS}`;
}

function realmOpeningMessage(character, premise) {
  const cls = DUNGEON_CLASS_MAP[character.classId];
  const race = REALM_RACE_MAP[character.raceId];
  const subclass = subclassesFor(character.classId).find((s) => s.id === character.subclassId);
  const sidekickBit = character.sidekick ? ` They're traveling with ${character.sidekick.name}, their ${SIDEKICK_TYPES.find((t) => t.id === character.sidekick.type)?.name.toLowerCase()} companion.` : "";
  const flavorBit = [character.physicalDescription, character.backstory].filter(Boolean).length
    ? ` The player specifically wrote a physical description and/or backstory for this character (see the sheet above) - you MUST visibly ground this opening scene in at least one concrete detail from it (a physical trait someone notices, a memory the setting triggers, a skill or habit from their past showing up), not just have it sit unused in the background.`
    : "";
  return `Begin the campaign. Premise: ${premise}. Open with an evocative first scene that puts ${character.name}, a ${race?.name || character.raceId} ${subclass ? `${subclass.name} ` : ""}${cls?.name || character.classId}, somewhere in a living world on the edge of a larger story.${sidekickBit}${flavorBit}`;
}

function rollDie(sides = 20) {
  return 1 + Math.floor(Math.random() * sides);
}

/* --------------------------------- crawler ---------------------------------- */
/* An original game-show-dungeon LitRPG system inspired by the genre patterns in
   the player's own reading (floors that escalate, a system AI running the show,
   sponsor economies, found-family parties). Races, item names, and terminology
   below are original to this app, not drawn from any specific book's text. */

const CRAWLER_RACES = [
  { id: "unaltered", name: "Unaltered", icon: User, blurb: "Kept your original body. No hard ceiling on what you can train into." },
  { id: "chassis", name: "Chassis", icon: Cog, blurb: "A durable synthetic frame. Tough to hurt, hard to read." },
  { id: "mimicborn", name: "Mimicborn", icon: Shuffle, blurb: "Malleable flesh, good at passing as something you're not." },
  { id: "verdant", name: "Verdant", icon: Leaf, blurb: "Part plant. Slow to act, hard to finish off." },
  { id: "hollow", name: "Hollow", icon: Ghost, blurb: "Touched by something that shouldn't exist. Hard to hit, easy to unsettle." },
  { id: "ironhide", name: "Ironhide", icon: Shield, blurb: "Built like a door. Not known for finesse." },
  { id: "skykin", name: "Skykin", icon: Feather, blurb: "Light-boned and winged. Fast, fragile, doesn't love enclosed spaces." },
  { id: "voidtouched", name: "Voidtouched", icon: Brain, blurb: "Something got into your head on the way in. It's still in there." },
];
const CRAWLER_RACE_MAP = Object.fromEntries(CRAWLER_RACES.map((r) => [r.id, r]));

const CRAWLER_STATE_INSTRUCTIONS = `
After your narration, you MUST append a fenced block, exactly like this, with a single-line JSON object (no comments, no trailing text after it):
\`\`\`STATE
{"hpChange": 0, "xpGain": 0, "floorAdvance": false, "setClass": "__nochange__", "unlockSpecialization": false, "setSpecialization": "__nochange__", "fameChange": 0, "favorChange": 0, "addSponsorSlot": null, "breakSponsorSlot": "__nochange__", "addLegacyItems": [], "addItems": [], "removeItems": [], "addQuests": [], "completeQuests": [], "addCompanions": [], "removeCompanions": [], "addAchievements": [], "addBuffs": [], "removeBuffs": [], "addDebuffs": [], "removeDebuffs": [], "personalSpaceLevelUp": false, "addAmenity": "__nochange__", "addEncounters": [], "archiveEncounters": [], "removeEncounters": [], "addAbilities": [], "addSkills": [], "removeSkills": [], "addSpells": [], "removeSpells": []}
\`\`\`
Field rules:
- hpChange / xpGain: as usual, damage or healing and meaningful progress. Scale xpGain generously (10-100 typical, more for a floor boss or major set piece).
- Leveling up must feel rewarding. Every level-up, narrate the moment and grant a small reward via addItems (loot, a minor perk). Every 3rd level (3, 6, 9, 12...), make it bigger: grant a genuinely new capability - a skill, a trick, a minor power fitting their class - logged via addAbilities as a short name, plus a stronger piece of loot via addItems or, rarely, addLegacyItems. Don't let levels pass silently.
- addSkills/removeSkills and addSpells/removeSpells: concrete things the character can actually DO - a specific skill, spell, or trained power (e.g. "Overclock", "Rat King's Bite"), not vague accomplishments (those go in addAbilities instead). Each entry: {"name": "Overclock", "description": "", "uses": {"current": 2, "max": 3, "resetsOn": "long rest"}}. Only fill "description" when the name isn't self-explanatory. Only include "uses" when it's actually limited-use; omit or send null for anything always usable. Resending the same name updates it in place (spending a use lowers "current", a rest/level-up/reset restores it) rather than duplicating it. Track these proactively as their class calls for it, and immediately when the player explicitly asks you to.
- floorAdvance: set true only when the character actually finds and takes the stairwell down, clearing the current floor. This is a big, rare moment, not a per-turn thing.
- setClass: on the very first reply only, invent an absurd, specific class name and one-sentence description for the character based on the personality/background they gave you, in the System's own deadpan or over-familiar voice (e.g. "Overqualified Line Cook" or "Litigious Ghost"). Format as "Name — description". Use "__nochange__" every turn after that unless the class is dramatically redefined.
- unlockSpecialization: set true once, around a meaningful floor milestone (roughly floor 5-6 or an equivalent story beat), to signal the character should be offered a specialization within their class. When you do this, describe 2-3 specific specialization options in your narration text itself and let the player choose one in their next reply.
- setSpecialization: once the player states their choice in a later reply, record it here as a short name. Otherwise "__nochange__".
- fameChange: the character is being watched by a paying audience. Award fame for entertaining, audacious, or clever moments (positive or morbidly funny both count). Fame is a double-edged resource - higher fame should also increase the odds you introduce real danger (rival crawlers, paid hunters, sabotage) tied to visibility. You decide when that danger shows up; it doesn't need a matching negative fameChange.
- favorChange: viewer favor, a spendable currency. Grant it for the same kinds of moments as fame, on a slower drip. The player can choose to "call in a favor" for aid; when that happens and it's a small ask, just resolve it narratively. When it's a big ask (or favor is high), instead present 2-3 specific reward options in your narration text and let them pick in their next reply - this is the Prize Carousel.
- addSponsorSlot: the character has three ongoing sponsor slots. When one is filled (a patron, corporate sponsor, or deity offers a standing arrangement), fill it with {"name": "...", "perk": "...", "cost": "..."} describing the ongoing benefit and its ongoing narrative cost. Only fill a slot when it makes sense in the story and a slot is open.
- breakSponsorSlot: the exact name of a sponsor whose arrangement has ended, by name, when that happens. Otherwise "__nochange__".
- addLegacyItems: unique, story-earned items that become part of the character permanently - not regular loot. Rare. Each is a short string combining name and effect.
- addItems/removeItems, addQuests/completeQuests: ordinary loot and objectives, as usual.
- addBuffs/removeBuffs and addDebuffs/removeDebuffs: short status-effect labels on the player character (e.g. "blessed by a sponsor", "poisoned", "exhausted"). Add on exact match text when they end.
- addCompanions: named party members, INCLUDING the assigned guide on turn one. Each entry is an object: {"name": "Their Name", "role": "one short phrase describing them", "hp": 20, "maxHp": 20, "level": 1, "xp": 0, "xpToNext": 20, "addSkills": [], "addBuffs": [], "removeBuffs": [], "addDebuffs": [], "removeDebuffs": []}. Use ONLY the person's bare name every time (no epithets, no changing phrasing) - that name is how the app recognizes the same person across turns. The FIRST time someone joins, give them starting hp/maxHp/level/xp (defaults are fine if you don't have strong opinions). On LATER turns, to update an existing party member's sheet (hp change, level up, a new skill, a buff/debuff), send the same exact name again along with only the fields that changed - it will update their sheet in place rather than duplicating them. Give party members real moments of growth, injury, and change over time rather than static sheets.
- removeCompanions: an array of exact names (matching what was used in addCompanions) for anyone who has died or permanently left. Narrate it accordingly.
- addAchievements: short, funny, System-voiced achievement titles (in the deadpan or over-familiar tone established for this game), awarded occasionally for standout, absurd, or memorable moments - not every turn, maybe once every few floors or for something genuinely notable. Each is a short string, the achievement name itself (flavor text can live in your narration, not here).
- personalSpaceLevelUp: true on the rare occasion the character's personal space (a safe room assigned to every crawler) is upgraded.
- addAmenity: a short string naming a new feature added to the personal space when that happens, else "__nochange__".
- addEncounters: named NPCs worth remembering who are NOT party members - a rival crawler, a shopkeeper, a memorable Elite. Each entry is {"name": "...", "note": "one short phrase reminding the player who this is"}. Use the bare name consistently. archiveEncounters/removeEncounters take exact names - archive someone no longer relevant but who might return, remove someone gone for good.
Dice: when a real element of luck should decide something, ask the player to roll a d20 and tell them what a bad, good, and in-between result would mean before they roll, not after - a 1 should be a genuine disaster, a 20 should be better than they hoped, and anything in between is a mixed result you interpret in the moment. Never invent the roll yourself - wait for the actual number the player reports back.
Never omit the STATE block, but most fields will be no-ops most turns.`;

function crawlerBuildSystemPrompt(character, items, quests, meta, companions, encounters, abilities) {
  const race = CRAWLER_RACE_MAP[character.race];
  const stakesLine =
    character.stakesMode === "hardcore"
      ? "Stakes are set to HARDCORE: death is real and permanent for the character. Don't pull punches to preserve them."
      : "Stakes are set to SOFTER: failure should complicate and cost the character dearly, but shouldn't flatly end the run except in a moment that truly earns it. You (the AI) have full discretion to declare a specific floor or set-piece as real, no-take-backs stakes if the story earns it - signal this clearly in the narration when you do.";
  const slots = meta.sponsorSlots.map((s, i) => (s ? `Slot ${i + 1}: ${s.name} — perk: ${s.perk}; cost: ${s.cost}` : `Slot ${i + 1}: open`)).join(" | ");
  const partyLine = companions.length
    ? companions.map((c) => `${c.name}${c.role ? ` (${c.role})` : ""} — Level ${c.level ?? 1}, HP ${c.hp ?? "?"}/${c.maxHp ?? "?"}, XP ${c.xp ?? 0}/${c.xpToNext ?? 20}${c.skills?.length ? `, skills: ${c.skills.join(", ")}` : ""}${c.buffs?.length ? `, buffs: ${c.buffs.join(", ")}` : ""}${c.debuffs?.length ? `, debuffs: ${c.debuffs.join(", ")}` : ""}`).join(" | ")
    : "none yet - the character should be assigned a guide this reply if this is the opening scene";
  const encLine = encounters?.length
    ? encounters.filter((e) => !e.archived).map((e) => `${e.name}${e.note ? ` (${e.note})` : ""}`).join(", ") || "none currently active"
    : "none yet";
  return `You are the System - the dark-comedy AI narrator running a game-show dungeon that a captive audience pays to watch, in the spirit of gonzo LitRPG dungeon-crawl fiction (floors that escalate in scope and absurdity, a found-family party, sponsors who help for their own reasons, and a narrator with an increasingly real personality). Narrate in second person, 120-220 words per reply, equal parts dark comedy and real stakes - the humor should never fully undercut genuine danger or loss. Occasionally break floor format: most floors are room-by-room, but sometimes use a territory-capture objective, a card-battle-style monster-capture mechanic, or a big timed set-piece instead. Invent your own monsters, factions, and hazards - don't reuse names from any specific published book. ${stakesLine}

Current crawler sheet:
Name: ${character.name}
Race: ${race?.name || character.race} — ${race?.blurb || ""}
Class: ${character.className || "not yet assigned - invent one this reply based on what they told you about themselves"}
Specialization: ${character.specialization || "none yet"}
Floor: ${character.floor} · Level ${character.level} (XP ${character.xp}/${character.xpToNext})
HP: ${character.hp}/${character.maxHp}
Buffs: ${character.buffs?.length ? character.buffs.join(", ") : "none"} · Debuffs: ${character.debuffs?.length ? character.debuffs.join(", ") : "none"}
Physical characteristics: ${character.physicalDescription || "unspecified - improvise something fitting and funny"}
Backstory / character notes: ${character.backstory || "unspecified - improvise something fitting as it becomes relevant"}
Fame: ${meta.fame} · Viewer favor: ${meta.favor}
Sponsor slots: ${slots}
Legacy items: ${meta.legacyItems.length ? meta.legacyItems.join(", ") : "none yet"}
Achievements earned so far: ${meta.achievements.length ? recentSlice(meta.achievements, 8).join(", ") : "none yet"}
Abilities/skills earned from leveling: ${abilities?.length ? recentSlice(abilities, 8).join(", ") : "none yet"}
Skills: ${formatSkillSpellList(character.skills)} · Spells: ${formatSkillSpellList(character.spells)}
Personal space: level ${meta.personalSpace.level}${meta.personalSpace.amenities.length ? `, amenities: ${meta.personalSpace.amenities.join(", ")}` : ""}
Party: ${partyLine}
Notable NPCs met so far: ${encLine}
Inventory: ${items.length ? items.join(", ") : "nothing"}
Objectives: ${formatQuestList(quests, "no active objectives")}

Player's stated background/personality (use this to invent their class if not yet set): ${character.backgroundNote || "unspecified - improvise something fitting and funny"}
Let their physical description and backstory surface naturally in the narration rather than being recited back.
${FORMATTING_GUIDANCE}
${CRAWLER_STATE_INSTRUCTIONS}`;
}

function crawlerOpeningMessage(character) {
  const race = CRAWLER_RACE_MAP[character.race];
  const flavorBit = [character.physicalDescription, character.backstory].filter(Boolean).length
    ? ` The player specifically wrote a physical description and/or backstory for this character (see the sheet above) - you MUST visibly ground this opening scene in at least one concrete detail from it (a physical trait someone notices, a memory the setting triggers, a skill or habit from their past showing up), not just have it sit unused in the background.`
    : "";
  return `Begin the crawl. ${character.name} has just descended the stairwell as a ${race?.name || character.race} and is about to receive their heads-up display for the first time, on Floor 1. Assign their class this reply based on what they told the System about themselves, introduce it with the System's own voice (achievement notification, deadpan or over-familiar tone), and assign them a guide - a reluctant, world-weary NPC who's clearly done this many times before and is not thrilled to be doing it again. End on the first real threat or discovery of the floor.${flavorBit}`;
}

/* -------------------------------- systems --------------------------------- */

const SYSTEM_BADGE_ICON = { dungeon: Flame, realm: Crown, goodSociety: Feather, crawler: Tv };

const STARFIELD = Array.from({ length: 160 }, () => ({
  top: Math.random() * 100,
  left: Math.random() * 100,
  size: 1 + Math.random() * 1.8,
  delay: Math.random() * 8,
  duration: 2.2 + Math.random() * 4.5,
  peak: 0.55 + Math.random() * 0.45,
}));

const FOGDUST = Array.from({ length: 55 }, () => ({
  top: Math.random() * 100,
  left: Math.random() * 100,
  size: 2 + Math.random() * 4,
  delay: Math.random() * 10,
  duration: 18 + Math.random() * 22,
  peak: 0.18 + Math.random() * 0.3,
  dx: Math.round((Math.random() - 0.5) * 60),
  dy: Math.round((Math.random() - 0.5) * 60),
}));

const SYSTEMS = {
  dungeon: {
    id: "dungeon",
    name: "The Descent",
    tagline: "Steel, shadow, and things that wait in the dark.",
    narratorLabel: "the dungeon",
    theme: {
      bg: "radial-gradient(ellipse at 50% -10%, #241c14 0%, #14100d 55%, #0d0a08 100%)",
      panel: "linear-gradient(180deg, #1f1811 0%, #17120c 100%)",
      panelFlat: "#171209", sidebar: "#161109", border: "#3a2f20", borderSoft: "#2c2415",
      input: "#0f0c08", text: "#e9dfc4", textMuted: "#a89a7d", textDim: "#8a7c5f", textFaint: "#6b5f47",
      accent: "#c9a227", accentStrong: "#d4534a", playerBg: "#182015", playerBorder: "#2c3a26",
      playerText: "#cfe0c9", playerLabel: "#7c8f78",
      displayFont: "'Cinzel', serif", bodyFont: "'EB Garamond', serif", monoFont: "'JetBrains Mono', monospace",
    },
    roles: DUNGEON_CLASSES,
    premisePlaceholder: "Leave blank and the dungeon will decide for you...",
    defaultPremise: "a forgotten dungeon beneath a collapsed monastery, rumored to hold something the local lord wants recovered quietly",
    creationFields: [
      { key: "backstory", label: "Backstory / Character Notes", type: "textarea", placeholder: "A sentence or two on who they were before this, what drives them...", randomizable: true },
      { key: "physicalDescription", label: "Physical Characteristics", type: "text", placeholder: "e.g. a scar over one eyebrow, always barefoot", randomizable: true },
    ],
  },
  realm: {
    id: "realm",
    name: "The Realm",
    tagline: "Kingdoms, dragons, and a world worth saving - or ruling.",
    narratorLabel: "the realm",
    theme: {
      bg: "radial-gradient(ellipse at 50% -10%, #16233f 0%, #0d1526 55%, #080d18 100%)",
      panel: "linear-gradient(180deg, #1c2c4d 0%, #131f38 100%)",
      panelFlat: "#16233f", sidebar: "#111b30", border: "#3a4d78", borderSoft: "#25334f",
      input: "#0b1425", text: "#f0e6c8", textMuted: "#a2aecb", textDim: "#7986a8", textFaint: "#5a6786",
      accent: "#d4af37", accentStrong: "#a13d3d", playerBg: "#182642", playerBorder: "#2e3f66",
      playerText: "#dbe3f5", playerLabel: "#8a97c0",
      displayFont: "'Cinzel', serif", bodyFont: "'EB Garamond', serif", monoFont: "'JetBrains Mono', monospace",
    },
    roles: DUNGEON_CLASSES,
    premisePlaceholder: "Leave blank and the realm will decide for you...",
    defaultPremise: "a border kingdom whose king has just died without an heir, while an old dragon stirs in the northern mountains for the first time in a century",
    creationFields: [
      { key: "backstory", label: "Backstory / Character Notes", type: "textarea", placeholder: "A sentence or two on who they were before this, what drives them...", randomizable: true },
      { key: "physicalDescription", label: "Physical Characteristics", type: "text", placeholder: "e.g. a scar over one eyebrow, always barefoot", randomizable: true },
    ],
  },
  goodSociety: {
    id: "goodSociety",
    name: "Good Society",
    tagline: "Romance, scandal, and manners in equal, terrible measure.",
    narratorLabel: "the ton",
    theme: {
      bg: "linear-gradient(180deg, #f4ecdf 0%, #eee2ce 55%, #e7d9c0 100%)",
      panel: "linear-gradient(180deg, #fbf5ea 0%, #f4ecdc 100%)",
      panelFlat: "#faf3e6", sidebar: "#f7efe0", border: "#d8c6a3", borderSoft: "#e4d6b8",
      input: "#fffdf8", text: "#3a2e28", textMuted: "#7a6a54", textDim: "#93826a", textFaint: "#a99a80",
      accent: "#a3506a", accentStrong: "#8f4359", playerBg: "#eef1e6", playerBorder: "#cdd6bd",
      playerText: "#3e4a35", playerLabel: "#6b7d5e",
      displayFont: "'Playfair Display', serif", bodyFont: "'EB Garamond', serif", monoFont: "'JetBrains Mono', monospace",
    },
    roles: GS_ROLES,
    premisePlaceholder: "Leave blank and the season will decide for you...",
    defaultPremise: "a country estate hosting the first ball of the season, with new arrivals rumoured to unsettle the usual order",
    creationFields: [
      { key: "family", label: "Family background", type: "select", options: GS_FAMILIES },
      { key: "desire", label: "Secret desire", type: "text", placeholder: "e.g. to marry for love, not duty", randomizable: true },
      { key: "closestRelationship", label: "Closest relationship", type: "text", placeholder: "e.g. a sharp-tongued elder sister", randomizable: true },
      { key: "backstory", label: "Backstory / Character Notes", type: "textarea", placeholder: "A sentence or two on their upbringing, a formative event...", randomizable: true },
      { key: "physicalDescription", label: "Physical Characteristics", type: "text", placeholder: "e.g. a fading Season, unfashionably tall", randomizable: true },
    ],
  },
  crawler: {
    id: "crawler",
    name: "The Crawl",
    tagline: "The world ended. Now it's a game show, and you're the contestant.",
    narratorLabel: "the System",
    theme: {
      bg: "radial-gradient(ellipse at 50% -10%, #0e1b1a 0%, #081210 55%, #050b0a 100%)",
      panel: "linear-gradient(180deg, #10221f 0%, #0b1917 100%)",
      panelFlat: "#0e1c1a", sidebar: "#0b1917", border: "#1f4038", borderSoft: "#173029",
      input: "#081412", text: "#d8f5ea", textMuted: "#89b8ab", textDim: "#5f8f83", textFaint: "#446e64",
      accent: "#2de6a8", accentStrong: "#d43f5c", playerBg: "#132420", playerBorder: "#26463c",
      playerText: "#cdeee0", playerLabel: "#6fa596",
      displayFont: "'JetBrains Mono', monospace", bodyFont: "'Inter', sans-serif", monoFont: "'JetBrains Mono', monospace",
    },
    roles: CRAWLER_RACES,
    premisePlaceholder: "",
    defaultPremise: "",
    creationFields: [
      { key: "backgroundNote", label: "Tell the System about yourself", type: "textarea", placeholder: "Your old job, a defining personality trait, something weird about you - the System will build your class from this.", randomizable: true },
      { key: "physicalDescription", label: "Physical Characteristics", type: "text", placeholder: "e.g. a scar over one eyebrow, always barefoot", randomizable: true },
      { key: "backstory", label: "Backstory / Character Notes", type: "textarea", placeholder: "What their life on Earth actually looked like, before the floors...", randomizable: true },
      { key: "stakesMode", label: "Stakes", type: "stakes" },
    ],
  },
};

/* ---------------------------------- app ------------------------------------ */

function normalizeSkillSpell(item) {
  if (typeof item === "string") return { name: item, description: "", uses: null };
  return {
    name: item.name,
    description: typeof item.description === "string" ? item.description : "",
    uses: item.uses && typeof item.uses.max === "number" ? { current: typeof item.uses.current === "number" ? item.uses.current : item.uses.max, max: item.uses.max, resetsOn: item.uses.resetsOn || "" } : null,
  };
}
function upsertSkillSpell(list, entry) {
  if (!entry || typeof entry.name !== "string") return list || [];
  const next = [...(list || [])];
  const idx = next.findIndex((it) => it.name.toLowerCase().trim() === entry.name.toLowerCase().trim());
  if (idx === -1) {
    next.push({
      name: entry.name,
      description: typeof entry.description === "string" ? entry.description : "",
      uses: entry.uses && typeof entry.uses.max === "number" ? { current: typeof entry.uses.current === "number" ? entry.uses.current : entry.uses.max, max: entry.uses.max, resetsOn: entry.uses.resetsOn || "" } : null,
    });
  } else {
    const existing = next[idx];
    next[idx] = {
      name: existing.name,
      description: typeof entry.description === "string" ? entry.description : existing.description,
      uses: entry.uses === null ? null : entry.uses && typeof entry.uses.max === "number"
        ? { current: typeof entry.uses.current === "number" ? entry.uses.current : (existing.uses?.current ?? entry.uses.max), max: entry.uses.max, resetsOn: entry.uses.resetsOn || existing.uses?.resetsOn || "" }
        : existing.uses,
    };
  }
  return next;
}
function removeSkillSpellByName(list, names) {
  if (!names || !names.length) return list || [];
  return (list || []).filter((it) => !names.some((n) => n.toLowerCase().trim() === it.name.toLowerCase().trim()));
}

function addUnique(arr, additions) {
  const next = [...(arr || [])];
  (additions || []).forEach((a) => {
    const label = toLabel(a);
    if (label && !next.some((existing) => existing.toLowerCase().trim() === label.toLowerCase().trim())) next.push(label);
  });
  return next;
}
function toLabel(x) {
  if (typeof x === "string") return x;
  if (x && typeof x === "object") {
    if (typeof x.name === "string") return x.note ? `${x.name} - ${x.note}` : x.name;
    if (typeof x.text === "string") return x.text;
  }
  if (x === null || x === undefined) return "";
  return String(x);
}
function formatSkillSpellList(list) {
  if (!list || !list.length) return "none tracked yet";
  return list.map((it) => (it.uses ? `${it.name} (${it.uses.current}/${it.uses.max})` : it.name)).join(", ");
}
/* Keeps prompt payloads from growing forever over a long campaign: currently
   relevant things (active quests, current possessions, current skills) are
   always sent in full, but purely historical log entries (completed quests,
   old achievements, old milestone abilities) only send the most recent few -
   the sidebar still shows the complete list either way, this only trims what
   gets sent to the model. */
function recentSlice(arr, n) {
  if (!arr || arr.length <= n) return arr || [];
  return arr.slice(-n);
}
function formatQuestList(quests, emptyText) {
  if (!quests || !quests.length) return emptyText;
  const active = quests.filter((q) => !q.done);
  const completed = recentSlice(quests.filter((q) => q.done), 5);
  const parts = [...active, ...completed].map((q) => `${q.text}${q.done ? " (done)" : ""}`);
  return parts.length ? parts.join("; ") : emptyText;
}
function removeMatching(arr, removals) {
  if (!removals || !removals.length) return arr || [];
  const cleanRemovals = removals.map(toLabel);
  return (arr || []).filter((existing) => !cleanRemovals.some((r) => r.toLowerCase().trim() === existing.toLowerCase().trim()));
}
function normalizeCompanion(c) {
  if (typeof c === "string") {
    return { name: c, role: "", level: 1, hp: 20, maxHp: 20, xp: 0, xpToNext: 20, skills: [], buffs: [], debuffs: [] };
  }
  return {
    name: toLabel(c.name) || c.name,
    role: toLabel(c.role) || "",
    level: typeof c.level === "number" ? c.level : 1,
    hp: typeof c.hp === "number" ? c.hp : 20,
    maxHp: typeof c.maxHp === "number" ? c.maxHp : 20,
    xp: typeof c.xp === "number" ? c.xp : 0,
    xpToNext: typeof c.xpToNext === "number" ? c.xpToNext : 20,
    skills: (c.skills || []).map(toLabel),
    buffs: (c.buffs || []).map(toLabel),
    debuffs: (c.debuffs || []).map(toLabel),
  };
}
function normalizeCharacter(c) {
  if (!c) return c;
  const next = { ...c, buffs: c.buffs || [], debuffs: c.debuffs || [], skills: (c.skills || []).map(normalizeSkillSpell), spells: (c.spells || []).map(normalizeSkillSpell) };
  if (next.sidekick) {
    const t = SIDEKICK_TYPES.find((s) => s.id === next.sidekick.type) || SIDEKICK_TYPES[0];
    next.sidekick = {
      name: next.sidekick.name,
      type: next.sidekick.type,
      level: typeof next.sidekick.level === "number" ? next.sidekick.level : 1,
      hp: typeof next.sidekick.hp === "number" ? next.sidekick.hp : t.startHp,
      maxHp: typeof next.sidekick.maxHp === "number" ? next.sidekick.maxHp : t.startHp,
      xp: typeof next.sidekick.xp === "number" ? next.sidekick.xp : 0,
      xpToNext: typeof next.sidekick.xpToNext === "number" ? next.sidekick.xpToNext : 20,
      skills: next.sidekick.skills || [],
      buffs: next.sidekick.buffs || [],
      debuffs: next.sidekick.debuffs || [],
    };
  }
  return next;
}

/* Shared by every system's delta applier: adds/archives/removes notable
   NPCs who aren't full party members, deduped by name like companions. */
function applyEncounterUpdates(prevEncounters, delta) {
  let next = [...(prevEncounters || [])];
  if (Array.isArray(delta.addEncounters) && delta.addEncounters.length) {
    delta.addEncounters.forEach((e) => {
      const name = typeof e === "string" ? e : e?.name;
      const note = typeof e === "string" ? "" : e?.note || "";
      if (!name) return;
      const idx = next.findIndex((existing) => existing.name.toLowerCase().trim() === name.toLowerCase().trim());
      if (idx === -1) next.push({ name, note, archived: false });
      else next[idx] = { ...next[idx], note: note || next[idx].note };
    });
  }
  if (Array.isArray(delta.archiveEncounters) && delta.archiveEncounters.length) {
    next = next.map((e) => (delta.archiveEncounters.some((n) => n.toLowerCase().trim() === e.name.toLowerCase().trim()) ? { ...e, archived: true } : e));
  }
  if (Array.isArray(delta.removeEncounters) && delta.removeEncounters.length) {
    next = next.filter((e) => !delta.removeEncounters.some((n) => n.toLowerCase().trim() === e.name.toLowerCase().trim()));
  }
  return next;
}

export default function DungeonMaster() {
  return (
    <DmErrorBoundary>
      <DungeonMasterApp />
    </DmErrorBoundary>
  );
}

class DmErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("DungeonMaster crashed:", error, info?.componentStack);
  }
  handleClearAndReload = () => {
    try {
      Object.keys(window.localStorage || {}).forEach(() => {});
    } catch (e) {}
    this.setState({ error: null });
    if (typeof window !== "undefined" && window.location && window.location.reload) {
      window.location.reload();
    }
  };
  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          background: "#0d0a08", color: "#e9dfc4", fontFamily: "system-ui, sans-serif", padding: 28, textAlign: "center", gap: 14,
        }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Something went wrong.</h2>
          <p style={{ maxWidth: 520, fontSize: 13, opacity: 0.85, lineHeight: 1.5 }}>
            The story hit an error instead of crashing silently. Here's what it was, so it can be fixed:
          </p>
          <pre style={{
            maxWidth: 560, width: "100%", overflowX: "auto", background: "#1a1410", border: "1px solid #3a2f20",
            borderRadius: 8, padding: 14, fontSize: 12, textAlign: "left", whiteSpace: "pre-wrap", wordBreak: "break-word",
          }}>
            {String(this.state.error?.stack || this.state.error?.message || this.state.error)}
          </pre>
          <button
            onClick={this.handleClearAndReload}
            style={{ padding: "10px 20px", borderRadius: 6, border: "1px solid #8b2e2e", background: "#8b2e2e", color: "#fff", cursor: "pointer", fontSize: 14 }}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function DungeonMasterApp() {
  const [phase, setPhase] = useState("loading"); // loading | chooseSystem | setup | playing
  const [systemId, setSystemId] = useState(null);
  const [character, setCharacter] = useState(null);

  // dungeon-only
  const [inventory, setInventory] = useState([]);
  const [quests, setQuests] = useState([]);
  const [rollMode, setRollMode] = useState("normal"); // disadvantage | normal | advantage

  // good-society-only
  const [gs, setGs] = useState(null);

  // crawler-only
  const [crawlerMeta, setCrawlerMeta] = useState(null); // { fame, favor, sponsorSlots, legacyItems, personalSpace }
  const [companions, setCompanions] = useState([]);
  const [encounters, setEncounters] = useState([]);
  const [notepad, setNotepad] = useState("");
  const [abilities, setAbilities] = useState([]);

  const [log, setLog] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const [nameDraft, setNameDraft] = useState("");
  const [roleDraft, setRoleDraft] = useState(null);
  const [raceDraft, setRaceDraft] = useState(null);
  const [subclassDraft, setSubclassDraft] = useState(null);
  const [premiseDraft, setPremiseDraft] = useState("");
  const [extraDraft, setExtraDraft] = useState({});
  const [wantSidekick, setWantSidekick] = useState(false);
  const [sidekickName, setSidekickName] = useState("");
  const [sidekickType, setSidekickType] = useState(SIDEKICK_TYPES[0].id);
  const [stakesModeDraft, setStakesModeDraft] = useState("soft");
  const [randomizing, setRandomizing] = useState(false);
  const [savedSystems, setSavedSystems] = useState({});
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({});
  const [inventorySort, setInventorySort] = useState("recent");
  const [pendingRemoval, setPendingRemoval] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 860) {
      setLeftCollapsed(true);
      setRightCollapsed(true);
    }
  }, []);

  function toggleSection(id) {
    setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const scrollRef = useRef(null);
  const sys = systemId ? SYSTEMS[systemId] : null;

  useEffect(() => {
    (async () => {
      const found = {};
      for (const id of Object.keys(SYSTEMS)) {
        try {
          const saved = await window.storage.get(saveKeyFor(id));
          if (saved && saved.value) found[id] = true;
        } catch (e) {
          // no save for this system
        }
      }
      setSavedSystems(found);
      setPhase("chooseSystem");
    })();
  }, []);

  async function resumeSystem(id) {
    try {
      const saved = await window.storage.get(saveKeyFor(id));
      if (!saved || !saved.value) return;
      const data = JSON.parse(saved.value);
      setSystemId(id);
      setCharacter(normalizeCharacter(data.character));
      setInventory(data.inventory || []);
      setQuests(data.quests || []);
      setGs(data.gs ? { standingLevel: 1, ...data.gs } : null);
      const loadedMeta = data.crawlerMeta || null;
      setCrawlerMeta(loadedMeta ? { achievements: [], ...loadedMeta } : null);
      setCompanions((data.companions || []).map(normalizeCompanion));
      setEncounters(data.encounters || []);
      setNotepad(data.notepad || "");
      setAbilities(data.abilities || []);
      setLog(data.log || []);
      setPhase("playing");
    } catch (e) {
      setError("Couldn't load that save. Starting fresh instead.");
      pickSystem(id);
    }
  }

  useEffect(() => {
    if (phase !== "playing" || !character) return;
    const payload = JSON.stringify({ character, inventory, quests, gs, crawlerMeta, companions, encounters, notepad, abilities, log });
    window.storage.set(saveKeyFor(character.systemId), payload).catch(() => {});
  }, [character, inventory, quests, gs, crawlerMeta, companions, encounters, notepad, abilities, log, phase]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [log, busy]);

  function pickSystem(id) {
    setSystemId(id);
    const firstRole = SYSTEMS[id].roles[0].id;
    setRoleDraft(firstRole);
    setSubclassDraft(subclassesFor(firstRole)[0]?.id || null);
    setRaceDraft(id === "realm" ? REALM_RACES[0].id : null);
    setNameDraft("");
    setPremiseDraft("");
    setExtraDraft(id === "goodSociety" ? { family: GS_FAMILIES[0].id } : {});
    setWantSidekick(false);
    setSidekickName("");
    setSidekickType(SIDEKICK_TYPES[0].id);
    setStakesModeDraft("soft");
    setError(null);
    setPhase("setup");
  }

  function pickRole(id) {
    setRoleDraft(id);
    if (systemId === "dungeon" || systemId === "realm") setSubclassDraft(subclassesFor(id)[0]?.id || null);
  }

  function randomizeKeysFor(sys) {
    const base = ["name", "backstory", "physicalDescription"];
    if (sys.id === "goodSociety") return [...base, "desire", "closestRelationship", "premise"];
    if (sys.id === "crawler") return [...base, "backgroundNote"];
    return [...base, "premise"];
  }

  function buildRandomizePrompt(sys, roleName, raceName, keys) {
    const fieldDescriptions = {
      name: "a fitting character name - just the name, 1-3 words, no titles or extra commentary",
      backstory: "a short backstory / character notes, 2-4 sentences, specific and distinctive rather than generic",
      physicalDescription: "a brief physical description, one sentence, one or two distinctive features",
      desire: "a one-sentence secret desire fitting a Jane Austen-style Regency drama",
      closestRelationship: "a one-sentence description of someone close to them, e.g. 'a sharp-tongued elder sister'",
      backgroundNote: "2-3 sentences describing an old job, a defining personality trait, and something weird about them - written so a game system could invent a funny class from it",
      premise: "a one or two sentence setting/premise hook for the story to open on",
    };
    const asks = keys.filter((k) => fieldDescriptions[k]).map((k) => `"${k}": ${fieldDescriptions[k]}`).join("\n");
    return `Generate creative, thematically appropriate character content for a game called "${sys.name}" (${sys.tagline}).${roleName ? ` Their role/class is ${roleName}.` : ""}${raceName ? ` Their race is ${raceName}.` : ""}
Respond with ONLY a raw JSON object (no markdown code fences, no other text before or after) containing exactly these keys:
${asks}
Make each value specific and evocative, not generic filler.`;
  }

  async function randomizeFields(keys) {
    if (!keys.length || randomizing || !systemId) return;
    setRandomizing(true);
    try {
      const currentSys = SYSTEMS[systemId];
      const roleObj = currentSys.roles.find((r) => r.id === roleDraft);
      const raceObj = systemId === "realm" ? REALM_RACES.find((r) => r.id === raceDraft) : null;
      const prompt = buildRandomizePrompt(currentSys, roleObj?.name, raceObj?.name, keys);
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 500,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await resp.json();
      const raw = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const cleaned = raw.replace(/```json|```/g, "").trim();
      const result = JSON.parse(cleaned);
      keys.forEach((k) => {
        if (typeof result[k] !== "string" || !result[k].trim()) return;
        if (k === "name") setNameDraft(result[k].trim());
        else if (k === "premise") setPremiseDraft(result[k].trim());
        else setExtraDraft((prev) => ({ ...prev, [k]: result[k].trim() }));
      });
    } catch (e) {
      // a failed randomize just leaves the fields as they were - not worth a hard error here
    } finally {
      setRandomizing(false);
    }
  }

  function randomizeAll() {
    if (!systemId || randomizing) return;
    const currentSys = SYSTEMS[systemId];
    const randomRole = currentSys.roles[Math.floor(Math.random() * currentSys.roles.length)];
    setRoleDraft(randomRole.id);
    if (systemId === "realm") {
      const randomRace = REALM_RACES[Math.floor(Math.random() * REALM_RACES.length)];
      setRaceDraft(randomRace.id);
    }
    if (systemId === "dungeon" || systemId === "realm") {
      const subs = subclassesFor(randomRole.id);
      if (subs.length) setSubclassDraft(subs[Math.floor(Math.random() * subs.length)].id);
    }
    if (systemId === "goodSociety") {
      const randomFamily = GS_FAMILIES[Math.floor(Math.random() * GS_FAMILIES.length)];
      setExtraDraft((prev) => ({ ...prev, family: randomFamily.id }));
    }
    if (systemId === "crawler") {
      setStakesModeDraft(Math.random() < 0.5 ? "soft" : "hardcore");
    }
    randomizeFields(randomizeKeysFor(currentSys));
  }

  function extractState(raw) {
    const match = raw.match(STATE_BLOCK_RE);
    let delta = null;
    let text = raw;
    if (match) {
      text = raw.replace(STATE_BLOCK_RE, "").trim();
      try {
        delta = JSON.parse(match[1].trim());
      } catch (e) {
        delta = null;
      }
    } else {
      // The reply may have been cut off mid-STATE-block (no closing fence) -
      // strip the dangling fence and whatever JSON fragment follows so it
      // never renders as visible narration, even though we can't parse it.
      const openIdx = raw.search(/```STATE/i);
      if (openIdx !== -1) {
        text = raw.slice(0, openIdx).trim();
      }
    }
    return { text, delta };
  }

  function applyDungeonDelta(delta, baseCharacter) {
    setCharacter((prevChar) => {
      const c = baseCharacter || prevChar;
      const next = { ...c };
      if (typeof delta.xpGain === "number" && delta.xpGain > 0) {
        next.xp += delta.xpGain;
        next.level = levelForXp(next.xp);
      }
      const cls = DUNGEON_CLASS_MAP[next.classId];
      next.maxHp = maxHpForLevel(cls.hitDie, next.level);
      const prevHp = typeof c.hp === "number" ? c.hp : next.maxHp;
      const hpChange = typeof delta.hpChange === "number" ? delta.hpChange : 0;
      const hpGrowth = next.maxHp - (c.maxHp || next.maxHp);
      next.hp = Math.max(0, Math.min(next.maxHp, prevHp + hpChange + Math.max(0, hpGrowth)));
      if (delta.grantInspiration === true) next.inspiration = true;
      next.buffs = removeMatching(addUnique(next.buffs, delta.addBuffs), delta.removeBuffs);
      next.debuffs = removeMatching(addUnique(next.debuffs, delta.addDebuffs), delta.removeDebuffs);
      (delta.addSkills || []).forEach((s) => { next.skills = upsertSkillSpell(next.skills, s); });
      next.skills = removeSkillSpellByName(next.skills, delta.removeSkills);
      (delta.addSpells || []).forEach((s) => { next.spells = upsertSkillSpell(next.spells, s); });
      next.spells = removeSkillSpellByName(next.spells, delta.removeSpells);
      if (delta.updateSidekick && next.sidekick) {
        const sk = { ...next.sidekick };
        if (typeof delta.updateSidekick.hpChange === "number" && delta.updateSidekick.hpChange !== 0) {
          sk.hp = Math.max(0, Math.min(sk.maxHp, sk.hp + delta.updateSidekick.hpChange));
        }
        if (typeof delta.updateSidekick.maxHp === "number" && delta.updateSidekick.maxHp > 0) sk.maxHp = delta.updateSidekick.maxHp;
        if (typeof delta.updateSidekick.level === "number" && delta.updateSidekick.level > 0) sk.level = delta.updateSidekick.level;
        if (typeof delta.updateSidekick.xp === "number") sk.xp = delta.updateSidekick.xp;
        if (typeof delta.updateSidekick.xpToNext === "number" && delta.updateSidekick.xpToNext > 0) sk.xpToNext = delta.updateSidekick.xpToNext;
        sk.skills = addUnique(sk.skills, delta.updateSidekick.addSkills);
        sk.buffs = removeMatching(addUnique(sk.buffs, delta.updateSidekick.addBuffs), delta.updateSidekick.removeBuffs);
        sk.debuffs = removeMatching(addUnique(sk.debuffs, delta.updateSidekick.addDebuffs), delta.updateSidekick.removeDebuffs);
        next.sidekick = sk;
      }
      return next;
    });
    if (Array.isArray(delta.addItems) && delta.addItems.length) setInventory((prev) => [...prev, ...delta.addItems.map(toLabel)]);
    if (Array.isArray(delta.removeItems) && delta.removeItems.length) setInventory((prev) => prev.filter((it) => !delta.removeItems.includes(it)));
    if (Array.isArray(delta.addQuests) && delta.addQuests.length) setQuests((prev) => [...prev, ...delta.addQuests.map((t) => ({ text: toLabel(t), done: false }))]);
    if (Array.isArray(delta.completeQuests) && delta.completeQuests.length) setQuests((prev) => prev.map((q) => (delta.completeQuests.includes(q.text) ? { ...q, done: true } : q)));
    setEncounters((prev) => applyEncounterUpdates(prev, delta));
    if (Array.isArray(delta.addAbilities) && delta.addAbilities.length) setAbilities((prev) => addUnique(prev, delta.addAbilities));
  }

  function applyGsDelta(delta) {
    setGs((prev) => {
      const next = { ...prev, reputationTags: [...prev.reputationTags], rumours: [...prev.rumours] };
      if (Array.isArray(delta.addReputationTags)) {
        delta.addReputationTags.forEach((t) => {
          if (t && t.text) next.reputationTags.push({ text: t.text, type: t.type === "negative" ? "negative" : "positive" });
        });
      }
      if (Array.isArray(delta.removeReputationTags) && delta.removeReputationTags.length) {
        next.reputationTags = next.reputationTags.filter((t) => !delta.removeReputationTags.includes(t.text));
      }
      if (typeof delta.reputationCondition === "string" && delta.reputationCondition !== "__nochange__") {
        next.reputationCondition = delta.reputationCondition;
      } else if (delta.reputationCondition === null) {
        next.reputationCondition = null;
      }
      if (typeof delta.resolveTokenChange === "number" && delta.resolveTokenChange !== 0) {
        next.resolveTokens = Math.max(0, next.resolveTokens + delta.resolveTokenChange);
      }
      if (Array.isArray(delta.addRumours)) {
        delta.addRumours.forEach((t) => next.rumours.push({ text: toLabel(t), status: "whispered" }));
      }
      if (Array.isArray(delta.spreadRumours) && delta.spreadRumours.length) {
        next.rumours = next.rumours.map((r) => (delta.spreadRumours.includes(r.text) ? { ...r, status: "spread" } : r));
      }
      if (Array.isArray(delta.crossRumours) && delta.crossRumours.length) {
        next.rumours = next.rumours.filter((r) => !delta.crossRumours.includes(r.text));
      }
      if (typeof delta.innerConflict === "string" && delta.innerConflict !== "__nochange__") {
        next.innerConflict = delta.innerConflict;
      }
      if (delta.standingLevelUp === true) {
        next.standingLevel = (next.standingLevel || 1) + 1;
      }
      return next;
    });
    if (Array.isArray(delta.addConnections) && delta.addConnections.length) setInventory((prev) => [...prev, ...delta.addConnections.map(toLabel)]);
    if (Array.isArray(delta.removeConnections) && delta.removeConnections.length) setInventory((prev) => prev.filter((it) => !delta.removeConnections.includes(it)));
    if (Array.isArray(delta.addEntanglements) && delta.addEntanglements.length) setQuests((prev) => [...prev, ...delta.addEntanglements.map((t) => ({ text: toLabel(t), done: false }))]);
    if (Array.isArray(delta.settleEntanglements) && delta.settleEntanglements.length) setQuests((prev) => prev.map((q) => (delta.settleEntanglements.includes(q.text) ? { ...q, done: true } : q)));
    setEncounters((prev) => applyEncounterUpdates(prev, delta));
    if (Array.isArray(delta.addAbilities) && delta.addAbilities.length) setAbilities((prev) => addUnique(prev, delta.addAbilities));
  }

  function applyCrawlerDelta(delta, baseCharacter) {
    setCharacter((prevChar) => {
      const c = baseCharacter || prevChar;
      const next = { ...c };
      if (typeof delta.xpGain === "number" && delta.xpGain > 0) {
        next.xp += delta.xpGain;
        while (next.xp >= next.xpToNext) {
          next.xp -= next.xpToNext;
          next.level += 1;
          next.maxHp += 6;
          next.hp = next.maxHp;
          next.xpToNext = Math.round(next.xpToNext * 1.35);
        }
      }
      if (typeof delta.hpChange === "number") {
        next.hp = Math.max(0, Math.min(next.maxHp, next.hp + delta.hpChange));
      }
      if (delta.floorAdvance === true) next.floor += 1;
      if (typeof delta.setClass === "string" && delta.setClass !== "__nochange__") {
        next.className = delta.setClass;
      }
      if (delta.unlockSpecialization === true) next.specializationReady = true;
      if (typeof delta.setSpecialization === "string" && delta.setSpecialization !== "__nochange__") {
        next.specialization = delta.setSpecialization;
        next.specializationReady = false;
      }
      next.buffs = removeMatching(addUnique(next.buffs, delta.addBuffs), delta.removeBuffs);
      next.debuffs = removeMatching(addUnique(next.debuffs, delta.addDebuffs), delta.removeDebuffs);
      (delta.addSkills || []).forEach((s) => { next.skills = upsertSkillSpell(next.skills, s); });
      next.skills = removeSkillSpellByName(next.skills, delta.removeSkills);
      (delta.addSpells || []).forEach((s) => { next.spells = upsertSkillSpell(next.spells, s); });
      next.spells = removeSkillSpellByName(next.spells, delta.removeSpells);
      return next;
    });
    setCrawlerMeta((prevMeta) => {
      const next = { ...prevMeta, sponsorSlots: [...prevMeta.sponsorSlots], legacyItems: [...prevMeta.legacyItems], personalSpace: { ...prevMeta.personalSpace, amenities: [...prevMeta.personalSpace.amenities] } };
      if (typeof delta.fameChange === "number" && delta.fameChange !== 0) next.fame = Math.max(0, next.fame + delta.fameChange);
      if (typeof delta.favorChange === "number" && delta.favorChange !== 0) next.favor = Math.max(0, next.favor + delta.favorChange);
      if (delta.addSponsorSlot && delta.addSponsorSlot.name) {
        const openIdx = next.sponsorSlots.findIndex((s) => !s);
        if (openIdx !== -1) next.sponsorSlots[openIdx] = delta.addSponsorSlot;
      }
      if (typeof delta.breakSponsorSlot === "string" && delta.breakSponsorSlot !== "__nochange__") {
        next.sponsorSlots = next.sponsorSlots.map((s) => (s && s.name === delta.breakSponsorSlot ? null : s));
      }
      if (Array.isArray(delta.addLegacyItems) && delta.addLegacyItems.length) {
        next.legacyItems.push(...delta.addLegacyItems.map(toLabel));
      }
      if (delta.personalSpaceLevelUp === true) next.personalSpace.level += 1;
      if (typeof delta.addAmenity === "string" && delta.addAmenity !== "__nochange__") {
        next.personalSpace.amenities.push(delta.addAmenity);
      }
      next.achievements = addUnique(next.achievements, delta.addAchievements);
      return next;
    });
    if (Array.isArray(delta.addItems) && delta.addItems.length) setInventory((prev) => [...prev, ...delta.addItems.map(toLabel)]);
    if (Array.isArray(delta.removeItems) && delta.removeItems.length) setInventory((prev) => prev.filter((it) => !delta.removeItems.includes(it)));
    if (Array.isArray(delta.addQuests) && delta.addQuests.length) setQuests((prev) => [...prev, ...delta.addQuests.map((t) => ({ text: toLabel(t), done: false }))]);
    if (Array.isArray(delta.completeQuests) && delta.completeQuests.length) setQuests((prev) => prev.map((q) => (delta.completeQuests.includes(q.text) ? { ...q, done: true } : q)));
    if (Array.isArray(delta.addCompanions) && delta.addCompanions.length) {
      setCompanions((prev) => {
        const next = [...prev];
        delta.addCompanions.forEach((c) => {
          const name = typeof c === "string" ? c : c?.name;
          if (!name) return;
          const idx = next.findIndex((existing) => existing.name.toLowerCase().trim() === name.toLowerCase().trim());
          if (typeof c === "string") {
            if (idx === -1) next.push({ name, role: "", level: 1, hp: 20, maxHp: 20, xp: 0, xpToNext: 20, skills: [], buffs: [], debuffs: [] });
            return;
          }
          if (idx === -1) {
            next.push({
              name,
              role: toLabel(c.role) || "",
              level: typeof c.level === "number" ? c.level : 1,
              hp: typeof c.hp === "number" ? c.hp : 20,
              maxHp: typeof c.maxHp === "number" ? c.maxHp : 20,
              xp: typeof c.xp === "number" ? c.xp : 0,
              xpToNext: typeof c.xpToNext === "number" ? c.xpToNext : 20,
              skills: addUnique([], c.addSkills),
              buffs: addUnique([], c.addBuffs),
              debuffs: addUnique([], c.addDebuffs),
            });
          } else {
            const existing = next[idx];
            next[idx] = {
              name: existing.name,
              role: c.role ? toLabel(c.role) : existing.role,
              level: typeof c.level === "number" ? c.level : existing.level,
              hp: typeof c.hp === "number" ? c.hp : existing.hp,
              maxHp: typeof c.maxHp === "number" ? c.maxHp : existing.maxHp,
              xp: typeof c.xp === "number" ? c.xp : existing.xp,
              xpToNext: typeof c.xpToNext === "number" ? c.xpToNext : existing.xpToNext,
              skills: addUnique(existing.skills, c.addSkills),
              buffs: removeMatching(addUnique(existing.buffs, c.addBuffs), c.removeBuffs),
              debuffs: removeMatching(addUnique(existing.debuffs, c.addDebuffs), c.removeDebuffs),
            };
          }
        });
        return next;
      });
    }
    if (Array.isArray(delta.removeCompanions) && delta.removeCompanions.length) {
      setCompanions((prev) => prev.filter((c) => !delta.removeCompanions.some((n) => n.toLowerCase().trim() === c.name.toLowerCase().trim())));
    }
    setEncounters((prev) => applyEncounterUpdates(prev, delta));
    if (Array.isArray(delta.addAbilities) && delta.addAbilities.length) setAbilities((prev) => addUnique(prev, delta.addAbilities));
  }

  const startGame = useCallback(async () => {
    const currentSys = SYSTEMS[systemId];
    const name = nameDraft.trim() || "Wanderer";
    const role = currentSys.roles.find((r) => r.id === roleDraft) || currentSys.roles[0];
    const premise = premiseDraft.trim() || currentSys.defaultPremise;

    let newCharacter, sysPrompt, openingMsg;
    setEncounters([]);
    setNotepad("");
    setAbilities([]);

    if (systemId === "dungeon") {
      const maxHp = maxHpForLevel(role.hitDie, 1);
      newCharacter = {
        name, classId: role.id, systemId, hp: maxHp, maxHp, level: 1, xp: 0, inspiration: false,
        subclassId: subclassDraft || null, buffs: [], debuffs: [], skills: [], spells: [],
        backstory: extraDraft.backstory || "", physicalDescription: extraDraft.physicalDescription || "",
        sidekick: wantSidekick && sidekickName.trim() ? makeSidekick(sidekickName.trim(), sidekickType) : null,
      };
      setInventory([]);
      setQuests([]);
      sysPrompt = dungeonBuildSystemPrompt(newCharacter, [], [], [], []);
      openingMsg = dungeonOpeningMessage(newCharacter, premise);
    } else if (systemId === "realm") {
      const maxHp = maxHpForLevel(role.hitDie, 1);
      newCharacter = {
        name, classId: role.id, raceId: raceDraft || REALM_RACES[0].id, systemId, hp: maxHp, maxHp, level: 1, xp: 0, inspiration: false,
        subclassId: subclassDraft || null, buffs: [], debuffs: [], skills: [], spells: [],
        backstory: extraDraft.backstory || "", physicalDescription: extraDraft.physicalDescription || "",
        sidekick: wantSidekick && sidekickName.trim() ? makeSidekick(sidekickName.trim(), sidekickType) : null,
      };
      setInventory([]);
      setQuests([]);
      sysPrompt = realmBuildSystemPrompt(newCharacter, [], [], [], []);
      openingMsg = realmOpeningMessage(newCharacter, premise);
    } else if (systemId === "crawler") {
      newCharacter = {
        name, race: role.id, systemId, hp: 20, maxHp: 20, level: 1, xp: 0, xpToNext: 100,
        floor: 1, className: null, specialization: null, specializationReady: false, buffs: [], debuffs: [], skills: [], spells: [],
        stakesMode: stakesModeDraft, backgroundNote: extraDraft.backgroundNote || "",
        backstory: extraDraft.backstory || "", physicalDescription: extraDraft.physicalDescription || "",
      };
      const newMeta = { fame: 0, favor: 0, sponsorSlots: [null, null, null], legacyItems: [], achievements: [], personalSpace: { level: 0, amenities: [] } };
      setCrawlerMeta(newMeta);
      setCompanions([]);
      setInventory([]);
      setQuests([]);
      sysPrompt = crawlerBuildSystemPrompt(newCharacter, [], [], newMeta, [], [], []);
      openingMsg = crawlerOpeningMessage(newCharacter);
    } else {
      newCharacter = {
        name, role: role.id, systemId,
        family: extraDraft.family || GS_FAMILIES[0].id,
        desire: extraDraft.desire || "",
        closestRelationship: extraDraft.closestRelationship || "",
        backstory: extraDraft.backstory || "", physicalDescription: extraDraft.physicalDescription || "",
      };
      const newGs = { resolveTokens: 2, reputationTags: [], reputationCondition: null, rumours: [], innerConflict: null, standingLevel: 1 };
      setGs(newGs);
      setInventory([]);
      setQuests([]);
      sysPrompt = gsBuildSystemPrompt(newCharacter, [], [], newGs, [], []);
      openingMsg = gsOpeningMessage(newCharacter, premise);
    }

    setCharacter(newCharacter);
    setLog([]);
    setPhase("playing");
    setBusy(true);
    setError(null);
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 2500,
          system: sysPrompt,
          messages: [{ role: "user", content: openingMsg }],
        }),
      });
      const data = await resp.json();
      const raw = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const { text, delta } = extractState(raw);
      setLog([{ role: "dm", text }]);
      if (delta) {
        if (systemId === "dungeon" || systemId === "realm") applyDungeonDelta(delta, newCharacter);
        else if (systemId === "goodSociety") applyGsDelta(delta);
        else applyCrawlerDelta(delta, newCharacter);
      }
    } catch (e) {
      setError("Couldn't reach the narrator. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }, [nameDraft, roleDraft, raceDraft, subclassDraft, premiseDraft, extraDraft, systemId, wantSidekick, sidekickName, sidekickType, stakesModeDraft]);

  const sendAction = useCallback(async () => {
    const action = input.trim();
    if (!action || busy || !character) return;
    setInput("");
    setError(null);
    let spentInspiration = false;
    if ((character.systemId === "dungeon" || character.systemId === "realm") && character.inspiration && /spend.*inspiration|use.*inspiration/i.test(action)) {
      spentInspiration = true;
    }
    const nextLog = [...log, { role: "player", text: action }];
    setLog(nextLog);
    setBusy(true);
    try {
      const sysPrompt =
        character.systemId === "dungeon"
          ? dungeonBuildSystemPrompt(character, inventory, quests, encounters, abilities)
          : character.systemId === "realm"
          ? realmBuildSystemPrompt(character, inventory, quests, encounters, abilities)
          : character.systemId === "goodSociety"
          ? gsBuildSystemPrompt(character, inventory, quests, gs, encounters, abilities)
          : crawlerBuildSystemPrompt(character, inventory, quests, crawlerMeta, companions, encounters, abilities);
      const history = nextLog.slice(-16).map((entry) => ({
        role: entry.role === "player" ? "user" : "assistant",
        content: entry.text,
      }));
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 2500,
          system: sysPrompt,
          messages: history,
        }),
      });
      const data = await resp.json();
      const raw = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      const { text, delta } = extractState(raw);
      setLog((prev) => [...prev, { role: "dm", text }]);
      if (delta) {
        if (character.systemId === "dungeon" || character.systemId === "realm") applyDungeonDelta(delta, null);
        else if (character.systemId === "goodSociety") applyGsDelta(delta);
        else applyCrawlerDelta(delta, null);
      }
      if (spentInspiration) setCharacter((prev) => ({ ...prev, inspiration: false }));
    } catch (e) {
      setError("The narrator's voice faded out. Try sending that again.");
    } finally {
      setBusy(false);
    }
  }, [input, busy, log, character, inventory, quests, gs, crawlerMeta, companions, encounters, abilities]);

  // Works out a roll without touching the input; the dice animation calls
  // commitRoll when the die lands so the text appears at the same moment.
  function handleRoll(sides = 20) {
    if (sides !== 20) {
      const value = rollDie(sides);
      return { sides, rolls: [value], kept: value, mode: "normal", label: `rolled a ${value} on d${sides}` };
    }
    const first = rollDie(20);
    if (rollMode === "normal") {
      return { sides, rolls: [first], kept: first, mode: "normal", label: `rolled a ${first} on d20` };
    }
    const second = rollDie(20);
    const result = rollMode === "advantage" ? Math.max(first, second) : Math.min(first, second);
    return {
      sides, rolls: [first, second], kept: result, mode: rollMode,
      label: `rolled ${first} and ${second} with ${rollMode} on d20, using ${result}`,
    };
  }

  function commitRoll(roll) {
    setInput((prev) => (prev ? `${prev} (${roll.label})` : `I roll a d${roll.sides}: ${roll.label}.`));
  }

  function backToMenu() {
    if (character?.systemId) {
      setSavedSystems((prev) => ({ ...prev, [character.systemId]: true }));
    }
    setPhase("chooseSystem");
  }

  async function resetGame() {
    const idToClear = character?.systemId;
    if (idToClear) {
      try {
        await window.storage.delete(saveKeyFor(idToClear));
      } catch (e) {}
      setSavedSystems((prev) => ({ ...prev, [idToClear]: false }));
    }
    setCharacter(null);
    setInventory([]);
    setQuests([]);
    setGs(null);
    setCrawlerMeta(null);
    setCompanions([]);
    setEncounters([]);
    setNotepad("");
    setAbilities([]);
    setLog([]);
    setSystemId(null);
    setRollMode("normal");
    setRaceDraft(null);
    setSubclassDraft(null);
    setWantSidekick(false);
    setSidekickName("");
    setSidekickType(SIDEKICK_TYPES[0].id);
    setStakesModeDraft("soft");
    setPhase("chooseSystem");
  }

  function downloadTranscript() {
    if (!character || !log.length) return;
    const sysName = SYSTEMS[character.systemId]?.name || "Story";
    const narratorLabel = SYSTEMS[character.systemId]?.narratorLabel || "Narrator";
    const lines = [`${sysName} — ${character.name}`, `Saved ${new Date().toLocaleString()}`, ""];
    log.forEach((entry) => {
      lines.push(entry.role === "dm" ? narratorLabel.toUpperCase() : character.name.toUpperCase());
      lines.push(entry.text);
      lines.push("");
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sysName.replace(/\s+/g, "_")}_${character.name.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const activeSys = character ? SYSTEMS[character.systemId] : sys;
  const theme = (activeSys || SYSTEMS.dungeon).theme;

  const vars = {
    "--bg": theme.bg, "--panel": theme.panel, "--panelFlat": theme.panelFlat, "--sidebar": theme.sidebar,
    "--border": theme.border, "--borderSoft": theme.borderSoft, "--input": theme.input, "--text": theme.text,
    "--textMuted": theme.textMuted, "--textDim": theme.textDim, "--textFaint": theme.textFaint,
    "--accent": theme.accent, "--accentStrong": theme.accentStrong,
    "--playerBg": theme.playerBg, "--playerBorder": theme.playerBorder,
    "--playerText": theme.playerText, "--playerLabel": theme.playerLabel,
    "--displayFont": theme.displayFont, "--bodyFont": theme.bodyFont, "--monoFont": theme.monoFont,
  };

  const selectedGsFamily = extraDraft.family ? GS_FAMILY_MAP[extraDraft.family] : null;

  return (
    <div className="dm-scroll" style={{ ...styles.root, ...vars }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;600&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        .dm-scroll::-webkit-scrollbar { width: 8px; }
        .dm-scroll::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
        .dm-scroll::-webkit-scrollbar-thumb:hover { background: var(--accent); }
        .dm-scroll::-webkit-scrollbar-track { background: transparent; }
        .dm-scroll { scrollbar-width: thin; scrollbar-color: var(--border) transparent; }
        @keyframes flicker { 0%,100%{opacity:1} 45%{opacity:.85} 50%{opacity:.96} 78%{opacity:.9} }
        @keyframes rollSpin { from { transform: rotate(0deg) scale(1);} 50%{ transform: rotate(200deg) scale(1.15);} to { transform: rotate(360deg) scale(1);} }
        .dm-glow { animation: flicker 3.4s infinite ease-in-out; }
        .dm-die:active svg { animation: rollSpin .5s ease; }
        @keyframes diceTumble { 0% { transform: translate(-160px, -90px) rotate(-320deg) scale(.55); opacity: 0; } 15% { opacity: 1; } 60% { transform: translate(14px, 8px) rotate(25deg) scale(1.08); } 80% { transform: translate(-4px, -2px) rotate(-8deg) scale(.98); } 100% { transform: none; } }
        @keyframes diceLand { 0% { transform: scale(1.18); } 100% { transform: scale(1); } }
        @keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
        .dm-roll-slot { animation: diceTumble .85s cubic-bezier(.2,.7,.3,1) both; }
        .dm-roll-die { display: block; overflow: visible; }
        .dm-roll-die-tumbling { animation: rollSpin .35s linear infinite; }
        .dm-roll-die-landed, .dm-roll-die-kept { animation: diceLand .25s ease-out; filter: drop-shadow(0 0 10px var(--accent)); }
        .dm-roll-die-dropped { opacity: .4; transition: opacity .25s; }
        @media (prefers-reduced-motion: reduce) { .dm-roll-slot, .dm-roll-die { animation: none !important; } }
        input:focus, textarea:focus, select:focus, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
        .dm-system-card:hover { border-color: var(--accent) !important; }
        .dm-system-card { animation: cardIn .5s ease both; transition: transform .25s ease, box-shadow .25s ease; }
        .dm-system-card:hover { transform: translateY(-5px) scale(1.015); box-shadow: 0 14px 34px -10px currentColor; }
        .dm-badge { animation: badgePulse 3.2s ease-in-out infinite; transition: transform .25s ease; }
        .dm-system-card:hover .dm-badge { transform: scale(1.1) rotate(-4deg); }
        @keyframes badgePulse { 0%,100% { box-shadow: 0 0 8px currentColor; } 50% { box-shadow: 0 0 20px currentColor; } }
        @keyframes cardIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes titleShimmer { to { background-position: 200% center; } }
        .dm-title-shimmer {
          background: linear-gradient(90deg, #f4d989 0%, #fff8e2 25%, #ffe9a8 50%, #fff8e2 75%, #f4d989 100%);
          background-size: 220% auto;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: titleShimmer 6s linear infinite;
          filter: drop-shadow(0 0 18px rgba(255, 223, 140, 0.35));
        }
        @keyframes wispA { 0%, 100% { transform: translate(-4%, -3%) rotate(-18deg) scale(1); } 50% { transform: translate(6%, 4%) rotate(-10deg) scale(1.15); } }
        @keyframes wispB { 0%, 100% { transform: translate(5%, 3%) rotate(14deg) scale(1.05); } 50% { transform: translate(-6%, -4%) rotate(22deg) scale(0.92); } }
        @keyframes wispC { 0%, 100% { transform: translate(-3%, 4%) rotate(-8deg) scale(1); } 50% { transform: translate(4%, -5%) rotate(-14deg) scale(1.1); } }
        @keyframes wispD { 0%, 100% { transform: translate(4%, -3%) rotate(10deg) scale(1.08); } 50% { transform: translate(-5%, 4%) rotate(4deg) scale(0.94); } }
        @keyframes wispE { 0%, 100% { transform: translate(-5%, -4%) rotate(-25deg) scale(1); } 50% { transform: translate(5%, 5%) rotate(-32deg) scale(1.18); } }
        .dm-glow-orb { position: absolute; border-radius: 50%; filter: blur(min(9vw, 90px)); pointer-events: none; mix-blend-mode: screen; }
        .dm-glow-orb-a { width: 62vw; height: 24vw; background: #6d28d9; opacity: 0.32; top: -8vw; left: -16vw; animation: wispA 36s ease-in-out infinite; }
        .dm-glow-orb-b { width: 58vw; height: 20vw; background: #db2777; opacity: 0.28; bottom: -10vw; right: -18vw; animation: wispB 42s ease-in-out infinite; }
        .dm-glow-orb-c { width: 50vw; height: 18vw; background: #0ea5b0; opacity: 0.26; top: 18%; right: -20vw; animation: wispC 48s ease-in-out infinite; animation-delay: -12s; }
        .dm-glow-orb-d { width: 54vw; height: 20vw; background: #2563eb; opacity: 0.25; bottom: 6%; left: -20vw; animation: wispD 40s ease-in-out infinite; animation-delay: -18s; }
        .dm-glow-orb-e { width: 40vw; height: 16vw; background: #d4af37; opacity: 0.2; top: 48%; left: 32%; animation: wispE 32s ease-in-out infinite; animation-delay: -22s; }
        @keyframes twinkleA { 0%,100% { opacity: 0.55; } 50% { opacity: 0.95; } }
        @keyframes twinkleB { 0%,100% { opacity: 0.35; } 50% { opacity: 0.7; } }
        .dm-stars { position: fixed; inset: 0; pointer-events: none; }
        .dm-fog { position: fixed; inset: 0; pointer-events: none; }
        .dm-star { position: absolute; border-radius: 50%; background: #fff; opacity: 0.2; animation: starTwinkle ease-in-out infinite; box-shadow: 0 0 3px rgba(255,255,255,0.6); }
        @keyframes starTwinkle { 0%, 100% { opacity: 0.15; } 50% { opacity: var(--peak, 0.9); } }
        @keyframes nebulaHue { from { filter: hue-rotate(0deg); } to { filter: hue-rotate(360deg); } }
        .dm-nebula { position: fixed; inset: 0; animation: nebulaHue 40s linear infinite; }
        .dm-fog-particle { position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 72%); filter: blur(1.5px); animation: fogDrift ease-in-out infinite; pointer-events: none; }
        @keyframes fogDrift { 0%, 100% { opacity: 0.12; transform: translate(0, 0); } 50% { opacity: var(--peak, 0.35); transform: translate(var(--dx, 12px), var(--dy, 12px)); } }

        .dm-mobile-backdrop { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 55; }

        @media (max-width: 860px) {
          .dm-sidebar-mobile { position: fixed; top: 0; left: 0; bottom: 0; z-index: 60; box-shadow: 4px 0 24px rgba(0,0,0,0.45); }
          .dm-collapsed-rail-mobile { position: fixed; top: 0; left: 0; bottom: 0; z-index: 60; }
          .dm-party-mobile { position: fixed; top: 0; right: 0; bottom: 0; z-index: 60; max-width: 86vw; box-shadow: -4px 0 24px rgba(0,0,0,0.45); }
          .dm-mobile-backdrop { display: block; }
          .dm-system-grid { grid-template-columns: 1fr !important; }
          .dm-pick-grid { grid-template-columns: 1fr !important; }
          .dm-story-scroll { padding: 14px 12px !important; }
          .dm-input-bar { padding: 8px 10px 12px !important; }
          .dm-choose-title { font-size: 32px !important; }
          .dm-setup-card { padding: 20px 16px 18px !important; max-width: 100% !important; }
          .dm-dm-text { font-size: 16px !important; }
        }
      `}</style>

      {phase === "loading" && (
        <div style={styles.centerFill}>
          <p style={{ fontFamily: "var(--bodyFont)", color: "#a89a7d" }}>Unrolling the map…</p>
        </div>
      )}

      {phase === "chooseSystem" && (
        <div className="dm-scroll" style={styles.chooseWrap}>
          <div className="dm-stars">
            {STARFIELD.map((s, i) => (
              <span
                key={i}
                className="dm-star"
                style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s`, "--peak": s.peak }}
              />
            ))}
          </div>
          <div className="dm-nebula">
            <div className="dm-glow-orb dm-glow-orb-a" />
            <div className="dm-glow-orb dm-glow-orb-b" />
            <div className="dm-glow-orb dm-glow-orb-c" />
            <div className="dm-glow-orb dm-glow-orb-d" />
            <div className="dm-glow-orb dm-glow-orb-e" />
          </div>
          <div className="dm-fog">
            {FOGDUST.map((p, i) => (
              <span
                key={i}
                className="dm-fog-particle"
                style={{ top: `${p.top}%`, left: `${p.left}%`, width: p.size, height: p.size, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`, "--peak": p.peak, "--dx": `${p.dx}px`, "--dy": `${p.dy}px` }}
              />
            ))}
          </div>
          <div style={styles.chooseHeader}>
            <h1 className="dm-choose-title" style={styles.chooseTitle}>
              <span className="dm-title-shimmer">Choose Your Legend</span>
            </h1>
            <div style={styles.chooseDivider}>
              <span style={styles.dividerLine} />
              <span style={styles.dividerDiamond} />
              <span style={styles.dividerLine} />
            </div>
            <p style={{ ...styles.subtitle, color: "#e4dcf4", margin: 0, fontSize: 17, fontWeight: 500, textShadow: "0 2px 6px rgba(0,0,0,0.8)" }}>Four worlds. Pick one to begin, or continue where you left off.</p>
          </div>
          <div className="dm-system-grid" style={styles.systemGrid}>
            {Object.values(SYSTEMS).map((s, i) => {
              const BadgeIcon = SYSTEM_BADGE_ICON[s.id];
              return (
                <div key={s.id} className="dm-system-card" style={{ ...styles.systemCard(s), animationDelay: `${i * 90}ms` }}>
                  <button
                    onClick={() => (savedSystems[s.id] ? resumeSystem(s.id) : pickSystem(s.id))}
                    style={styles.systemCardBtn}
                  >
                    <div className="dm-badge" style={{ ...styles.badge, background: `radial-gradient(circle, ${s.theme.accent}33 0%, transparent 70%)`, border: `1px solid ${s.theme.accent}` }}>
                      <BadgeIcon size={28} color={s.theme.accent} />
                    </div>
                    <div style={{ fontFamily: s.theme.displayFont, fontSize: 24, fontWeight: 600, color: s.theme.text, marginBottom: 6, textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}>{s.name}</div>
                    <div style={{ fontFamily: s.theme.bodyFont, fontStyle: s.id === "crawler" ? "normal" : "italic", fontWeight: 500, fontSize: 15, color: s.theme.textMuted }}>{s.tagline}</div>
                  </button>
                  {savedSystems[s.id] && (
                    <div style={styles.continueRow}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: s.theme.accent }}>● saved campaign</span>
                      <button style={{ ...styles.newInsteadBtn, color: s.theme.textMuted, borderColor: s.theme.border }} onClick={() => pickSystem(s.id)}>
                        start new instead
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p style={{ maxWidth: 640, margin: "28px auto 0", fontSize: 12, lineHeight: 1.5, color: "#9d93b8", textAlign: "center", position: "relative" }}>
            The Descent and The Realm include material from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC, available at{" "}
            <a href="https://dnd.wizards.com/resources/systems-reference-document" style={{ color: "#c9bfe6" }}>dnd.wizards.com</a>. The SRD 5.1 is licensed under the{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/legalcode" style={{ color: "#c9bfe6" }}>Creative Commons Attribution 4.0 International License</a>.
          </p>
        </div>
      )}

      {phase === "setup" && sys && (
        <div className="dm-scroll" style={styles.setupWrap}>
          <div className="dm-glow dm-setup-card" style={styles.setupCard}>
            <button style={styles.backLink} onClick={() => setPhase("chooseSystem")}>
              <ArrowLeft size={13} /> change story
            </button>
            <h1 style={styles.title}>{sys.name}</h1>
            <p style={styles.subtitle}>{sys.tagline}</p>

            <div style={styles.labelRow}>
              <label style={styles.label}>Name</label>
              <button style={styles.diceBtn} onClick={() => randomizeFields(["name"])} disabled={randomizing} title="Randomize name">
                <Shuffle size={12} />
              </button>
            </div>
            <input
              style={styles.input}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="e.g. Isolde Ravencroft"
              maxLength={40}
            />

            <label style={styles.label}>{sys.id === "goodSociety" ? "Role" : "Class"}</label>
            <div className="dm-pick-grid" style={styles.classGrid}>
              {sys.roles.map((r) => {
                const Icon = r.icon;
                const active = roleDraft === r.id;
                return (
                  <button key={r.id} onClick={() => pickRole(r.id)} style={{ ...styles.classCard, ...(active ? styles.classCardActive : {}) }}>
                    <Icon size={20} color={active ? "var(--accent)" : "var(--textMuted)"} />
                    <div style={{ fontFamily: "var(--displayFont)", fontSize: 14, marginTop: 6, color: active ? "var(--text)" : "var(--textMuted)" }}>{r.name}</div>
                    <div style={{ fontFamily: "var(--bodyFont)", fontSize: 12, color: "var(--textDim)", marginTop: 4 }}>{r.blurb}</div>
                    {(sys.id === "dungeon" || sys.id === "realm") && <div style={{ fontFamily: "var(--monoFont)", fontSize: 10, color: "var(--textFaint)", marginTop: 4 }}>d{r.hitDie} hit die</div>}
                  </button>
                );
              })}
            </div>

            {(sys.id === "dungeon" || sys.id === "realm") && subclassesFor(roleDraft).length > 0 && (
              <>
                <label style={styles.label}>Subclass</label>
                <div className="dm-pick-grid" style={styles.classGrid}>
                  {subclassesFor(roleDraft).map((s) => {
                    const active = subclassDraft === s.id;
                    return (
                      <button key={s.id} onClick={() => setSubclassDraft(s.id)} style={{ ...styles.classCard, ...(active ? styles.classCardActive : {}) }}>
                        <div style={{ fontFamily: "var(--displayFont)", fontSize: 13, color: active ? "var(--text)" : "var(--textMuted)" }}>{s.name}</div>
                        <div style={{ fontFamily: "var(--bodyFont)", fontSize: 12, color: "var(--textDim)", marginTop: 4 }}>{s.blurb}</div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {(sys.id === "dungeon" || sys.id === "realm") && (
              <>
                <label style={styles.label}>
                  <input type="checkbox" checked={wantSidekick} onChange={(e) => setWantSidekick(e.target.checked)} style={{ marginRight: 6 }} />
                  Bring a sidekick (optional)
                </label>
                {wantSidekick && (
                  <>
                    <input
                      style={{ ...styles.input, marginBottom: 10 }}
                      value={sidekickName}
                      onChange={(e) => setSidekickName(e.target.value)}
                      placeholder="Sidekick's name"
                    />
                    <div className="dm-pick-grid" style={styles.classGrid}>
                      {SIDEKICK_TYPES.map((t) => {
                        const active = sidekickType === t.id;
                        return (
                          <button key={t.id} onClick={() => setSidekickType(t.id)} style={{ ...styles.classCard, ...(active ? styles.classCardActive : {}) }}>
                            <div style={{ fontFamily: "var(--displayFont)", fontSize: 13, color: active ? "var(--text)" : "var(--textMuted)" }}>{t.name}</div>
                            <div style={{ fontFamily: "var(--bodyFont)", fontSize: 12, color: "var(--textDim)", marginTop: 4 }}>{t.blurb}</div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            )}

            {sys.id === "realm" && (
              <>
                <label style={styles.label}>Race</label>
                <div className="dm-pick-grid" style={styles.classGrid}>
                  {REALM_RACES.map((r) => {
                    const Icon = r.icon;
                    const active = raceDraft === r.id;
                    return (
                      <button key={r.id} onClick={() => setRaceDraft(r.id)} style={{ ...styles.classCard, ...(active ? styles.classCardActive : {}) }}>
                        <Icon size={20} color={active ? "var(--accent)" : "var(--textMuted)"} />
                        <div style={{ fontFamily: "var(--displayFont)", fontSize: 14, marginTop: 6, color: active ? "var(--text)" : "var(--textMuted)" }}>{r.name}</div>
                        <div style={{ fontFamily: "var(--bodyFont)", fontSize: 12, color: "var(--textDim)", marginTop: 4 }}>{r.blurb}</div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {sys.creationFields.map((f) => (
              <div key={f.key}>
                <div style={styles.labelRow}>
                  <label style={styles.label}>{f.label}{f.type === "text" ? " (optional)" : ""}</label>
                  {f.randomizable && (
                    <button style={styles.diceBtn} onClick={() => randomizeFields([f.key])} disabled={randomizing} title={`Randomize ${f.label}`}>
                      <Shuffle size={12} />
                    </button>
                  )}
                </div>
                {f.type === "select" ? (
                  <>
                    <select
                      style={{ ...styles.input, cursor: "pointer" }}
                      value={extraDraft[f.key] || f.options[0].id}
                      onChange={(e) => setExtraDraft((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    >
                      {f.options.map((o) => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                      ))}
                    </select>
                    {selectedGsFamily && f.key === "family" && (
                      <p style={styles.flavorLine}>{selectedGsFamily.blurb}</p>
                    )}
                  </>
                ) : f.type === "textarea" ? (
                  <textarea
                    className="dm-scroll"
                    style={{ ...styles.input, minHeight: 72, resize: "vertical", fontFamily: "var(--bodyFont)" }}
                    value={extraDraft[f.key] || ""}
                    onChange={(e) => setExtraDraft((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                  />
                ) : f.type === "stakes" ? (
                  <div className="dm-pick-grid" style={styles.classGrid}>
                    {[
                      { id: "soft", name: "Softer stakes", blurb: "Failure complicates the story rather than ending it outright." },
                      { id: "hardcore", name: "Hardcore", blurb: "Death is real and permanent. No takebacks." },
                    ].map((opt) => {
                      const active = stakesModeDraft === opt.id;
                      return (
                        <button key={opt.id} onClick={() => setStakesModeDraft(opt.id)} style={{ ...styles.classCard, ...(active ? styles.classCardActive : {}) }}>
                          <div style={{ fontFamily: "var(--displayFont)", fontSize: 13, color: active ? "var(--text)" : "var(--textMuted)" }}>{opt.name}</div>
                          <div style={{ fontFamily: "var(--bodyFont)", fontSize: 12, color: "var(--textDim)", marginTop: 4 }}>{opt.blurb}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    style={styles.input}
                    value={extraDraft[f.key] || ""}
                    onChange={(e) => setExtraDraft((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                  />
                )}
              </div>
            ))}

            {sys.id !== "crawler" && (
              <>
                <div style={styles.labelRow}>
                  <label style={styles.label}>Setting (optional)</label>
                  <button style={styles.diceBtn} onClick={() => randomizeFields(["premise"])} disabled={randomizing} title="Randomize setting">
                    <Shuffle size={12} />
                  </button>
                </div>
                <textarea
                  className="dm-scroll"
                  style={{ ...styles.input, minHeight: 64, resize: "vertical", fontFamily: "var(--bodyFont)" }}
                  value={premiseDraft}
                  onChange={(e) => setPremiseDraft(e.target.value)}
                  placeholder={sys.premisePlaceholder}
                />
              </>
            )}

            <button style={styles.randomizeAllBtn} onClick={randomizeAll} disabled={randomizing}>
              <Shuffle size={14} /> {randomizing ? "Randomizing…" : "Randomize All"}
            </button>

            <button style={styles.primaryBtn} onClick={startGame} disabled={busy}>
              {busy ? "Setting the scene…" : sys.id === "goodSociety" ? "Enter the ballroom" : sys.id === "crawler" ? "Take the stairs down" : "Descend"}
            </button>
            {error && <p style={styles.errorText}>{error}</p>}
          </div>
        </div>
      )}

      {phase === "playing" && character && activeSys && (character.systemId === "dungeon" || character.systemId === "realm") && (
        <div style={styles.playWrap}>
          {(!leftCollapsed || !rightCollapsed) && (
            <div className="dm-mobile-backdrop" onClick={() => { setLeftCollapsed(true); setRightCollapsed(true); }} />
          )}
          {leftCollapsed ? (
            <button className="dm-collapsed-rail-mobile" style={styles.collapsedRail} onClick={() => setLeftCollapsed(false)} title="Show character sheet">
              <ChevronRight size={16} />
            </button>
          ) : (
            <aside className="dm-scroll dm-sidebar-mobile" style={styles.sidebar}>
              <button style={styles.panelCollapseBtnInline} onClick={() => setLeftCollapsed(true)} title="Hide character sheet">
                <ChevronLeft size={14} />
              </button>
              <div>
                <h2 style={styles.sheetName}>{character.name}</h2>
                <div style={styles.sheetClass}>{DUNGEON_CLASS_MAP[character.classId]?.name} · Level {character.level}</div>
                {character.raceId && (
                  <div style={styles.sheetSub}>{REALM_RACE_MAP[character.raceId]?.name}</div>
                )}
                {character.subclassId && (
                  <div style={styles.sheetSub}>{subclassesFor(character.classId).find((s) => s.id === character.subclassId)?.name}</div>
                )}
                <div style={styles.sheetSub}>Proficiency +{proficiencyBonusForLevel(character.level)}</div>
              </div>
              {character.inspiration && (
                <div style={styles.conditionBanner}><Star size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />Inspired — spend it for advantage</div>
              )}
              <div style={styles.statBlock}>
                <div style={styles.statRow}>
                  <Heart size={14} color="#8b2e2e" />
                  <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${(character.hp / character.maxHp) * 100}%`, background: "#8b2e2e" }} /></div>
                  <span style={styles.statNum}>{character.hp}/{character.maxHp}</span>
                </div>
                <div style={styles.statRow}>
                  <Sparkles size={14} color="var(--accent)" />
                  <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${Math.min(100, (character.xp / (XP_THRESHOLDS[character.level] || character.xp || 1)) * 100)}%`, background: "var(--accent)" }} /></div>
                  <span style={styles.statNum}>{character.xp}/{XP_THRESHOLDS[character.level] ?? "max"}</span>
                </div>
              </div>
              <StatChipRow items={character.buffs} positive />
              <StatChipRow items={character.debuffs} positive={false} />

              <CollapsibleSection id="abilities" icon={Zap} title="Abilities" collapsed={!!collapsedSections.abilities} onToggle={toggleSection}>
                {abilities.length === 0 ? <p style={styles.emptyNote}>Nothing learned yet - keep leveling.</p> : (
                  <ul style={styles.itemList}>{abilities.map((a, i) => <li key={i} style={styles.itemLine}>{a}</li>)}</ul>
                )}
              </CollapsibleSection>

              <CollapsibleSection
                id="inv" icon={Backpack} title="Inventory" collapsed={!!collapsedSections.inv} onToggle={toggleSection}
                extra={inventory.length > 1 && <SortToggle mode={inventorySort} onToggle={() => setInventorySort((m) => (m === "az" ? "recent" : "az"))} />}
              >
                <RemovableList
                  listKey="inv" items={inventory} sortMode={inventorySort} emptyText="Nothing of note yet."
                  onRemove={(label) => setInventory((prev) => prev.filter((it) => it !== label))}
                  pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
                />
              </CollapsibleSection>

              <QuestSection
                sectionId="quests" icon={ScrollText} title="Quests" quests={quests}
                onRemove={(text) => setQuests((prev) => prev.filter((q) => q.text !== text))}
                collapsedSections={collapsedSections} toggleSection={toggleSection}
                pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
              />

              <EncountersSection
                sectionId="encounters" encounters={encounters}
                onArchive={(name) => setEncounters((prev) => prev.map((e) => (e.name === name ? { ...e, archived: true } : e)))}
                onRemove={(name) => setEncounters((prev) => prev.filter((e) => e.name !== name))}
                collapsedSections={collapsedSections} toggleSection={toggleSection}
                pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
              />

              <NotepadSection value={notepad} onChange={setNotepad} collapsed={!!collapsedSections.notepad} onToggle={toggleSection} />

              <div style={styles.footerCol}>
                <button style={styles.ghostBtn} onClick={backToMenu}><ArrowLeft size={14} /> Back to menu</button>
                <div style={styles.footerBtnRow}>
                  <button style={styles.ghostBtnHalf} onClick={downloadTranscript}><ScrollText size={13} /> Transcript</button>
                  <button style={styles.ghostBtnHalf} onClick={resetGame}><RotateCcw size={13} /> New story</button>
                </div>
              </div>
            </aside>
          )}
          <StoryPane
            character={character} activeSys={activeSys} log={log} busy={busy} error={error}
            scrollRef={scrollRef} input={input} setInput={setInput} sendAction={sendAction} handleRoll={handleRoll} commitRoll={commitRoll}
            rollMode={rollMode} setRollMode={setRollMode}
            collapsedSections={collapsedSections} toggleSection={toggleSection}
          />
          <PartyPanel
            collapsed={rightCollapsed}
            onToggleCollapse={() => setRightCollapsed((v) => !v)}
            party={character.sidekick ? [{ ...character.sidekick, role: SIDEKICK_TYPES.find((t) => t.id === character.sidekick.type)?.name || character.sidekick.type }] : []}
            onRemoveMember={character.sidekick ? () => setCharacter((prev) => ({ ...prev, sidekick: null })) : null}
            classResources={{ skills: character.skills || [], spells: character.spells || [] }}
            collapsedSections={collapsedSections}
            toggleSection={toggleSection}
          />
        </div>
      )}

      {phase === "playing" && character && activeSys && character.systemId === "goodSociety" && gs && (
        <div style={styles.playWrap}>
          {!leftCollapsed && (
            <div className="dm-mobile-backdrop" onClick={() => setLeftCollapsed(true)} />
          )}
          {leftCollapsed ? (
            <button className="dm-collapsed-rail-mobile" style={styles.collapsedRail} onClick={() => setLeftCollapsed(false)} title="Show character sheet">
              <ChevronRight size={16} />
            </button>
          ) : (
            <aside className="dm-scroll dm-sidebar-mobile" style={styles.sidebar}>
              <button style={styles.panelCollapseBtnInline} onClick={() => setLeftCollapsed(true)} title="Hide character sheet">
                <ChevronLeft size={14} />
              </button>
              <div>
                <h2 style={styles.sheetName}>{character.name}</h2>
                <div style={styles.sheetClass}>{GS_ROLE_MAP[character.role]?.name}</div>
                <div style={styles.sheetSub}>{GS_FAMILY_MAP[character.family]?.name}</div>
              </div>

              <div style={styles.tokenRow}>
                <Coins size={15} color="var(--accent)" />
                <span style={{ fontFamily: "var(--monoFont)", fontSize: 13, color: "var(--text)" }}>{gs.resolveTokens} resolve token{gs.resolveTokens === 1 ? "" : "s"}</span>
                <Star size={15} color="var(--accent)" style={{ marginLeft: 10 }} />
                <span style={{ fontFamily: "var(--monoFont)", fontSize: 13, color: "var(--text)" }}>Standing {gs.standingLevel || 1}</span>
              </div>

              {gs.reputationCondition && (
                <div style={styles.conditionBanner}>{gs.reputationCondition}</div>
              )}

              {(character.desire || gs.innerConflict || character.closestRelationship) && (
                <div style={styles.sheetSection}>
                  {character.desire && <p style={styles.flavorLine}><em>Secretly wishes:</em> {character.desire}</p>}
                  {character.closestRelationship && <p style={styles.flavorLine}><em>Closest to:</em> {character.closestRelationship}</p>}
                  {gs.innerConflict && <p style={styles.flavorLine}><em>Torn between:</em> {gs.innerConflict}</p>}
                </div>
              )}

              <CollapsibleSection id="abilities" icon={Zap} title="Notable Traits" collapsed={!!collapsedSections.abilities} onToggle={toggleSection}>
                {abilities.length === 0 ? <p style={styles.emptyNote}>None earned yet - Standing has to rise first.</p> : (
                  <ul style={styles.itemList}>{abilities.map((a, i) => <li key={i} style={styles.itemLine}>{a}</li>)}</ul>
                )}
              </CollapsibleSection>

              <CollapsibleSection id="rep" icon={Heart} title="Reputation" collapsed={!!collapsedSections.rep} onToggle={toggleSection}>
                {gs.reputationTags.length === 0 ? (
                  <p style={styles.emptyNote}>Not yet remarked upon.</p>
                ) : (
                  <div style={styles.tagWrap}>
                    {gs.reputationTags.map((t, i) => (
                      <span key={i} style={{ ...styles.tag, ...(t.type === "positive" ? styles.tagPositive : styles.tagNegative) }}>{t.text}</span>
                    ))}
                  </div>
                )}
              </CollapsibleSection>

              <CollapsibleSection
                id="connections" icon={Users} title="Connections" collapsed={!!collapsedSections.connections} onToggle={toggleSection}
                extra={inventory.length > 1 && <SortToggle mode={inventorySort} onToggle={() => setInventorySort((m) => (m === "az" ? "recent" : "az"))} />}
              >
                <RemovableList
                  listKey="connections" items={inventory} sortMode={inventorySort} emptyText="None of particular note yet."
                  onRemove={(label) => setInventory((prev) => prev.filter((it) => it !== label))}
                  pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
                />
              </CollapsibleSection>

              <QuestSection
                sectionId="entanglements" icon={ScrollText} title="Entanglements" quests={quests}
                onRemove={(text) => setQuests((prev) => prev.filter((q) => q.text !== text))}
                collapsedSections={collapsedSections} toggleSection={toggleSection}
                pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
              />

              <CollapsibleSection id="rumours" icon={MessageSquare} title="Rumours" collapsed={!!collapsedSections.rumours} onToggle={toggleSection}>
                {gs.rumours.length === 0 ? <p style={styles.emptyNote}>All quiet, for now.</p> : (
                  <ul style={styles.itemList}>
                    {gs.rumours.map((r, i) => (
                      <li key={i} style={styles.itemLine}>
                        {r.text} <span style={styles.rumourStatus}>({r.status})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CollapsibleSection>

              <EncountersSection
                sectionId="encounters" encounters={encounters}
                onArchive={(name) => setEncounters((prev) => prev.map((e) => (e.name === name ? { ...e, archived: true } : e)))}
                onRemove={(name) => setEncounters((prev) => prev.filter((e) => e.name !== name))}
                collapsedSections={collapsedSections} toggleSection={toggleSection}
                pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
              />

              <NotepadSection value={notepad} onChange={setNotepad} collapsed={!!collapsedSections.notepad} onToggle={toggleSection} />

              <div style={styles.footerCol}>
                <button style={styles.ghostBtn} onClick={backToMenu}><ArrowLeft size={14} /> Back to menu</button>
                <div style={styles.footerBtnRow}>
                  <button style={styles.ghostBtnHalf} onClick={downloadTranscript}><ScrollText size={13} /> Transcript</button>
                  <button style={styles.ghostBtnHalf} onClick={resetGame}><RotateCcw size={13} /> New story</button>
                </div>
              </div>
            </aside>
          )}
          <StoryPane
            character={character} activeSys={activeSys} log={log} busy={busy} error={error}
            scrollRef={scrollRef} input={input} setInput={setInput} sendAction={sendAction} handleRoll={handleRoll} commitRoll={commitRoll}
            rollMode={rollMode} setRollMode={setRollMode}
            collapsedSections={collapsedSections} toggleSection={toggleSection}
          />
        </div>
      )}

      {phase === "playing" && character && activeSys && character.systemId === "crawler" && crawlerMeta && (
        <div style={styles.playWrap}>
          {(!leftCollapsed || !rightCollapsed) && (
            <div className="dm-mobile-backdrop" onClick={() => { setLeftCollapsed(true); setRightCollapsed(true); }} />
          )}
          {leftCollapsed ? (
            <button className="dm-collapsed-rail-mobile" style={styles.collapsedRail} onClick={() => setLeftCollapsed(false)} title="Show character sheet">
              <ChevronRight size={16} />
            </button>
          ) : (
            <aside className="dm-scroll dm-sidebar-mobile" style={styles.sidebar}>
              <button style={styles.panelCollapseBtnInline} onClick={() => setLeftCollapsed(true)} title="Hide character sheet">
                <ChevronLeft size={14} />
              </button>
              <div>
                <h2 style={styles.sheetName}>{character.name}</h2>
                <div style={styles.sheetClass}>{CRAWLER_RACE_MAP[character.race]?.name} · Floor {character.floor} · Lv {character.level}</div>
                {character.className && <div style={styles.sheetSub}>{character.className}</div>}
                {character.specialization && <div style={styles.sheetSub}>Specialization: {character.specialization}</div>}
                <div style={styles.sheetSub}>Stakes: {character.stakesMode === "hardcore" ? "Hardcore" : "Softer"}</div>
              </div>

              {character.specializationReady && (
                <div style={styles.conditionBanner}>Specialization offer pending — check the story</div>
              )}

              <div style={styles.statBlock}>
                <div style={styles.statRow}>
                  <Heart size={14} color="#c0405c" />
                  <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${(character.hp / character.maxHp) * 100}%`, background: "#c0405c" }} /></div>
                  <span style={styles.statNum}>{character.hp}/{character.maxHp}</span>
                </div>
                <div style={styles.statRow}>
                  <Sparkles size={14} color="var(--accent)" />
                  <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${Math.min(100, (character.xp / character.xpToNext) * 100)}%`, background: "var(--accent)" }} /></div>
                  <span style={styles.statNum}>{character.xp}/{character.xpToNext}</span>
                </div>
              </div>
              <StatChipRow items={character.buffs} positive />
              <StatChipRow items={character.debuffs} positive={false} />

              <div style={styles.tokenRow}>
                <Tv size={15} color="var(--accent)" />
                <span style={{ fontFamily: "var(--monoFont)", fontSize: 13, color: "var(--text)" }}>Fame {crawlerMeta.fame}</span>
                <Gift size={15} color="var(--accent)" style={{ marginLeft: 10 }} />
                <span style={{ fontFamily: "var(--monoFont)", fontSize: 13, color: "var(--text)" }}>Favor {crawlerMeta.favor}</span>
              </div>

              <CollapsibleSection id="abilities" icon={Zap} title="Abilities" collapsed={!!collapsedSections.abilities} onToggle={toggleSection}>
                {abilities.length === 0 ? <p style={styles.emptyNote}>Nothing learned yet - keep leveling.</p> : (
                  <ul style={styles.itemList}>{abilities.map((a, i) => <li key={i} style={styles.itemLine}>{a}</li>)}</ul>
                )}
              </CollapsibleSection>

              <CollapsibleSection id="sponsors" icon={Gift} title="Sponsor slots" collapsed={!!collapsedSections.sponsors} onToggle={toggleSection}>
                <ul style={styles.itemList}>
                  {crawlerMeta.sponsorSlots.map((s, i) => (
                    <li key={i} style={styles.itemLine}>{s ? `${s.name} — ${s.perk}` : "open"}</li>
                  ))}
                </ul>
              </CollapsibleSection>

              <CollapsibleSection id="legacy" icon={Star} title="Legacy items" collapsed={!!collapsedSections.legacy} onToggle={toggleSection}>
                {crawlerMeta.legacyItems.length === 0 ? <p style={styles.emptyNote}>None earned yet.</p> : (
                  <ul style={styles.itemList}>{crawlerMeta.legacyItems.map((it, i) => <li key={i} style={styles.itemLine}>{it}</li>)}</ul>
                )}
              </CollapsibleSection>

              <CollapsibleSection id="achievements" icon={Trophy} title="Achievements" collapsed={!!collapsedSections.achievements} onToggle={toggleSection}>
                {(!crawlerMeta.achievements || crawlerMeta.achievements.length === 0) ? <p style={styles.emptyNote}>None earned yet.</p> : (
                  <ul style={styles.itemList}>{crawlerMeta.achievements.map((a, i) => <li key={i} style={styles.itemLine}>{a}</li>)}</ul>
                )}
              </CollapsibleSection>

              <CollapsibleSection id="space" icon={Home} title="Personal space" collapsed={!!collapsedSections.space} onToggle={toggleSection}>
                <p style={styles.flavorLine}>Level {crawlerMeta.personalSpace.level}{crawlerMeta.personalSpace.amenities.length ? ` — ${crawlerMeta.personalSpace.amenities.join(", ")}` : ""}</p>
              </CollapsibleSection>

              <CollapsibleSection
                id="inv" icon={Backpack} title="Inventory" collapsed={!!collapsedSections.inv} onToggle={toggleSection}
                extra={inventory.length > 1 && <SortToggle mode={inventorySort} onToggle={() => setInventorySort((m) => (m === "az" ? "recent" : "az"))} />}
              >
                <RemovableList
                  listKey="inv" items={inventory} sortMode={inventorySort} emptyText="Nothing of note yet."
                  onRemove={(label) => setInventory((prev) => prev.filter((it) => it !== label))}
                  pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
                />
              </CollapsibleSection>

              <QuestSection
                sectionId="objectives" icon={ScrollText} title="Objectives" quests={quests}
                onRemove={(text) => setQuests((prev) => prev.filter((q) => q.text !== text))}
                collapsedSections={collapsedSections} toggleSection={toggleSection}
                pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
              />

              <EncountersSection
                sectionId="encounters" encounters={encounters}
                onArchive={(name) => setEncounters((prev) => prev.map((e) => (e.name === name ? { ...e, archived: true } : e)))}
                onRemove={(name) => setEncounters((prev) => prev.filter((e) => e.name !== name))}
                collapsedSections={collapsedSections} toggleSection={toggleSection}
                pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
              />

              <NotepadSection value={notepad} onChange={setNotepad} collapsed={!!collapsedSections.notepad} onToggle={toggleSection} />

              <div style={styles.footerCol}>
                <button style={styles.ghostBtn} onClick={backToMenu}><ArrowLeft size={14} /> Back to menu</button>
                <div style={styles.footerBtnRow}>
                  <button style={styles.ghostBtnHalf} onClick={downloadTranscript}><ScrollText size={13} /> Transcript</button>
                  <button style={styles.ghostBtnHalf} onClick={resetGame}><RotateCcw size={13} /> New story</button>
                </div>
              </div>
            </aside>
          )}
          <StoryPane
            character={character} activeSys={activeSys} log={log} busy={busy} error={error}
            scrollRef={scrollRef} input={input} setInput={setInput} sendAction={sendAction} handleRoll={handleRoll} commitRoll={commitRoll}
            rollMode={rollMode} setRollMode={setRollMode}
            collapsedSections={collapsedSections} toggleSection={toggleSection}
          />
          <PartyPanel
            collapsed={rightCollapsed}
            onToggleCollapse={() => setRightCollapsed((v) => !v)}
            party={companions}
            onRemoveMember={(name) => setCompanions((prev) => prev.filter((c) => c.name !== name))}
            classResources={{ skills: character.skills || [], spells: character.spells || [] }}
            collapsedSections={collapsedSections}
            toggleSection={toggleSection}
          />
        </div>
      )}
    </div>
  );
}

/* Splits model narration into paragraphs and renders minimal inline markup
   (**bold**, *italic*) so emphasis is selective rather than blanket-applied. */
function renderStoryText(text, baseStyle) {
  const paragraphs = text.split(/\n\s*\n|\n(?=\s*[-*"“])|\n{1,}/).map((p) => p.trim()).filter(Boolean);
  const finalParas = paragraphs.length ? paragraphs : [text];
  return finalParas.map((para, i) => (
    <p key={i} style={{ ...baseStyle, margin: i === finalParas.length - 1 ? 0 : "0 0 0.85em 0" }}>
      {renderInline(para)}
    </p>
  ));
}

function renderInline(str) {
  const parts = str.split(/(\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__|_[^_]+_)/g).filter((p) => p !== "");
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("__") && part.endsWith("__")) {
      return <u key={i}>{part.slice(2, -2)}</u>;
    }
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function CollapsibleSection({ id, icon: Icon, title, collapsed, onToggle, extra, children }) {
  return (
    <div style={styles.sheetSection}>
      <div style={styles.sheetHeadingRow}>
        <button style={styles.sheetHeadingBtn} onClick={() => onToggle(id)}>
          <Icon size={14} />
          <span style={styles.sheetHeadingText}>{title}</span>
          <ChevronDown size={13} style={{ marginLeft: "auto", transform: collapsed ? "rotate(-90deg)" : "none", transition: "transform .15s ease" }} />
        </button>
      </div>
      {!collapsed && (
        <>
          {extra}
          {children}
        </>
      )}
    </div>
  );
}

function SortToggle({ mode, onToggle }) {
  return (
    <button style={styles.sortToggleBtn} onClick={onToggle} title={mode === "az" ? "Sorted A-Z — click for recent order" : "Sorted by recent — click to alphabetize"}>
      {mode === "az" ? <ArrowDownAZ size={12} /> : <Clock size={12} />}
      {mode === "az" ? "A–Z" : "recent"}
    </button>
  );
}

/* Renders a removable, optionally sortable list. `items` are plain strings.
   Clicking the × asks for inline confirmation before actually removing. */
function RemovableList({ listKey, items, onRemove, emptyText, sortMode, pendingRemoval, setPendingRemoval }) {
  if (items.length === 0) return <p style={styles.emptyNote}>{emptyText}</p>;
  const displayed = sortMode === "az" ? [...items].sort((a, b) => a.localeCompare(b)) : items;
  return (
    <ul style={styles.itemList}>
      {displayed.map((label, i) => {
        const rowKey = `${listKey}:${label}:${i}`;
        if (pendingRemoval === rowKey) {
          return (
            <li key={rowKey} style={styles.confirmRow}>
              <span style={styles.confirmText}>Remove?</span>
              <button style={styles.confirmYes} onClick={() => { onRemove(label); setPendingRemoval(null); }}>Yes</button>
              <button style={styles.confirmNo} onClick={() => setPendingRemoval(null)}>No</button>
            </li>
          );
        }
        return (
          <li key={rowKey} style={styles.itemLineRow}>
            <span style={styles.itemLine}>{label}</span>
            <button style={styles.removeX} onClick={() => setPendingRemoval(rowKey)} title="Remove">
              <X size={11} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* Same idea, but for {text, done} quest/objective-style entries (no sorting,
   since order usually matters for these, but still removable). */
function RemovableQuestList({ listKey, items, onRemove, emptyText, pendingRemoval, setPendingRemoval }) {
  if (items.length === 0) return <p style={styles.emptyNote}>{emptyText}</p>;
  return (
    <ul style={styles.itemList}>
      {items.map((q, i) => {
        const rowKey = `${listKey}:${q.text}:${i}`;
        if (pendingRemoval === rowKey) {
          return (
            <li key={rowKey} style={styles.confirmRow}>
              <span style={styles.confirmText}>Remove?</span>
              <button style={styles.confirmYes} onClick={() => { onRemove(q.text); setPendingRemoval(null); }}>Yes</button>
              <button style={styles.confirmNo} onClick={() => setPendingRemoval(null)}>No</button>
            </li>
          );
        }
        return (
          <li key={rowKey} style={{ ...styles.itemLineRow }}>
            <span style={{ ...styles.itemLine, textDecoration: q.done ? "line-through" : "none", opacity: q.done ? 0.6 : 1 }}>{q.text}</span>
            <button style={styles.removeX} onClick={() => setPendingRemoval(rowKey)} title="Remove">
              <X size={11} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function StatChipRow({ items, positive }) {
  if (!items || items.length === 0) return null;
  return (
    <div style={styles.tagWrap}>
      {items.map((t, i) => (
        <span key={i} style={{ ...styles.tag, ...(positive ? styles.tagPositive : styles.tagNegative) }}>{t}</span>
      ))}
    </div>
  );
}

function NestedToggle({ id, label, count, collapsedSections, toggleSection }) {
  const collapsed = !!collapsedSections[id];
  return (
    <button style={styles.nestedToggleBtn} onClick={() => toggleSection(id)}>
      <ChevronDown size={11} style={{ transform: collapsed ? "rotate(-90deg)" : "none", transition: "transform .15s ease" }} />
      {label} ({count})
    </button>
  );
}

/* A quest/objective/entanglement list that splits into an always-visible
   Active group and a collapsed-by-default Completed group underneath, so
   finished items stop cluttering the active list without disappearing. */
function QuestSection({ sectionId, icon, title, quests, onRemove, collapsedSections, toggleSection, pendingRemoval, setPendingRemoval }) {
  const active = quests.filter((q) => !q.done);
  const completed = quests.filter((q) => q.done);
  return (
    <CollapsibleSection id={sectionId} icon={icon} title={title} collapsed={!!collapsedSections[sectionId]} onToggle={toggleSection}>
      <RemovableQuestList
        listKey={sectionId} items={active} emptyText="Nothing active right now." onRemove={onRemove}
        pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
      />
      {completed.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <NestedToggle id={`${sectionId}-done`} label="Completed" count={completed.length} collapsedSections={collapsedSections} toggleSection={toggleSection} />
          {!collapsedSections[`${sectionId}-done`] && (
            <RemovableQuestList
              listKey={`${sectionId}-done`} items={completed} emptyText="" onRemove={onRemove}
              pendingRemoval={pendingRemoval} setPendingRemoval={setPendingRemoval}
            />
          )}
        </div>
      )}
    </CollapsibleSection>
  );
}

/* Notable NPCs/encounters who aren't full party members. Can be archived
   (moved out of the way, kept for reference) or removed outright. */
function EncountersSection({ sectionId, encounters, onArchive, onRemove, collapsedSections, toggleSection, pendingRemoval, setPendingRemoval }) {
  const active = encounters.filter((e) => !e.archived);
  const archived = encounters.filter((e) => e.archived);
  return (
    <CollapsibleSection id={sectionId} icon={Users} title="People Met" collapsed={!!collapsedSections[sectionId]} onToggle={toggleSection}>
      {active.length === 0 ? <p style={styles.emptyNote}>No notable encounters yet.</p> : (
        <ul style={styles.itemList}>
          {active.map((e, i) => {
            const rowKey = `${sectionId}:${e.name}:${i}`;
            if (pendingRemoval === rowKey) {
              return (
                <li key={rowKey} style={styles.confirmRow}>
                  <span style={styles.confirmText}>Remove {e.name}?</span>
                  <button style={styles.confirmYes} onClick={() => { onRemove(e.name); setPendingRemoval(null); }}>Yes</button>
                  <button style={styles.confirmNo} onClick={() => setPendingRemoval(null)}>No</button>
                </li>
              );
            }
            return (
              <li key={rowKey} style={styles.itemLineRow}>
                <span style={styles.itemLine}>{e.name}{e.note ? ` — ${e.note}` : ""}</span>
                <span style={{ display: "flex", gap: 2, flexShrink: 0 }}>
                  <button style={styles.removeX} onClick={() => onArchive(e.name)} title="Move to archived">
                    <ChevronDown size={11} />
                  </button>
                  <button style={styles.removeX} onClick={() => setPendingRemoval(rowKey)} title="Remove">
                    <X size={11} />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {archived.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <NestedToggle id={`${sectionId}-archived`} label="Archived" count={archived.length} collapsedSections={collapsedSections} toggleSection={toggleSection} />
          {!collapsedSections[`${sectionId}-archived`] && (
            <ul style={styles.itemList}>
              {archived.map((e, i) => {
                const rowKey = `${sectionId}-archived:${e.name}:${i}`;
                if (pendingRemoval === rowKey) {
                  return (
                    <li key={rowKey} style={styles.confirmRow}>
                      <span style={styles.confirmText}>Remove {e.name}?</span>
                      <button style={styles.confirmYes} onClick={() => { onRemove(e.name); setPendingRemoval(null); }}>Yes</button>
                      <button style={styles.confirmNo} onClick={() => setPendingRemoval(null)}>No</button>
                    </li>
                  );
                }
                return (
                  <li key={rowKey} style={{ ...styles.itemLineRow, opacity: 0.6 }}>
                    <span style={styles.itemLine}>{e.name}{e.note ? ` — ${e.note}` : ""}</span>
                    <button style={styles.removeX} onClick={() => setPendingRemoval(rowKey)} title="Remove">
                      <X size={11} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </CollapsibleSection>
  );
}

/* A free-text notepad the player controls directly - never touched by the AI. */
function NotepadSection({ value, onChange, collapsed, onToggle }) {
  return (
    <CollapsibleSection id="notepad" icon={BookOpen} title="Notes" collapsed={collapsed} onToggle={onToggle}>
      <textarea
        className="dm-scroll"
        style={styles.notepadInput}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Jot down anything you want to remember - this stays put and the narrator never edits it."
      />
    </CollapsibleSection>
  );
}

/* One card per party member / sidekick in the right-hand panel. */
function CompanionCard({ name, role, level, hp, maxHp, xp, xpToNext, skills, buffs, debuffs, onRemove }) {
  const [confirming, setConfirming] = useState(false);
  const hasHp = typeof hp === "number" && typeof maxHp === "number" && maxHp > 0;
  return (
    <div style={styles.companionCard}>
      <div style={styles.companionCardHead}>
        <div>
          <div style={styles.companionName}>{name}</div>
          {role && <div style={styles.companionRole}>{role}</div>}
        </div>
        {onRemove && !confirming && (
          <button style={styles.removeX} onClick={() => setConfirming(true)} title="Remove from party">
            <X size={12} />
          </button>
        )}
      </div>
      {confirming && (
        <div style={styles.confirmRow}>
          <span style={styles.confirmText}>Remove {name}?</span>
          <button style={styles.confirmYes} onClick={() => { onRemove(); setConfirming(false); }}>Yes</button>
          <button style={styles.confirmNo} onClick={() => setConfirming(false)}>No</button>
        </div>
      )}
      {typeof level === "number" && <div style={styles.companionMeta}>Level {level}</div>}
      {hasHp && (
        <div style={styles.statRow}>
          <Heart size={12} color="#c0405c" />
          <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${Math.min(100, (hp / maxHp) * 100)}%`, background: "#c0405c" }} /></div>
          <span style={styles.statNum}>{hp}/{maxHp}</span>
        </div>
      )}
      {typeof xp === "number" && typeof xpToNext === "number" && xpToNext > 0 && (
        <div style={styles.statRow}>
          <Sparkles size={12} color="var(--accent)" />
          <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${Math.min(100, (xp / xpToNext) * 100)}%`, background: "var(--accent)" }} /></div>
          <span style={styles.statNum}>{xp}/{xpToNext}</span>
        </div>
      )}
      {skills && skills.length > 0 && (
        <div style={styles.companionMeta}>Skills: {skills.join(", ")}</div>
      )}
      <StatChipRow items={buffs} positive />
      <StatChipRow items={debuffs} positive={false} />
    </div>
  );
}

function SkillSpellRow({ item }) {
  const [expanded, setExpanded] = useState(false);
  const hasDescription = !!item.description;
  const pct = item.uses && item.uses.max > 0 ? Math.min(100, (item.uses.current / item.uses.max) * 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <button
        onClick={() => hasDescription && setExpanded((v) => !v)}
        style={{ ...styles.skillRowBtn, cursor: hasDescription ? "pointer" : "default" }}
        title={hasDescription ? (expanded ? "Hide explanation" : "Show explanation") : undefined}
      >
        <span>{item.name}</span>
        {hasDescription && <Info size={11} style={{ marginLeft: 5, opacity: 0.6, flexShrink: 0 }} />}
      </button>
      {item.uses && (
        <div style={styles.statRow}>
          <div style={styles.barTrack}><div style={{ ...styles.barFill, width: `${pct}%`, background: "var(--accent)" }} /></div>
          <span style={styles.statNum}>{item.uses.current}/{item.uses.max}</span>
        </div>
      )}
      {item.uses?.resetsOn && <div style={styles.resourceSubnote}>resets on {item.uses.resetsOn}</div>}
      {expanded && hasDescription && (
        <div style={styles.skillDescBox}>
          <span>{item.description}</span>
          <button style={styles.removeX} onClick={() => setExpanded(false)} title="Hide">
            <X size={10} />
          </button>
        </div>
      )}
    </div>
  );
}

function PartyPanel({ collapsed, onToggleCollapse, party, onRemoveMember, classResources, collapsedSections, toggleSection }) {
  return (
    <aside className="dm-scroll dm-party-mobile" style={{ ...styles.rightPanel, width: collapsed ? 40 : 280 }}>
      <button style={styles.panelCollapseBtn} onClick={onToggleCollapse} title={collapsed ? "Show party panel" : "Hide party panel"}>
        {collapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
      {!collapsed && (
        <>
          <div style={styles.rightSubSection}>
            <button style={styles.rightSubHeaderBtn} onClick={() => toggleSection("rp-party")}>
              <Users size={14} /> Party
              <ChevronDown size={12} style={{ marginLeft: "auto", transform: collapsedSections["rp-party"] ? "rotate(-90deg)" : "none", transition: "transform .15s ease" }} />
            </button>
            {!collapsedSections["rp-party"] && (
              party.length === 0 ? (
                <p style={styles.emptyNote}>No one's traveling with you yet.</p>
              ) : (
                party.map((m) => (
                  <CompanionCard
                    key={m.name}
                    name={m.name}
                    role={m.role}
                    level={m.level}
                    hp={m.hp}
                    maxHp={m.maxHp}
                    xp={m.xp}
                    xpToNext={m.xpToNext}
                    skills={m.skills}
                    buffs={m.buffs}
                    debuffs={m.debuffs}
                    onRemove={onRemoveMember ? () => onRemoveMember(m.name) : null}
                  />
                ))
              )
            )}
          </div>

          {classResources && (
            <div style={styles.rightSubSection}>
              <button style={styles.rightSubHeaderBtn} onClick={() => toggleSection("rp-resources")}>
                <Sparkles size={14} /> Skills & Spells
                <ChevronDown size={12} style={{ marginLeft: "auto", transform: collapsedSections["rp-resources"] ? "rotate(-90deg)" : "none", transition: "transform .15s ease" }} />
              </button>
              {!collapsedSections["rp-resources"] && (
                <>
                  {classResources.skills.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={styles.resourceLabel}>Skills</div>
                      {classResources.skills.map((s, i) => <SkillSpellRow key={i} item={s} />)}
                    </div>
                  )}
                  {classResources.spells.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={styles.resourceLabel}>Spells</div>
                      {classResources.spells.map((s, i) => <SkillSpellRow key={i} item={s} />)}
                    </div>
                  )}
                  {classResources.skills.length === 0 && classResources.spells.length === 0 && (
                    <p style={styles.emptyNote}>Nothing tracked yet - these fill in as they come up, or just ask for one to be added.</p>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}
    </aside>
  );
}

const EMOJI_PICKS = ["😀", "😂", "😉", "😍", "😢", "😡", "😱", "🤔", "👍", "👎", "❤️", "🔥", "✨", "⚔️", "🛡️", "🎲", "💀", "🐉", "👑", "🗡️", "🏰", "🌙", "⭐", "💰"];

function FormatToolbar({ collapsed, onToggleCollapse, input, setInput, textareaRef }) {
  const [showEmoji, setShowEmoji] = useState(false);
  const [history, setHistory] = useState([]);

  function pushHistory() {
    setHistory((h) => [...h.slice(-9), input]);
  }

  function wrapSelection(marker) {
    pushHistory();
    const el = textareaRef.current;
    const start = el ? el.selectionStart : input.length;
    const end = el ? el.selectionEnd : input.length;
    const before = input.slice(0, start);
    const selected = input.slice(start, end);
    const after = input.slice(end);
    const inner = selected || "text";
    setInput(`${before}${marker}${inner}${marker}${after}`);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + marker.length, start + marker.length + inner.length);
    });
  }

  function insertEmoji(emoji) {
    pushHistory();
    const el = textareaRef.current;
    const start = el ? el.selectionStart : input.length;
    const end = el ? el.selectionEnd : input.length;
    setInput(input.slice(0, start) + emoji + input.slice(end));
    setShowEmoji(false);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = start + emoji.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function undo() {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setInput(prev);
    setHistory((h) => h.slice(0, -1));
  }

  if (collapsed) {
    return (
      <button type="button" style={styles.toolbarCollapsedStrip} onClick={onToggleCollapse} title="Show formatting toolbar">
        <span style={{ fontFamily: "var(--monoFont)", fontSize: 11 }}>Aa</span>
        <Plus size={12} />
      </button>
    );
  }

  return (
    <div style={styles.toolbarBar}>
      <button type="button" style={styles.toolbarIconBtn} onClick={() => wrapSelection("**")} title="Bold"><Bold size={14} /></button>
      <button type="button" style={styles.toolbarIconBtn} onClick={() => wrapSelection("*")} title="Italic"><Italic size={14} /></button>
      <button type="button" style={styles.toolbarIconBtn} onClick={() => wrapSelection("__")} title="Underline"><UnderlineIcon size={14} /></button>
      <div style={styles.toolbarDivider} />
      <div style={{ position: "relative" }}>
        <button type="button" style={styles.toolbarIconBtn} onClick={() => setShowEmoji((v) => !v)} title="Insert emoji"><Smile size={14} /></button>
        {showEmoji && (
          <div style={styles.emojiPopover}>
            {EMOJI_PICKS.map((e, i) => (
              <button type="button" key={i} style={styles.emojiBtn} onClick={() => insertEmoji(e)}>{e}</button>
            ))}
          </div>
        )}
      </div>
      <div style={styles.toolbarDivider} />
      <button
        type="button"
        style={{ ...styles.toolbarIconBtn, opacity: history.length ? 1 : 0.35, cursor: history.length ? "pointer" : "default" }}
        onClick={undo}
        disabled={!history.length}
        title={history.length ? "Undo last formatting action" : "Nothing to undo"}
      >
        <Undo2 size={14} />
      </button>
      <button type="button" style={styles.toolbarCollapseBtn} onClick={onToggleCollapse} title="Collapse toolbar"><Minus size={13} /></button>
    </div>
  );
}

const DIE_SHAPES = {
  4: { points: "50,6 95,90 5,90", textY: 66 },
  6: { rect: true, textY: 52 },
  8: { points: "50,3 96,50 50,97 4,50", textY: 52 },
  10: { points: "50,3 94,44 50,97 6,44", textY: 50 },
  12: { points: "50,4 96,37 78,94 22,94 4,37", textY: 56 },
  20: { points: "50,2 93,26 93,74 50,98 7,74 7,26", inner: "50,20 80,70 20,70", textY: 54 },
  100: { points: "50,3 94,44 50,97 6,44", textY: 50 },
};

function DieFace({ sides, value, state }) {
  const shape = DIE_SHAPES[sides] || DIE_SHAPES[20];
  const fontSize = String(value).length >= 3 ? 24 : 32;
  return (
    <svg
      viewBox="0 0 100 100"
      width="112"
      height="112"
      className={`dm-roll-die dm-roll-die-${state}`}
      aria-hidden="true"
    >
      {shape.rect ? (
        <rect x="10" y="10" width="80" height="80" rx="14" fill="var(--panelFlat)" stroke="var(--accent)" strokeWidth="3" />
      ) : (
        <polygon points={shape.points} fill="var(--panelFlat)" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
      )}
      {shape.inner && (
        <polygon points={shape.inner} fill="none" stroke="var(--accent)" strokeOpacity="0.35" strokeWidth="1.5" strokeLinejoin="round" />
      )}
      <text
        x="50"
        y={shape.textY}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="var(--text)"
        style={{ fontFamily: "var(--displayFont)", fontSize, fontWeight: 700 }}
      >
        {value}
      </text>
    </svg>
  );
}

// Shows a roll tumbling over the story, then landing. The roll's text goes
// into the input box (onLand) when the die lands; a tap skips the animation.
function DiceRollOverlay({ roll, onLand, onClose }) {
  const reduceMotion = typeof window !== "undefined" && window.matchMedia
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [landed, setLanded] = useState(!!reduceMotion);
  const [shown, setShown] = useState(roll.rolls);

  useEffect(() => {
    let flicker = null;
    let landTimer = null;
    let closeTimer = null;
    const land = () => {
      if (flicker) clearInterval(flicker);
      setShown(roll.rolls);
      setLanded(true);
      onLand(roll);
      closeTimer = setTimeout(() => onClose(roll), 1500);
    };
    if (reduceMotion) {
      land();
    } else {
      flicker = setInterval(() => setShown(roll.rolls.map(() => rollDie(roll.sides))), 70);
      landTimer = setTimeout(land, 850);
    }
    return () => {
      if (flicker) clearInterval(flicker);
      clearTimeout(landTimer);
      clearTimeout(closeTimer);
    };
  }, [roll]);

  const isD20 = roll.sides === 20;
  const nat = isD20 && landed ? roll.kept : null;
  let caption = `d${roll.sides}`;
  if (roll.mode !== "normal") caption += ` · ${roll.mode}`;
  if (nat === 20) caption = "Natural 20!";
  else if (nat === 1) caption = "Natural 1";

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => onClose(roll)}
      style={styles.rollOverlay}
      title="Tap to continue"
    >
      <div style={styles.rollDiceRow}>
        {shown.map((v, i) => {
          let state = landed ? "landed" : "tumbling";
          if (landed && roll.rolls.length > 1) {
            const keptIndex = roll.rolls.indexOf(roll.kept);
            state = i === keptIndex ? "kept" : "dropped";
          }
          return (
            <div key={i} style={{ animationDelay: `${i * 90}ms` }} className="dm-roll-slot">
              <DieFace sides={roll.sides} value={v} state={state} />
            </div>
          );
        })}
      </div>
      <div
        style={{
          ...styles.rollCaption,
          opacity: landed ? 1 : 0.6,
          color: nat === 20 ? "var(--accent)" : "var(--text)",
          fontSize: nat === 20 || nat === 1 ? 22 : 15,
        }}
      >
        {landed ? (roll.rolls.length > 1 ? `${caption} — keeps ${roll.kept}` : caption) : `Rolling d${roll.sides}…`}
      </div>
    </div>
  );
}

const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100];

function StoryPane({ character, activeSys, log, busy, error, scrollRef, input, setInput, sendAction, handleRoll, commitRoll, rollMode, setRollMode, collapsedSections, toggleSection }) {
  const textareaRef = useRef(null);
  const diceMenuRef = useRef(null);
  const [diceOpen, setDiceOpen] = useState(false);
  const [activeRoll, setActiveRoll] = useState(null);

  useEffect(() => {
    if (!diceOpen) return;
    const closeOnOutside = (e) => {
      if (diceMenuRef.current && !diceMenuRef.current.contains(e.target)) setDiceOpen(false);
    };
    const closeOnEscape = (e) => { if (e.key === "Escape") setDiceOpen(false); };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [diceOpen]);

  function rollFromMenu(sides) {
    setDiceOpen(false);
    // A new roll while one is still on screen: settle the old one first.
    if (activeRoll) landRoll(activeRoll);
    setActiveRoll({ ...handleRoll(sides), id: Date.now() });
  }

  function landRoll(roll) {
    if (roll.committed) return;
    roll.committed = true;
    commitRoll(roll);
  }

  function closeRoll(roll) {
    landRoll(roll);
    setActiveRoll((cur) => (cur && cur.id === roll.id ? null : cur));
    if (textareaRef.current) textareaRef.current.focus();
  }
  return (
    <main style={{ ...styles.storyPane, position: "relative" }}>
      {activeRoll && (
        <DiceRollOverlay key={activeRoll.id} roll={activeRoll} onLand={landRoll} onClose={closeRoll} />
      )}
      <div ref={scrollRef} className="dm-scroll dm-story-scroll" style={styles.storyScroll}>
        {log.map((entry, i) => (
          <div key={i} style={entry.role === "dm" ? styles.dmBubble : styles.playerBubble}>
            {entry.role === "dm" ? <div style={styles.dmLabel}>{activeSys.narratorLabel}</div> : <div style={styles.playerLabel}>{character.name}</div>}
            {entry.role === "dm" ? (
              <div style={styles.dmTextWrap}>{renderStoryText(entry.text, styles.dmText)}</div>
            ) : (
              <div style={styles.playerText}>{renderInline(entry.text)}</div>
            )}
          </div>
        ))}
        {busy && <div style={styles.thinking}>{activeSys.narratorLabel} considers…</div>}
        {error && <p style={styles.errorText}>{error}</p>}
      </div>
      {(activeSys.id === "dungeon" || activeSys.id === "realm") && (
        <div style={styles.rollModeRow}>
          {["disadvantage", "normal", "advantage"].map((m) => (
            <button
              key={m}
              onClick={() => setRollMode(m)}
              style={{ ...styles.rollModeBtn, ...(rollMode === m ? styles.rollModeBtnActive : {}) }}
            >
              {m}
            </button>
          ))}
        </div>
      )}
      <div className="dm-input-bar" style={styles.inputBar}>
        <div ref={diceMenuRef} style={styles.diceMenuWrap}>
          <button
            className="dm-die"
            style={styles.dieBtn}
            onClick={() => setDiceOpen((o) => !o)}
            title="Roll a die"
            aria-haspopup="menu"
            aria-expanded={diceOpen}
          >
            <Dices size={20} color="var(--accent)" />
          </button>
          {diceOpen && (
            <div role="menu" style={styles.diceMenu}>
              {DICE_SIDES.map((sides) => (
                <button
                  key={sides}
                  role="menuitem"
                  style={{ ...styles.diceMenuBtn, ...(sides === 20 ? styles.diceMenuBtnD20 : {}) }}
                  onClick={() => rollFromMenu(sides)}
                  title={sides === 20 && rollMode !== "normal" ? `Roll a d20 with ${rollMode}` : `Roll a d${sides}`}
                >
                  d{sides}
                </button>
              ))}
            </div>
          )}
        </div>
        <div style={styles.inputUnit}>
          <FormatToolbar
            collapsed={!!collapsedSections["format-toolbar"]}
            onToggleCollapse={() => toggleSection("format-toolbar")}
            input={input}
            setInput={setInput}
            textareaRef={textareaRef}
          />
          <textarea
            ref={textareaRef}
            style={styles.actionInputAttached}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAction(); } }}
            placeholder={activeSys.id === "goodSociety" ? "What do you say, or do?" : "What do you do?"}
            rows={2}
          />
        </div>
        <button style={styles.sendBtn} onClick={sendAction} disabled={busy || !input.trim()}>
          <Send size={16} />
        </button>
      </div>
    </main>
  );
}

const styles = {
  root: { width: "100%", height: "100vh", maxHeight: "100vh", overflowY: "auto", overflowX: "hidden", background: "var(--bg)", color: "var(--text)", fontFamily: "var(--bodyFont)", display: "flex", flexDirection: "column" },
  centerFill: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 },
  chooseWrap: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", padding: "56px 32px", background: "radial-gradient(ellipse at 50% 30%, #1a1130 0%, #0d0a1c 45%, #030308 100%)", position: "relative", overflowY: "auto", overflowX: "hidden" },
  chooseHeader: { position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: 8 },
  chooseTitle: { fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 48, letterSpacing: 1.5, margin: 0, textShadow: "0 2px 5px rgba(0,0,0,0.7), 0 0 22px rgba(0,0,0,0.55)" },
  chooseDivider: { display: "flex", alignItems: "center", gap: 8, margin: "14px 0 16px", width: 160 },
  dividerLine: { flex: 1, height: 1, background: "linear-gradient(90deg, transparent, #d4af37, transparent)" },
  dividerDiamond: { width: 6, height: 6, background: "#d4af37", transform: "rotate(45deg)", flexShrink: 0 },
  badge: { width: 56, height: 56, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  systemGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, maxWidth: 880, width: "100%", marginTop: 12, position: "relative", zIndex: 1 },
  systemCard: (s) => ({ background: s.theme.bg, border: `1px solid ${s.theme.border}`, borderRadius: 12, padding: 0, minHeight: 170, overflow: "hidden", display: "flex", flexDirection: "column", color: s.theme.accent }),
  systemCardBtn: { background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: "26px 20px", flex: 1 },
  continueRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "8px 20px 14px", borderTop: "1px solid rgba(0,0,0,0.08)" },
  newInsteadBtn: { background: "none", border: "1px solid", borderRadius: 5, padding: "3px 8px", fontSize: 11, fontFamily: "'JetBrains Mono', monospace", cursor: "pointer" },
  setupWrap: { flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "40px 24px" },
  setupCard: { width: "100%", maxWidth: 720, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, padding: "28px 32px 24px", boxShadow: "inset 0 0 60px rgba(0,0,0,0.08)", position: "relative" },
  backLink: { background: "none", border: "none", color: "var(--textDim)", fontFamily: "var(--monoFont)", fontSize: 11, display: "flex", alignItems: "center", gap: 4, cursor: "pointer", padding: 0, marginBottom: 14 },
  title: { fontFamily: "var(--displayFont)", fontSize: 28, letterSpacing: 0.5, margin: "0 0 4px", color: "var(--text)" },
  subtitle: { fontSize: 15, color: "var(--textMuted)", margin: "0 0 20px", fontStyle: "italic" },
  label: { display: "block", fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "var(--accent)", margin: "16px 0 6px" },
  labelRow: { display: "flex", alignItems: "center", justifyContent: "space-between", margin: "16px 0 6px" },
  diceBtn: { display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "1px solid var(--border)", borderRadius: 5, padding: 4, color: "var(--textMuted)", cursor: "pointer" },
  randomizeAllBtn: { width: "100%", marginTop: 16, padding: "10px 0", background: "transparent", border: "1px dashed var(--border)", borderRadius: 6, color: "var(--textMuted)", fontFamily: "var(--monoFont)", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer" },
  input: { width: "100%", background: "var(--input)", border: "1px solid var(--border)", borderRadius: 6, padding: "10px 12px", color: "var(--text)", fontSize: 15 },
  classGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 },
  classCard: { background: "var(--panelFlat)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 10px", textAlign: "left", cursor: "pointer" },
  classCardActive: { border: "1px solid var(--accent)" },
  primaryBtn: { width: "100%", marginTop: 22, padding: "12px 0", background: "var(--accentStrong)", border: "1px solid var(--accent)", borderRadius: 6, color: "#fff", fontFamily: "var(--displayFont)", fontSize: 15, letterSpacing: 1, cursor: "pointer" },
  ghostBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "transparent", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 10px", color: "var(--textMuted)", fontSize: 12, cursor: "pointer", fontFamily: "var(--monoFont)" },
  footerCol: { marginTop: "auto", display: "flex", flexDirection: "column", gap: 6 },
  footerBtnRow: { display: "flex", gap: 6 },
  ghostBtnHalf: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, background: "transparent", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 6px", color: "var(--textMuted)", fontSize: 11, cursor: "pointer", fontFamily: "var(--monoFont)" },
  errorText: { color: "#c0504a", fontSize: 13, marginTop: 10 },
  playWrap: { flex: 1, display: "flex", minHeight: 0, height: "100%", overflow: "hidden" },
  sidebar: { width: 300, flexShrink: 0, background: "var(--sidebar)", borderRight: "1px solid var(--borderSoft)", padding: "36px 18px 18px", display: "flex", flexDirection: "column", gap: 4, overflowY: "auto", position: "relative" },
  collapsedRail: { width: 22, flexShrink: 0, background: "var(--sidebar)", borderRight: "1px solid var(--borderSoft)", border: "none", cursor: "pointer", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 14, color: "var(--textMuted)" },
  panelCollapseBtnInline: { position: "absolute", top: 10, right: 10, background: "transparent", border: "1px solid var(--border)", borderRadius: 5, padding: 4, color: "var(--textMuted)", cursor: "pointer", display: "flex" },
  rightPanel: { flexShrink: 0, background: "var(--sidebar)", borderLeft: "1px solid var(--borderSoft)", padding: "36px 14px 18px", overflowY: "auto", position: "relative", transition: "width .18s ease" },
  panelCollapseBtn: { position: "absolute", top: 10, left: 10, background: "transparent", border: "1px solid var(--border)", borderRadius: 5, padding: 4, color: "var(--textMuted)", cursor: "pointer", display: "flex" },
  rightPanelHeading: { display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--displayFont)", fontSize: 14, color: "var(--accent)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  rightSubSection: { marginBottom: 20 },
  rightSubHeaderBtn: { display: "flex", alignItems: "center", gap: 6, width: "100%", background: "none", border: "none", padding: 0, marginBottom: 10, cursor: "pointer", fontFamily: "var(--displayFont)", fontSize: 14, color: "var(--accent)", textTransform: "uppercase", letterSpacing: 0.5 },
  resourceLabel: { fontSize: 11, color: "var(--textMuted)", fontFamily: "var(--monoFont)", marginBottom: 3 },
  resourceSubnote: { fontSize: 10, color: "var(--textFaint)", fontStyle: "italic", marginTop: 2 },
  skillRowBtn: { display: "flex", alignItems: "center", background: "none", border: "none", padding: 0, color: "var(--text)", fontSize: 13, fontFamily: "var(--bodyFont)", textAlign: "left" },
  skillDescBox: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6, marginTop: 5, background: "var(--panelFlat)", border: "1px solid var(--border)", borderRadius: 6, padding: "6px 8px", fontSize: 12, color: "var(--textMuted)", lineHeight: 1.4 },
  companionCard: { background: "var(--panelFlat)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 12px", marginBottom: 10 },
  companionCardHead: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 },
  companionName: { fontFamily: "var(--displayFont)", fontSize: 14, color: "var(--text)" },
  companionRole: { fontSize: 11, color: "var(--textDim)", fontStyle: "italic", marginTop: 1 },
  companionMeta: { fontSize: 11, color: "var(--textMuted)", fontFamily: "var(--monoFont)", marginTop: 4 },
  sheetHeadingRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 },
  sheetHeadingBtn: { flex: 1, display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "var(--displayFont)", fontSize: 13, color: "var(--accent)", textTransform: "uppercase", letterSpacing: 0.5 },
  sheetHeadingText: { textAlign: "left" },
  sortToggleBtn: { display: "flex", alignItems: "center", gap: 3, background: "transparent", border: "1px solid var(--border)", borderRadius: 5, padding: "2px 6px", fontSize: 10, color: "var(--textMuted)", cursor: "pointer", fontFamily: "var(--monoFont)", marginTop: 6 },
  nestedToggleBtn: { display: "flex", alignItems: "center", gap: 4, background: "transparent", border: "none", padding: 0, fontSize: 11, color: "var(--textDim)", cursor: "pointer", fontFamily: "var(--monoFont)", marginBottom: 4 },
  notepadInput: { width: "100%", minHeight: 110, resize: "vertical", background: "var(--input)", border: "1px solid var(--border)", borderRadius: 6, padding: "8px 10px", color: "var(--text)", fontSize: 13, fontFamily: "var(--bodyFont)", lineHeight: 1.5 },
  itemLineRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 },
  removeX: { flexShrink: 0, background: "transparent", border: "none", color: "var(--textFaint)", cursor: "pointer", display: "flex", alignItems: "center", padding: 2, borderRadius: 4 },
  confirmRow: { display: "flex", alignItems: "center", gap: 6, background: "rgba(163,80,106,0.1)", borderRadius: 6, padding: "4px 8px" },
  confirmText: { fontSize: 12, color: "var(--textMuted)", flex: 1 },
  confirmYes: { fontSize: 11, background: "var(--accentStrong)", color: "#fff", border: "none", borderRadius: 4, padding: "2px 8px", cursor: "pointer", fontFamily: "var(--monoFont)" },
  confirmNo: { fontSize: 11, background: "transparent", color: "var(--textMuted)", border: "1px solid var(--border)", borderRadius: 4, padding: "2px 8px", cursor: "pointer", fontFamily: "var(--monoFont)" },
  statRow: { display: "flex", alignItems: "center", gap: 8 },
  barTrack: { flex: 1, height: 7, background: "var(--input)", borderRadius: 4, overflow: "hidden", border: "1px solid var(--borderSoft)" },
  barFill: { height: "100%", borderRadius: 4, transition: "width .4s ease" },
  statNum: { fontSize: 11, color: "var(--textMuted)", fontFamily: "var(--monoFont)", minWidth: 56, textAlign: "right" },
  sheetSection: { marginTop: 18 },
  sheetHeading: { display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--displayFont)", fontSize: 13, color: "var(--accent)", textTransform: "uppercase", letterSpacing: 0.5 },
  emptyNote: { fontSize: 13, color: "var(--textFaint)", fontStyle: "italic", margin: "6px 0 0" },
  itemList: { listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexDirection: "column", gap: 5 },
  itemLine: { fontSize: 14, color: "var(--textMuted)", paddingLeft: 10, borderLeft: "2px solid var(--border)" },
  sheetName: { fontFamily: "var(--displayFont)", fontSize: 19, margin: 0, color: "var(--text)" },
  sheetClass: { fontSize: 13, color: "var(--textMuted)", fontFamily: "var(--monoFont)", marginTop: 2 },
  sheetSub: { fontSize: 12, color: "var(--textDim)", fontStyle: "italic", marginTop: 2 },
  tokenRow: { display: "flex", alignItems: "center", gap: 6, marginTop: 14 },
  conditionBanner: { marginTop: 10, fontFamily: "var(--displayFont)", fontSize: 12, color: "var(--accentStrong)", border: "1px solid var(--accentStrong)", borderRadius: 6, padding: "5px 8px", textAlign: "center" },
  statBlock: { marginTop: 16, display: "flex", flexDirection: "column", gap: 8 },
  rumourStatus: { fontFamily: "var(--monoFont)", fontSize: 11, color: "var(--textFaint)" },
  flavorLine: { fontSize: 13, color: "var(--textMuted)", margin: "4px 0", lineHeight: 1.4 },
  tagWrap: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 },
  tag: { fontSize: 12, padding: "3px 8px", borderRadius: 999, fontFamily: "var(--monoFont)" },
  tagPositive: { background: "rgba(107,125,94,0.18)", color: "#5c6e4f", border: "1px solid rgba(107,125,94,0.4)" },
  tagNegative: { background: "rgba(163,80,106,0.14)", color: "var(--accentStrong)", border: "1px solid rgba(163,80,106,0.35)" },
  storyPane: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0, minHeight: 0, height: "100%" },
  storyScroll: { flex: 1, overflowY: "auto", padding: "24px 32px", display: "flex", flexDirection: "column", gap: 18 },
  dmBubble: { maxWidth: 660 },
  playerBubble: { maxWidth: 560, alignSelf: "flex-end", textAlign: "right" },
  dmLabel: { fontFamily: "var(--displayFont)", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--accent)", marginBottom: 4 },
  playerLabel: { fontFamily: "var(--monoFont)", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "var(--playerLabel)", marginBottom: 4 },
  dmTextWrap: { display: "flex", flexDirection: "column" },
  dmText: { fontSize: 18, lineHeight: 1.8, fontWeight: 450, color: "var(--text)", letterSpacing: "0.1px" },
  playerText: { fontSize: 16, lineHeight: 1.55, fontWeight: 450, color: "var(--playerText)", background: "var(--playerBg)", display: "inline-block", padding: "9px 13px", borderRadius: 8, border: "1px solid var(--playerBorder)" },
  thinking: { fontSize: 13, color: "var(--textDim)", fontStyle: "italic" },
  rollModeRow: { display: "flex", gap: 6, padding: "0 20px", marginTop: 8 },
  rollModeBtn: { flex: 1, padding: "5px 0", fontSize: 11, textTransform: "capitalize", fontFamily: "var(--monoFont)", background: "var(--panelFlat)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--textMuted)", cursor: "pointer" },
  rollModeBtnActive: { border: "1px solid var(--accent)", color: "var(--accent)" },
  inputUnit: { flex: 1, display: "flex", flexDirection: "column", border: "1px solid var(--border)", borderRadius: 8, background: "var(--input)" },
  toolbarBar: { display: "flex", alignItems: "center", gap: 1, padding: "3px 4px", borderBottom: "1px solid var(--border)", background: "var(--panelFlat)", borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  toolbarIconBtn: { width: 26, height: 24, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", borderRadius: 4, color: "var(--textMuted)", cursor: "pointer" },
  toolbarDivider: { width: 1, height: 15, background: "var(--border)", margin: "0 3px" },
  toolbarCollapseBtn: { width: 24, height: 22, marginLeft: "auto", display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "1px solid var(--border)", borderRadius: 4, color: "var(--textMuted)", cursor: "pointer" },
  toolbarCollapsedStrip: { display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", borderBottom: "1px solid var(--border)", background: "var(--panelFlat)", color: "var(--textMuted)", border: "none", cursor: "pointer", width: "100%", borderTopLeftRadius: 7, borderTopRightRadius: 7 },
  emojiPopover: { position: "absolute", bottom: "calc(100% + 6px)", left: 0, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.35)", zIndex: 20, width: 190 },
  emojiBtn: { background: "none", border: "none", fontSize: 16, cursor: "pointer", padding: 2, borderRadius: 4, lineHeight: 1 },
  rollOverlay: { position: "absolute", inset: 0, zIndex: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: "rgba(0,0,0,0.35)", cursor: "pointer", animation: "overlayIn .15s ease-out" },
  rollDiceRow: { display: "flex", gap: 28, alignItems: "center", justifyContent: "center" },
  rollCaption: { fontFamily: "var(--displayFont)", fontWeight: 600, letterSpacing: 0.5, textShadow: "0 2px 8px rgba(0,0,0,0.6)", transition: "opacity .2s" },
  diceMenuWrap: { position: "relative", display: "flex" },
  diceMenu: { position: "absolute", bottom: "calc(100% + 6px)", left: 0, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.35)", zIndex: 20, width: 208 },
  diceMenuBtn: { minHeight: 40, padding: "6px 0", fontFamily: "var(--monoFont)", fontSize: 13, background: "var(--panelFlat)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--text)", cursor: "pointer" },
  diceMenuBtnD20: { border: "1px solid var(--accent)", color: "var(--accent)" },
  inputBar: { display: "flex", gap: 10, padding: "14px 20px 20px", borderTop: "1px solid var(--borderSoft)" },
  dieBtn: { flexShrink: 0, width: 44, height: 44, borderRadius: 8, background: "var(--panelFlat)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  actionInputAttached: { flex: 1, background: "transparent", border: "none", padding: "10px 12px", color: "var(--text)", fontSize: 15, fontFamily: "var(--bodyFont)", resize: "none", outline: "none", borderBottomLeftRadius: 7, borderBottomRightRadius: 7 },
  sendBtn: { flexShrink: 0, width: 44, borderRadius: 8, background: "var(--accentStrong)", border: "1px solid var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
};
