import june from "./faces/june.webp";
import alex from "./faces/alex.webp";
import ines from "./faces/ines.webp";
import theo from "./faces/theo.webp";
import park from "./faces/park.webp";
import noor from "./faces/noor.webp";
import tomas from "./faces/tomas.webp";

export interface Line {
    who: string;
    text: string;
}

export interface Scene {
    title: string;
    group: boolean;
    memories: number;
    /** Multiplies every delay; below 1 plays faster. */
    pace?: number;
    cast: Record<string, { name: string; face: string }>;
    /** Messages already in the chat when it appears. */
    before: Line[];
    /** Messages that arrive while it plays. "you" types into the composer. */
    live: Line[];
}

export const scenes: Record<string, Scene> = {
    june: {
        title: "June",
        pace: 0.65,
        group: false,
        memories: 12,
        cast: { june: { name: "June", face: june }, you: { name: "Alex", face: alex } },
        before: [
            { who: "you", text: "I put the second cassette on her desk. \"It was taped under the drawer at reception. The porter watched me take it.\"" },
            { who: "june", text: "June turns the cassette over under the lamp. Her thumb stops where the label has been peeled off.\n\n\"Watched you, or let you?\" She slides the recorder across the desk and pushes a stack of files out of its way." },
            { who: "you", text: "\"Let me. He held the drawer open.\"" },
            { who: "june", text: "Rain ticks against the window. June writes something on the back of an envelope, looks at it, and puts the pen down.\n\n\"Nine days ago he told me he had never seen Dana Reyes.\" She nods at the chair. \"Sit. You're dripping on my floor plans.\"" },
        ],
        live: [
            { who: "you", text: "I sit down and press play. Mostly rain. Then a woman counting, very quietly." },
            { who: "june", text: "June leans in until her sleeve touches the recorder.\n\n\"Fifteen. Fourteen.\" She says the numbers along with the tape, under her breath. The next one comes late. When it does, her hand closes over the stop button.\n\n\"Play that again.\"" },
            { who: "you", text: "I rewind it. \"She says thirteen. The Halcyon doesn't have one.\"" },
            { who: "june", text: "She pulls the floor plan out from under your elbow and flattens it with both hands. Twelve. Fourteen. One finger stays on the line between them.\n\n\"The lift does.\" Her coat is already over her arm. The car keys land in front of you. \"You drive.\"" },
        ],
    },
    band: {
        title: "Roadside",
        group: true,
        memories: 9,
        cast: {
            ines: { name: "Ines", face: ines },
            theo: { name: "Theo", face: theo },
            park: { name: "Mr. Park", face: park },
            you: { name: "Alex", face: alex },
        },
        before: [
            { who: "park", text: "Mr. Park lowers the bonnet and wipes his hands on a napkin. Steam keeps coming out at the sides.\n\n\"Radiator. It won't start again tonight.\"" },
            { who: "you", text: "\"How far is the venue?\"" },
            { who: "park", text: "He looks at his watch, then down the empty road. \"Ninety kilometres.\"" },
            { who: "ines", text: "Ines kicks the front tyre, hard, and then again.\n\n\"I said it smelled wrong in Porto. You all said it was the rain.\"" },
        ],
        live: [
            { who: "you", text: "I look over at Theo. \"You drove the last stretch. Was the light on?\"" },
            { who: "theo", text: "Theo is sitting on the guardrail with the van key in his hand. He turns it over a few times.\n\n\"Since the petrol station.\"" },
            { who: "ines", text: "Ines stares at him. Then she walks off along the hard shoulder with her phone held up, looking for signal." },
            { who: "park", text: "Mr. Park opens the back doors and starts lifting cases out onto the grass. The bass first, then the small amp.\n\n\"There is a bus stop two kilometres back. Take what you can carry.\"" },
            { who: "you", text: "I pick up the snare and hold the cymbal bag out to Theo." },
            { who: "theo", text: "He takes the bag. After a moment he takes the snare as well." },
        ],
    },
    noor: {
        title: "Noor",
        group: false,
        memories: 41,
        cast: { noor: { name: "Noor", face: noor }, you: { name: "Alex", face: alex } },
        before: [
            { who: "noor", text: "You were quiet yesterday. I figured the week had you by the collar, so I let you be." },
            { who: "you", text: "It did. The interview was this morning." },
            { who: "noor", text: "The one with the four people on the panel. I had it down as Thursday. How did it go?" },
        ],
        live: [
            { who: "you", text: "I forgot the name of my own project. Then I got the job." },
            { who: "noor", text: "Wait. You got it?\n\nAlex. You told me in October you weren't even going to apply." },
            { who: "you", text: "I only sent it because you kept asking." },
            { who: "noor", text: "I asked twice. You did the rest at one in the morning with toast for dinner.\n\nCall your sister. Then come back and tell me what you're going to eat tonight, because it isn't toast." },
        ],
    },
    tomas: {
        title: "Tomas",
        group: false,
        memories: 7,
        pace: 0.85,
        cast: { tomas: { name: "Tomas", face: tomas }, you: { name: "Alex", face: alex } },
        before: [
            { who: "tomas", text: "Tomas ties off the bow line and tests it with his boot. The harbour is empty except for the gulls.\n\n\"Ferry's not coming. Not in this.\"" },
            { who: "you", text: "\"Then how do I get to the island?\"" },
            { who: "tomas", text: "He looks at your shoes, then at the water past the breakwater.\n\n\"You wait. Or you ask someone with a worse boat and less sense.\"" },
        ],
        live: [
            { who: "you", text: "I look at his boat. \"How much worse?\"" },
            { who: "tomas", text: "Tomas pulls his cap down. For a while he only watches the waves break.\n\n\"Get in the middle. Hold the thermos.\" He is already untying the line." },
        ],
    },
};
