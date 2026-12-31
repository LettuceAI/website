import { useState, useSyncExternalStore } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, ChevronRight, Copy, Download } from "lucide-react";
import { FaAndroid, FaApple, FaLinux, FaWindows } from "react-icons/fa";
import type { IconType } from "react-icons";
import { SEO } from "@/components/common/SEO";
import { softwareSchema } from "@/config/schemas";
import { useLatestRelease, useStableVersions, type DesktopBuilds, type ReleaseChannel } from "@/hooks/useLatestRelease";
import { cn } from "@/lib/utils";
import { Band } from "@/components/landing/Band";
import { PageHeader } from "@/components/common/PageHeader";

const releasesUrl = "https://github.com/LettuceAI/app/releases";

const linuxGpuCheckCommand =
    "lspci | grep -iE 'vga|3d|display' | sed 's/.*: //' | awk '{if(/NVIDIA|GeForce|Quadro|RTX|GTX/){print \"Nvidia \"$0; d=1} else if(/AMD|ATI|Radeon/){print \"AMD \"$0; d=1}} END{if(!d) print \"no GPU (integrated only)\"}'";

const windowsGpuCheckCommand =
    'Get-WmiObject Win32_VideoController | ForEach-Object { $n = $_.Name; if($n -match \'NVIDIA|GeForce|RTX|GTX|Quadro\'){$script:d=1; "Nvidia $n"} elseif($n -match \'AMD|Radeon|ATI\'){$script:d=1; "AMD $n"} }; if(!$d){"no GPU (integrated only)"}';

type PlatformKey = "android" | "macos" | "windows" | "linux";

type Build = { name: string; hint: string; href: string; button?: string };

type Platform = {
    key: PlatformKey;
    name: string;
    icon: IconType;
    requirement: string;
    version: string;
    builds: Build[];
    releaseUrl: string;
    loading: boolean;
};

const noSubscribe = () => () => {};

function detectPlatform(): PlatformKey | null {
    const agent = navigator.userAgent;
    if (/android/i.test(agent)) return "android";
    if (/iphone|ipad/i.test(agent)) return null;
    if (/windows/i.test(agent)) return "windows";
    if (/mac os/i.test(agent)) return "macos";
    if (/linux/i.test(agent)) return "linux";
    return null;
}

function formatDate(value: string) {
    if (!value) return "";
    return new Date(value).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
}

