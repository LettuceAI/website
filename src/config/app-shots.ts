/**
 * Screenshots of the app shown on the home page. A shot without a `src` renders as a
 * labelled placeholder, so the page shows which capture is still missing.
 */
export interface AppShot {
    src: string | null;
    /** A phone capture of the same screen, shown instead on narrow screens. */
    phoneSrc?: string;
    alt: string;
    /** `crop` is a tight cut of one part of a desktop screen, shown without the window frame. */
    device: "desktop" | "phone" | "crop";
    /** Width over height of a `crop` image. */
    aspect?: string;
}

export const appShots = {
    homePhone: { src: "/images/app/home-phone.webp", device: "phone", alt: "The list of chats on the phone app, each in its character's colors" },
    memory: { src: "/images/app/memory-list.webp", device: "crop", aspect: "1160/1330", alt: "The facts the app saved from a detective story, each marked with its kind" },
    companion: { src: "/images/app/companion-chat-phone.webp", device: "phone", alt: "A chat with a companion who remembers what you told her last week" },
    creator: { src: "/images/app/creator-full.webp", device: "crop", aspect: "2360/1722", alt: "Making a new character by describing them in a chat" },
    lorebook: { src: "/images/app/lorebook-full.webp", phoneSrc: "/images/app/lorebook-phone.webp", device: "crop", aspect: "2360/1722", alt: "A lorebook with world entries and the keywords that bring them in" },
} satisfies Record<string, AppShot>;
