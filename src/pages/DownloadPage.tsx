import { useState, useSyncExternalStore } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, ChevronRight, Copy, Download } from "lucide-react";
import { FaAndroid, FaApple, FaLinux, FaWindows } from "react-icons/fa";
import { SiArchlinux, SiDebian } from "react-icons/si";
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

/** One thing to download, or a command to copy. */
type Option = { name: string; body: string; icon?: IconType; href?: string; label?: string; command?: string };

/** What one build offers. A platform with several builds lets the visitor switch between them. */
type Build = { name: string; hint: string; options: Option[] };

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

function useCopy(text: string) {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            setCopied(false);
        }
    };
    return { copied, copy };
}

function CopyLine({ code }: { code: string }) {
    const { copied, copy } = useCopy(code);
    return (
        <div className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3.5">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-sm text-white/75">{code}</code>
            <button type="button" aria-label="Copy command" onClick={copy} className="shrink-0 text-white/40 transition-colors hover:text-white">
                {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
            </button>
        </div>
    );
}

function Segments<Key extends string>({ options, value, onChange }: { options: readonly (readonly [Key, string])[]; value: Key; onChange: (key: Key) => void }) {
    return (
        <div className="inline-flex flex-wrap rounded-lg bg-surface p-1">
            {options.map(([key, label]) => (
                <button
                    key={key}
                    type="button"
                    aria-pressed={value === key}
                    onClick={() => onChange(key)}
                    className={cn("rounded-md px-4 py-1.5 text-sm font-medium transition-colors", value === key ? "bg-surface-hover text-white" : "text-white/55 hover:text-white/80")}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

function useBuild(builds: Build[]) {
    const [picked, setPicked] = useState("");
    const build = builds.find((item) => item.name === picked) ?? builds[0];
    const tabs = builds.length > 1 && <Segments options={builds.map((item) => [item.name, item.name] as const)} value={build.name} onChange={setPicked} />;
    return { build, tabs };
}

function OptionAction({ option }: { option: Option }) {
    if (option.command) return <CopyLine key={option.command} code={option.command} />;
    return (
        <a href={option.href} className="flex h-12 items-center justify-center gap-2.5 rounded-xl bg-primary px-5 text-base font-semibold text-white transition-colors hover:bg-primary/85">
            <Download className="h-[18px] w-[18px]" />
            {option.label ?? "Download"}
        </a>
    );
}

function OptionColumn({ option }: { option: Option }) {
    const Icon = option.icon;
    return (
        <div className="flex min-w-0 flex-col py-6 first:pt-0 last:pb-0 lg:px-8 lg:py-0 lg:first:pl-0 lg:last:pr-0">
            <h3 className="flex items-center gap-3 text-lg font-semibold text-white">
                {Icon && <Icon className="h-5 w-5 shrink-0 text-white/85" />}
                {option.name}
            </h3>
            <p className="mb-5 mt-2 text-[15px] leading-relaxed text-white/60">{option.body}</p>
            <div className="mt-auto">
                <OptionAction option={option} />
            </div>
        </div>
    );
}

/** The visitor's own system, with every download as a column of its own. */
function MyPlatform({ platform }: { platform: Platform }) {
    const Icon = platform.icon;
    const { build, tabs } = useBuild(platform.builds);
    const only = build?.options.length === 1 ? build.options[0] : undefined;
    return (
        <div className="rounded-2xl bg-surface-card p-6 sm:p-10">
            <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2 lg:items-center">
                <div className="flex items-center gap-5 sm:gap-6">
                    <Icon className="h-12 w-12 shrink-0 text-white sm:h-16 sm:w-16" />
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{platform.name}</h2>
                        <p className="mt-1.5 text-base text-white/60 sm:text-lg">
                            {platform.requirement}
                            {platform.version && `, version ${platform.version}`}
                        </p>
                    </div>
                </div>
                {!build && <Pending platform={platform} />}
                {build && (
                    <div>
                        {tabs}
                        <p className={cn("text-[15px] leading-relaxed text-white/60", tabs && "mt-3 lg:min-h-[2lh]")}>{only ? only.body : build.hint}</p>
                        {only && (
                            <div className="mt-5">
                                <OptionAction option={only} />
                            </div>
                        )}
                    </div>
                )}
            </div>
            {build && !only && (
                <div className="mt-8 grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 pt-8 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:divide-x lg:divide-y-0">
                    {build.options.map((option) => (
                        <OptionColumn key={option.name} option={option} />
                    ))}
                </div>
            )}
        </div>
    );
}

const rowClass = "group -mx-3 flex w-[calc(100%+1.5rem)] items-center justify-between gap-4 rounded-lg px-3 py-3 text-left transition-colors hover:bg-surface-hover";

function OptionRow({ option }: { option: Option }) {
    const { copied, copy } = useCopy(option.command ?? "");
    const Icon = option.icon;
    const text = (
        <span className="flex min-w-0 items-center gap-3.5">
            {Icon && <Icon className="h-5 w-5 shrink-0 text-white/75" />}
            <span className="min-w-0">
                <span className="block text-[17px] font-semibold text-white">{option.name}</span>
                <span className="mt-0.5 block text-[15px] leading-snug text-white/60">{option.command ? <code className="text-sm">{option.command}</code> : option.body}</span>
            </span>
        </span>
    );
    const iconClass = "h-5 w-5 shrink-0 text-white/45 transition-colors group-hover:text-white";
    if (option.command) {
        return (
            <button type="button" onClick={copy} aria-label={`Copy the command for ${option.name}`} className={rowClass}>
                {text}
                {copied ? <Check className="h-5 w-5 shrink-0 text-primary" /> : <Copy className={iconClass} />}
            </button>
        );
    }
    return (
        <a href={option.href} className={rowClass}>
            {text}
            <Download className={iconClass} />
        </a>
    );
}

function PlatformCard({ platform }: { platform: Platform }) {
    const Icon = platform.icon;
    const { build, tabs } = useBuild(platform.builds);
    return (
        <div className="rounded-2xl bg-surface-card p-6 sm:p-8">
            <div className="flex items-center gap-4">
                <Icon className="h-10 w-10 shrink-0 text-white" />
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">{platform.name}</h2>
                    <p className="text-[15px] leading-snug text-white/60">
                        {platform.requirement}
                        {platform.version && `, version ${platform.version}`}
                    </p>
                </div>
            </div>
            <div className="mt-6 border-t border-white/10 pt-4">
                {tabs && <div className="mb-3 mt-1">{tabs}</div>}
                {build ? build.options.map((option) => <OptionRow key={option.name} option={option} />) : <Pending platform={platform} />}
            </div>
        </div>
    );
}

const gpuCheckSystems = [
    ["windows", "Windows, in PowerShell"],
    ["linux", "Linux, in a terminal"],
] as const;

function GpuCheck() {
    const [os, setOs] = useState<"windows" | "linux">("windows");
    return (
        <div className="min-w-0 rounded-2xl bg-surface-card p-6 sm:p-8">
            <h3 className="text-xl font-semibold text-white">Not sure which graphics card you have?</h3>
            <p className="mt-2 leading-relaxed text-white/65">Run this and it prints NVIDIA, AMD or integrated only.</p>
            <div className="mt-5">
                <Segments options={gpuCheckSystems} value={os} onChange={setOs} />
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
    return single("The builds only differ in how they run models on your own computer.", [
        set.cpu && { name: "CPU", body: "Works everywhere. Start here if you use cloud providers.", href: set.cpu },
        set.cuda && { name: "NVIDIA (CUDA)", body: cudaHint, href: set.cuda },
        set.vulkan && { name: "Vulkan", body: "Local models on AMD or Intel graphics.", href: set.vulkan },
    ]);
}

function single(hint: string, options: (Option | "" | undefined)[]): Build[] {
    const found = options.filter(Boolean) as Option[];
    return found.length > 0 ? [{ name: "", hint, options: found }] : [];
}

function windowsBuilds(set: DesktopBuilds | undefined): Build[] {
    if (set?.cpu || set?.vulkan) return legacyBuilds(set);
    return single("Start with Standard. NVIDIA (CUDA) is a bigger download that only helps if you run models on your own NVIDIA card.", [
        set?.standard && { name: "Standard", body: standardHint, href: set.standard, label: "Download installer" },
        set?.cuda && { name: "NVIDIA (CUDA)", body: cudaHint, href: set.cuda, label: "Download installer" },
    ]);
}

function linuxBuilds(set: DesktopBuilds | undefined, onAur: boolean): Build[] {
    if (set?.cpu || set?.vulkan) return legacyBuilds(set);
    const build = (name: string, hint: string, aur: string, appImage?: string, deb?: string): Build | null => {
        if (!appImage && !deb) return null;
        const options = [
            deb && { name: "Debian and Ubuntu", body: "A .deb package you install with apt.", icon: SiDebian, href: deb, label: "Download .deb" },
            onAur && { name: "Arch Linux", body: "From the AUR, with yay or another helper.", icon: SiArchlinux, command: `yay -S ${aur}` },
            appImage && { name: "Other distributions", body: "An AppImage, one file that runs without installing.", icon: FaLinux, href: appImage, label: "Download AppImage" },
        ].filter(Boolean) as Option[];
        return { name, hint, options };
    };
    return [
        build("Standard", standardHint, "lettuceai-bin", set?.standard, set?.standardDeb),
        build("NVIDIA (CUDA)", cudaHint, "lettuceai-cuda-bin", set?.cuda, set?.cudaDeb),
    ].filter((item) => item !== null);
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
    const macBuilds = splitMac
        ? single("M1 and newer are Apple Silicon. Older Macs are Intel.", [
              d.macos?.appleSilicon && { name: "Apple Silicon, Metal", body: "Local models run on the GPU.", href: d.macos.appleSilicon },
              d.macos?.appleSiliconCpu && { name: "Apple Silicon, CPU", body: "Without GPU acceleration.", href: d.macos.appleSiliconCpu },
              d.macos?.intel && { name: "Intel, Metal", body: "With GPU acceleration.", href: d.macos.intel },
              d.macos?.intelCpu && { name: "Intel, CPU", body: "The safe choice on Intel Macs.", href: d.macos.intelCpu },
          ])
        : single("Not sure which one you have? Open the Apple menu and choose About This Mac.", [
              d.macos?.appleSilicon && { name: "Apple Silicon", body: "For M1 and newer.", href: d.macos.appleSilicon, label: "Download for Apple Silicon" },
              d.macos?.intel && { name: "Intel", body: "For Macs from before M1.", href: d.macos.intel, label: "Download for Intel" },
          ]);

    const platforms: Platform[] = [
        {
            key: "android",
            name: "Android",
            icon: FaAndroid,
            requirement: legacyAndroid ? "Android 7 or newer" : "Android 12 or newer, 64-bit",
            version: androidVersion,
            builds: single("", [
                android.downloads.android && { name: "APK", body: "Open the file to install. Your phone may ask you to allow installs from the browser.", href: android.downloads.android, label: "Download APK" },
            ]),
            releaseUrl: android.releaseUrl || fallbackUrl,
            loading: android.loading,
        },
        { key: "windows", name: "Windows", icon: FaWindows, requirement: "Windows 10 or 11", version: desktopVersion, builds: windowsBuilds(d.windows), releaseUrl: desktop.releaseUrl || fallbackUrl, loading: desktop.loading },
        { key: "macos", name: "macOS", icon: FaApple, requirement: "macOS 11 or newer", version: desktopVersion, builds: macBuilds, releaseUrl: desktop.releaseUrl || fallbackUrl, loading: desktop.loading },
        { key: "linux", name: "Linux", icon: FaLinux, requirement: "64-bit", version: desktopVersion, builds: linuxBuilds(d.linux, channel === "release" && !isOlder), releaseUrl: desktop.releaseUrl || fallbackUrl, loading: desktop.loading },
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
                        {own && <MyPlatform key={own.key} platform={own} />}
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