function Pending({ platform }: { platform: Platform }) {
    if (platform.loading) return <p className="py-4 text-[15px] text-white/55">Looking up the latest version…</p>;
    return (
        <a href={platform.releaseUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-4 text-[15px] font-semibold text-white/85 hover:text-white">
            Get it from GitHub releases
            <ArrowUpRight className="h-4 w-4 text-white/45" />
        </a>
    );
}

function BuildRow({ build }: { build: Build }) {
    return (
        <a href={build.href} className="group -mx-3 flex items-center justify-between gap-4 rounded-lg px-3 py-3.5 transition-colors hover:bg-surface-hover">
            <span className="min-w-0">
                <span className="block text-[17px] font-semibold text-white">{build.name}</span>
                <span className="mt-0.5 block text-[15px] leading-snug text-white/60">{build.hint}</span>
            </span>
            <Download className="h-5 w-5 shrink-0 text-white/45 transition-colors group-hover:text-white" />
        </a>
    );
}

/** The visitor's own system: one big button for the usual build, the others beside it. */
function MyPlatform({ platform }: { platform: Platform }) {
    const Icon = platform.icon;
    const [main, ...others] = platform.builds;
    return (
        <div className="grid gap-x-16 gap-y-10 rounded-2xl bg-surface-card p-6 sm:p-10 lg:grid-cols-2">
            <div className="flex flex-col items-start">
                <Icon className="h-12 w-12 text-white" />
                <h2 className="mt-8 text-3xl font-bold tracking-tight text-white sm:text-5xl">{platform.name}</h2>
                <p className="mt-3 text-base text-white/60 sm:text-lg">
                    {platform.requirement}
                    {platform.version && `, version ${platform.version}`}
                </p>
                {main ? (
                    <a href={main.href} className="mt-8 inline-flex h-12 items-center gap-2.5 rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary/85">
                        <Download className="h-[18px] w-[18px]" />
                        {main.button ?? `Download for ${platform.name}`}
                    </a>
                ) : (
                    !platform.loading && (
                        <a href={platform.releaseUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex h-12 items-center gap-2.5 rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary/85">
                            Open GitHub releases
                            <ArrowUpRight className="h-[18px] w-[18px]" />
                        </a>
                    )
                )}
            </div>
            {!main && (
                <p className="self-end text-lg leading-relaxed text-white/70">
                    {platform.loading ? "Looking up the latest version…" : `The list of builds could not be loaded just now. Every ${platform.name} build is on the releases page.`}
                </p>
            )}
            {main && (
                <div className="self-end">
                    {others.length > 0 ? (
                        <>
                            <p className="text-[15px] leading-relaxed text-white/60">{main.hint}</p>
                            <p className="mt-8 text-lg font-semibold text-white">Other builds</p>
                            <div className="mt-2">
                                {others.map((build) => (
                                    <BuildRow key={build.href} build={build} />
                                ))}
                            </div>
                        </>
                    ) : (
                        <p className="text-lg leading-relaxed text-white/70">{main.hint}</p>
                    )}
                </div>
            )}
        </div>
    );
}

function PlatformCard({ platform }: { platform: Platform }) {
    const Icon = platform.icon;
    return (
        <div className="rounded-2xl bg-surface-card p-6 sm:p-8">
            <div className="flex items-center gap-3.5">
                <Icon className="h-7 w-7 shrink-0 text-white" />
                <h2 className="text-2xl font-bold tracking-tight text-white">{platform.name}</h2>
            </div>
            <p className="mt-2 text-[15px] text-white/60">
                {platform.requirement}
                {platform.version && `, version ${platform.version}`}
            </p>
            <div className="mt-5">
                {platform.builds.map((build) => (
                    <BuildRow key={build.href} build={build} />
                ))}
                {platform.builds.length === 0 && <Pending platform={platform} />}
            </div>
        </div>
    );
}

function CopyLine({ code }: { code: string }) {
    const [copied, setCopied] = useState(false);
    return (
        <div className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3.5">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-sm text-white/75">{code}</code>
            <button
                type="button"
                aria-label="Copy command"
                onClick={async () => {
                    try {
                        await navigator.clipboard.writeText(code);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1500);
                    } catch {
                        setCopied(false);
                    }
                }}
                className="shrink-0 text-white/40 transition-colors hover:text-white"
            >
                {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </button>
        </div>
    );
}

function GpuCheck() {
    const [os, setOs] = useState<"windows" | "linux">("windows");
    return (
        <div className="min-w-0 rounded-2xl bg-surface-card p-6 sm:p-8">
            <h3 className="text-xl font-semibold text-white">Not sure which graphics card you have?</h3>
            <p className="mt-2 leading-relaxed text-white/65">Run this and it prints NVIDIA, AMD or integrated only.</p>
            <div className="mt-5 inline-flex flex-wrap rounded-lg bg-surface p-1">
                {(
                    [
                        ["windows", "Windows, in PowerShell"],
                        ["linux", "Linux, in a terminal"],
                    ] as const
                ).map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setOs(key)}
                        className={cn("rounded-md px-4 py-1.5 text-sm font-medium transition-colors", os === key ? "bg-surface-hover text-white" : "text-white/55 hover:text-white/80")}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div className="mt-4">
                <CopyLine code={os === "windows" ? windowsGpuCheckCommand : linuxGpuCheckCommand} />
            </div>
        </div>
    );
}

const buildGuide = [
    { name: "Standard", body: "The right one for almost everyone, on Windows and Linux. Local models run on AMD, Intel and NVIDIA graphics through Vulkan, or on the processor if you have no graphics card." },
    { name: "NVIDIA (CUDA)", body: "For running local models on an NVIDIA graphics card, on Windows and Linux. It is a bigger download and only needs a recent NVIDIA driver." },
    { name: "Mac", body: "Pick Apple Silicon for M1 and newer, or Intel for older Macs. Both can run local models on the GPU through Metal." },
];

const legacyBuildGuide = [
    { name: "CPU", body: "Works on every computer. Pick it if you only use cloud providers, or if you are unsure." },
    { name: "NVIDIA (CUDA)", body: "Runs local models on an NVIDIA graphics card, on Windows and Linux. Needs CUDA installed." },
    { name: "Vulkan", body: "Runs local models on AMD or Intel graphics, on Windows and Linux. Also a fallback if CUDA gives you trouble." },
    { name: "Metal", body: "Runs local models on the GPU of Apple Silicon Macs (M1 and newer). Intel Macs should start with the CPU build." },
];

const standardHint = "Works on every PC. Local models use your graphics card, or the processor if you have none.";
const cudaHint = "Local models on an NVIDIA graphics card.";

/** 2.x shipped the processor and Vulkan builds separately. */
function legacyBuilds(set: DesktopBuilds): Build[] {
    return [
        set.cpu && { name: "CPU", hint: "Works everywhere. Start here if you use cloud providers.", href: set.cpu, button: "Download CPU" },
        set.cuda && { name: "NVIDIA (CUDA)", hint: cudaHint, href: set.cuda, button: "Download NVIDIA (CUDA)" },
        set.vulkan && { name: "Vulkan", hint: "Local models on AMD or Intel graphics.", href: set.vulkan, button: "Download Vulkan" },
    ].filter(Boolean) as Build[];
}

function windowsBuilds(set: DesktopBuilds | undefined): Build[] {
    if (set?.cpu || set?.vulkan) return legacyBuilds(set);
    return [
        set?.standard && { name: "Standard", hint: standardHint, href: set.standard },
        set?.cuda && { name: "NVIDIA (CUDA)", hint: cudaHint, href: set.cuda },
    ].filter(Boolean) as Build[];
}

function linuxBuilds(set: DesktopBuilds | undefined): Build[] {
    if (set?.cpu || set?.vulkan) return legacyBuilds(set);
    return [
        set?.standard && { name: "Standard", hint: standardHint, href: set.standard },
        set?.standardDeb && { name: "Standard, .deb", hint: "The same build as a package for Debian and Ubuntu.", href: set.standardDeb },
        set?.cuda && { name: "NVIDIA (CUDA)", hint: cudaHint, href: set.cuda },
        set?.cudaDeb && { name: "NVIDIA (CUDA), .deb", hint: "The NVIDIA build as a package for Debian and Ubuntu.", href: set.cudaDeb },
    ].filter(Boolean) as Build[];
}

export function DownloadPage() {
    const [searchParams] = useSearchParams();
    const platformParam = searchParams.get("platform");
    const channel: ReleaseChannel = searchParams.get("channel") === "dev" ? "dev" : "release";
    const fromUpdate = searchParams.get("source") === "in-app-update";
    const releaseParam = searchParams.get("release")?.trim() || "";
    const announcesNext = fromUpdate && releaseParam === "v3.0.0";
    const releaseTag = announcesNext ? "" : releaseParam;
    const requestedVersion = announcesNext ? "" : searchParams.get("version")?.trim() || "";
    const fallbackUrl = (!announcesNext && searchParams.get("fallback")?.trim()) || releasesUrl;

    const requested: PlatformKey | null =
        platformParam === "android" || platformParam === "windows" || platformParam === "linux" || platformParam === "macos" ? platformParam : null;
    const detected = useSyncExternalStore(noSubscribe, detectPlatform, () => null);
    const mine = requested ?? detected;

    const android = useLatestRelease({ family: "android", channel, releaseTag: !requested || requested === "android" ? releaseTag || undefined : undefined });
    const desktop = useLatestRelease({
        family: "desktop",
        channel,
        releaseTag: requested !== "android" ? releaseTag || undefined : undefined,
    });

    const desktopVersion = desktop.version || requestedVersion;
    const androidVersion = android.version || requestedVersion;
    const d = desktop.downloads;
    const newVersion = requestedVersion || (requested === "android" ? androidVersion : desktopVersion);
    const legacyAndroid = android.tag.startsWith("android-");
    const legacyDesktop = desktop.tag.startsWith("desktop-");

    const versions = useStableVersions();
    const pickedVersion = versions.includes(releaseTag) ? releaseTag : "";
    const isOlder = pickedVersion !== "" && pickedVersion !== versions[0];
    const olderVersions = versions.slice(1).filter((version) => version !== pickedVersion);

    const splitMac = Boolean(d.macos?.appleSiliconCpu || d.macos?.intelCpu);
    const legacyMacBuilds = [
        d.macos?.appleSilicon && { name: "Apple Silicon, Metal", hint: "M1 and newer. Local models run on the GPU.", href: d.macos.appleSilicon },
        d.macos?.appleSiliconCpu && { name: "Apple Silicon, CPU", hint: "M1 and newer, without GPU acceleration.", href: d.macos.appleSiliconCpu },
        d.macos?.intel && { name: "Intel, Metal", hint: "Intel Macs with GPU acceleration.", href: d.macos.intel },
        d.macos?.intelCpu && { name: "Intel, CPU", hint: "The safe choice on Intel Macs.", href: d.macos.intelCpu },
    ].filter(Boolean) as Build[];
    const macBuilds = [
        d.macos?.appleSilicon && { name: "Apple Silicon", hint: "For M1 and newer.", href: d.macos.appleSilicon, button: "Download for Apple Silicon" },
        d.macos?.intel && { name: "Intel", hint: "For Macs from before M1.", href: d.macos.intel, button: "Download for Intel Macs" },
    ].filter(Boolean) as Build[];

    const platforms: Platform[] = [
        {
            key: "android",
            name: "Android",
            icon: FaAndroid,
            requirement: legacyAndroid ? "Android 7 or newer" : "Android 12 or newer, 64-bit",
            version: androidVersion,
            builds: android.downloads.android ? [{ name: "APK", hint: "Open the file to install. Your phone may ask you to allow installs from the browser.", href: android.downloads.android }] : [],
            releaseUrl: android.releaseUrl || fallbackUrl,
            loading: android.loading,
        },
        { key: "windows", name: "Windows", icon: FaWindows, requirement: "Windows 10 or 11", version: desktopVersion, builds: windowsBuilds(d.windows), releaseUrl: desktop.releaseUrl || fallbackUrl, loading: desktop.loading },
        { key: "macos", name: "macOS", icon: FaApple, requirement: "macOS 11 or newer", version: desktopVersion, builds: splitMac ? legacyMacBuilds : macBuilds, releaseUrl: desktop.releaseUrl || fallbackUrl, loading: desktop.loading },
        { key: "linux", name: "Linux", icon: FaLinux, requirement: "64-bit", version: desktopVersion, builds: linuxBuilds(d.linux), releaseUrl: desktop.releaseUrl || fallbackUrl, loading: desktop.loading },
    ];

    const own = platforms.find((platform) => platform.key === mine);
    const others = platforms.filter((platform) => platform !== own);
    const released = formatDate(desktop.publishedAt || android.publishedAt);

    return (
        <>
            <SEO
                title="Download"
                description="Download LettuceAI for Android, Windows, macOS and Linux. Free and open source, no account needed."
                path="/download"
                jsonLd={softwareSchema}
            />
            <main className="bg-surface">
                <section className="mx-auto max-w-[1280px] px-6 pb-14 pt-32 sm:px-10 sm:pb-20 sm:pt-40">
                    <PageHeader
                        title={fromUpdate ? "Update LettuceAI" : isOlder ? `LettuceAI ${pickedVersion}` : "Download LettuceAI"}
                        lead={
                            fromUpdate
                                ? `${newVersion ? `Version ${newVersion} is out.` : "A new version is out."} Download the build for your system below.`
                                : isOlder
                                  ? `This is an older version. The newest one is ${versions[0]}.`
                                  : "Free for Android, Windows, macOS and Linux. No account, no subscription. Install it, add a key or a local model, and start a chat."
                        }
                    >
                        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-white/55">
                            {channel === "dev" && <span className="text-amber-300/80">Development builds</span>}
                            {released && <span>Released {released}</span>}
                            <Link to={desktopVersion.startsWith("3.0.") ? "/3.0" : "/changelog"} className="font-medium text-white/85 underline decoration-white/25 underline-offset-4 hover:text-white">
                                What's new
                            </Link>
                            {isOlder && (
                                <Link to="/download" className="font-medium text-white/85 underline decoration-white/25 underline-offset-4 hover:text-white">
                                    Get the newest version
                                </Link>
                            )}
                        </p>
                    </PageHeader>

                    <div className="mt-14 space-y-2">
                        {own && <MyPlatform platform={own} />}
                        <div className={cn("grid grid-cols-1 gap-2", own ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
                            {others.map((platform) => (
                                <PlatformCard key={platform.key} platform={platform} />
                            ))}
                        </div>
                    </div>

                    {channel === "release" && olderVersions.length > 0 && (
                        <div className="mt-12">
                            <h2 className="text-xl font-semibold text-white">Older versions</h2>
                            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                                {olderVersions.map((version) => (
                                    <li key={version}>
                                        <Link to={`/download?release=${version}`} className="text-[15px] font-medium text-white/70 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-white/60">
                                            {version}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <a href={releasesUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-semibold text-white/85 transition-colors hover:text-white">
                        All releases on GitHub
                        <ArrowUpRight className="h-4 w-4 text-white/45" />
                    </a>
                </section>

                <Band>
                    <div className="grid grid-cols-1 gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
                        <h2 className="text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">Which build do I need?</h2>
                        <p className="text-base leading-relaxed text-white/70 sm:text-lg">
                            The builds only differ in how they run models on your own computer. If you connect to a provider with an API
                            key, any of them works.
                        </p>
                    </div>
                    <dl className="mt-12 border-t border-white/10">
                        {(legacyDesktop ? legacyBuildGuide : buildGuide).map((item) => (
                            <div key={item.name} className="grid gap-x-16 gap-y-1 border-b border-white/10 py-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
                                <dt className="text-xl font-semibold text-white">{item.name}</dt>
                                <dd className="text-base leading-relaxed text-white/65">{item.body}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-12 grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
                        <GpuCheck />
                        <div className="flex flex-col items-start rounded-2xl bg-[#b7c48f] p-6 text-[#1b1f10] sm:p-8">
                            <h3 className="text-xl font-semibold">What you need</h3>
                            <p className="mt-2 leading-relaxed text-[#1b1f10]/80">
                                About 2 GB of free space on every platform. Running models on your own computer needs more memory and
                                storage, depending on the model.
                            </p>
                            <Link to="/docs/models" className="mt-auto inline-flex items-center gap-0.5 pt-6 text-[15px] font-semibold">
                                Running models locally
                                <ChevronRight strokeWidth={2.75} className="mt-px h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </Band>
            </main>
        </>
    );
}
