import type { AssetRef, CompanionFeelings, CompanionRelationshipDefaults, CreatorTurnStep, CreatorTurnView, LorebookEntryView, MemoryItemView, ParticipantView, TimelineMessage } from "@app/api/generated/bindings";
import ines from "./faces/ines.webp";
import june from "./faces/june.webp";
import alex from "./faces/alex.webp";

const memory = (id: string, text: string, patch: Partial<MemoryItemView>): MemoryItemView => ({
    id,
    short_id: id,
    text,
    category: "plot_event",
    origin: "model",
    pinned: false,
    temperature: "hot",
    observed_at: null,
    observed_time_precision: null,
    token_count: null,
    cycle_label: null,
    ...patch,
});

/** Newest first, the way the memory page lists them. */
export const memories: MemoryItemView[] = [
    memory("m8", "The porter opened the drawer himself and let Alex take the second cassette.", { token_count: 21, cycle_label: "181-200" }),
    memory("m7", "The woman on the tape counts down from fifteen and says thirteen, a floor the Halcyon does not have.", { token_count: 27, cycle_label: "181-200", pinned: true }),
    memory("m6", "June has driven past the Halcyon every night since Dana Reyes went missing.", { category: "character_trait", token_count: 20, cycle_label: "161-180" }),
    memory("m5", "Alex promised June not to go into the lift alone.", { category: "relationship", token_count: 14, cycle_label: "141-160", pinned: true }),
    memory("m4", "The hotel's lift stops between twelve and fourteen for nine seconds after midnight.", { category: "world_detail", token_count: 21, cycle_label: "101-120" }),
    memory("m3", "June takes her coffee cold and will not say why.", { category: "character_trait", temperature: "cold", token_count: 13, cycle_label: "61-80" }),
    memory("m2", "Dana Reyes checked in under her mother's name and paid for nine nights.", { token_count: 19, cycle_label: "21-40" }),
    memory("m1", "Alex used to work the night desk at another hotel and knows how the key log is kept.", { category: "character_trait", temperature: "cold", token_count: 22, cycle_label: "1-20" }),
];

export interface Mood {
    closeness: number;
    trust: number;
    affection: number;
    feelings: CompanionFeelings;
}

export const bondDefaults: CompanionRelationshipDefaults = { closeness: 0.1, trust: 0.1, affection: 0.05, tension: 0 };

/** Noor's state before the chat plays, then after each message that arrives. */
export const moods: Mood[] = [
    { closeness: 0.44, trust: 0.51, affection: 0.38, feelings: { joy: 18, warmth: 46, affection: 34, sadness: 9, anger: 0, fear: 14 } },
    { closeness: 0.46, trust: 0.53, affection: 0.4, feelings: { joy: 61, warmth: 58, affection: 41, sadness: 4, anger: 0, fear: 6 } },
    { closeness: 0.46, trust: 0.53, affection: 0.4, feelings: { joy: 61, warmth: 58, affection: 41, sadness: 4, anger: 0, fear: 6 } },
    { closeness: 0.49, trust: 0.57, affection: 0.44, feelings: { joy: 68, warmth: 74, affection: 55, sadness: 2, anger: 0, fear: 3 } },
    { closeness: 0.49, trust: 0.57, affection: 0.44, feelings: { joy: 68, warmth: 74, affection: 55, sadness: 2, anger: 0, fear: 3 } },
];

const portrait: AssetRef = { asset_id: "ines", url: ines };

export const creatorRequest = "Bass player in a band that is always broke. Blunt, funny when she's angry, loyal. Give her a portrait too.";

const steps: CreatorTurnStep[] = [
    { kind: "text", text: "A bass player who says what everyone else is thinking. Here is a first version of her." },
    { kind: "tool", index: 0 },
    { kind: "tool", index: 1 },
    { kind: "tool", index: 2 },
    { kind: "text", text: "She is called Ines, and she keeps the band's money in a biscuit tin. Should she already know your persona, or meet them in the first scene?" },
];

/** The creator's turn with the first `shown` steps of its reply done; the next tool call is still running. */
export function creatorTurn(shown: number): CreatorTurnView {
    const done = steps.slice(0, shown);
    const next = steps[shown];
    const running = next?.kind === "tool";
    return {
        id: "turn",
        message: creatorRequest,
        reply: "",
        reasoning: "",
        status: "succeeded",
        job_id: "job",
        base_proposal_id: "base",
        result_proposal_id: shown >= steps.length ? "result" : null,
        regenerated: false,
        regenerable: false,
        references: [],
        images: [],
        tools: ["set_name", "write_definition", "generate_image"].map((name, index) => ({
            name,
            status: running && next.index === index ? "running" : "succeeded",
            image: name === "generate_image" && !(running && next.index === index) ? { asset: portrait, job_id: null, failed: false } : null,
        })),
        steps: running ? [...done, next] : done,
    };
}
export const creatorSteps = steps.length;

const entry = (id: string, ordinal: number, title: string, keywords: string[], content: string, always = false): LorebookEntryView => ({
    id,
    title,
    enabled: true,
    always_active: always,
    keywords,
    secondary_keywords: [],
    secondary_logic: "and_any",
    case_sensitive: false,
    keyword_mode: "literal",
    content,
    priority: 0,
    ordinal,
    revision: 1,
    created_at: 0,
    updated_at: 0,
});

export const lorebook: LorebookEntryView[] = [
    entry("e1", 0, "The Halcyon", [], "A nineteen-storey hotel by the ring road, half closed since the fire. The night staff outnumber the guests.", true),
    entry("e2", 1, "The lift", ["lift", "elevator", "thirteen"], "Installed the year before the hotel opened. The panel has no button for thirteen. After midnight it stops there anyway."),
    entry("e3", 2, "The night porter", ["porter", "reception", "Mr. Lund"], "Has worked the desk for thirty-one years. Never lies about what he saw, only about when."),
    entry("e4", 3, "Dana Reyes", ["Dana", "Reyes", "room 1204"], "Structural engineer. Asked for the original floor plans on her second night and did not check out."),
];

export const lorebookCast: ParticipantView[] = [
    { id: "june", role: "character", name: "June", character_id: "june", avatar: { asset_id: "june", url: june } },
    { id: "you", role: "user", name: "Alex", character_id: null, avatar: { asset_id: "alex", url: alex } },
];

/** Messages from the Halcyon story; each brings in the entries whose keywords it uses. */
export const lorebookLines: { who: "june" | "you"; text: string }[] = [
    { who: "you", text: "The lift stopped at thirteen again. The porter didn't even look up from the desk." },
    { who: "june", text: "June turns the floor plan to the light. \"Room 1204. That was Dana's room.\"" },
];

const shownAt = Date.now() - 60_000;

export function lorebookMessage(line: { who: string; text: string }, index: number): TimelineMessage {
    return {
        id: `l${index}`,
        role: line.who === "you" ? "user" : "assistant",
        author_participant_id: line.who,
        parts: [{ type: "text", text: line.text }],
        reasoning: null,
        created_at: shownAt,
        effective_time: shownAt,
        candidate_index: null,
        candidate_count: 1,
        pinned: false,
        scene_image: null,
    };
}
