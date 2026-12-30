import { useEffect, useState } from "react";

const RELEASES_API_URL =
  "https://api.github.com/repos/LettuceAI/app/releases?per_page=40";

const RELEASES_SNAPSHOT_URL = "/releases.json";

export type ReleaseChannel = "release" | "dev";
export type ReleaseFamily = "android" | "desktop";

export interface DesktopBuilds {
  standard?: string;
  standardDeb?: string;
  cuda?: string;
  cudaDeb?: string;
  cpu?: string;
  vulkan?: string;
}

export interface PlatformDownloads {
  android?: string;
  windows?: DesktopBuilds;
  linux?: DesktopBuilds;
  macos?: {
    appleSilicon?: string;
    intel?: string;
    appleSiliconCpu?: string;
    intelCpu?: string;
  };
}

export interface ReleaseInfo {
  version: string;
  tag: string;
  isPrerelease: boolean;
  publishedAt: string;
  downloads: PlatformDownloads;
  releaseUrl: string;
  loading: boolean;
  error: string | null;
}

type ReleaseAsset = {
  name: string;
  browser_download_url: string;
};

type GitHubRelease = {
  tag_name: string;
  prerelease: boolean;
  draft: boolean;
  published_at: string;
  assets: ReleaseAsset[];
  html_url: string;
};

async function getReleases(url: string): Promise<GitHubRelease[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch releases");
  return response.json();
}

let pending: Promise<GitHubRelease[]> | null = null;

/**
 * One request shared by everything on the page. GitHub limits anonymous
 * requests per address, so the list saved at build time is the fallback.
 */
function loadReleases(): Promise<GitHubRelease[]> {
  pending ??= getReleases(RELEASES_API_URL)
    .catch(() => getReleases(RELEASES_SNAPSHOT_URL))
    .catch((error) => {
      pending = null;
      throw error;
    });
  return pending;
}

const EMPTY_RELEASE: ReleaseInfo = {
  version: "",
  tag: "",
  isPrerelease: false,
  publishedAt: "",
  downloads: {},
  releaseUrl: "",
  loading: true,
  error: null,
};

/** Since 3.0 one release holds every platform; 2.x published Android and desktop separately. */
const UNIFIED_STABLE = /^v(\d+)\.(\d+)\.(\d+)$/;
const UNIFIED_DEV = /^dev-(\d+)-([a-f0-9]+)$/i;

function parseVersion(
  tag: string,
  family: ReleaseFamily,
  channel: ReleaseChannel,
): string {
  if (UNIFIED_STABLE.test(tag)) return tag.slice(1);
  const unifiedDev = tag.match(UNIFIED_DEV);
  if (unifiedDev) return `0.1.${unifiedDev[1]}-dev.${unifiedDev[2]}`;

  const prefix = `${family}-${channel}-`;
  if (!tag.startsWith(prefix)) return tag;

  const payload = tag.slice(prefix.length);
  if (channel === "dev") {
    const match = payload.match(/^(\d+)-(\d+)-([a-z0-9]+)$/i);
    if (!match) return payload;
    return `0.1.${match[1]}-dev.${match[3]}`;
  }

  return payload;
}

function scoreTag(
  tag: string,
  family: ReleaseFamily,
  channel: ReleaseChannel,
): number[] | null {
  const unified = tag.match(channel === "dev" ? UNIFIED_DEV : UNIFIED_STABLE);
  if (unified) {
    return channel === "dev"
      ? [1, Number.parseInt(unified[1], 10)]
      : unified.slice(1).map((segment) => Number.parseInt(segment, 10));
  }

  const prefix = `${family}-${channel}-`;
  if (!tag.startsWith(prefix)) return null;

  const payload = tag.slice(prefix.length);
  if (channel === "dev") {
    const match = payload.match(/^(\d+)-(\d+)-([a-z0-9]+)$/i);
    if (!match) return null;
    return [0, Number.parseInt(match[1], 10), Number.parseInt(match[2], 10)];
  }

  const match = payload.match(/^\d+(?:\.\d+){2,3}$/);
  if (!match) return null;
  return payload.split(".").map((segment) => Number.parseInt(segment, 10));
}

function compareScore(left: number[], right: number[]): number {
  const size = Math.max(left.length, right.length);
  for (let index = 0; index < size; index += 1) {
    const leftPart = left[index] ?? 0;
    const rightPart = right[index] ?? 0;
    if (leftPart > rightPart) return 1;
    if (leftPart < rightPart) return -1;
  }
  return 0;
}

function mapAssets(assets: ReleaseAsset[]): PlatformDownloads {
  const find = (...patterns: RegExp[]) => {
    for (const pattern of patterns) {
      const asset = assets.find(({ name }) => pattern.test(name));
      if (asset) return asset.browser_download_url;
    }
    return undefined;
  };

  return {
    android: find(/\.apk$/i),
    windows: {
      standard: find(/_windows-x64-setup\.exe$/i),
      cpu: find(/^windows-cpu\.zip$/i),
      vulkan: find(/^windows-vulkan\.zip$/i),
      cuda: find(/_windows-x64-cuda-setup\.exe$/i, /^windows-cuda\.zip$/i),
    },
    linux: {
      standard: find(/_linux-x64\.AppImage$/i),
      cpu: find(/^linux-cpu\.zip$/i),
      vulkan: find(/^linux-vulkan\.zip$/i),
      standardDeb: find(/_linux-x64\.deb$/i),
      cuda: find(/_linux-x64-cuda\.AppImage$/i, /^linux-cuda\.zip$/i),
      cudaDeb: find(/_linux-x64-cuda\.deb$/i),
    },
    macos: {
      appleSilicon: find(/_macos-arm64\.dmg$/i, /^macos-arm64-metal\.dmg$/i),
      appleSiliconCpu: find(/^macos-arm64-cpu\.dmg$/i),
      intelCpu: find(/^macos-x64-cpu\.dmg$/i),
      intel: find(/_macos-x64\.dmg$/i, /^macos-x64-metal\.dmg$/i),
    },
  };
}

function hasFamilyDownloads(
  downloads: PlatformDownloads,
  family: ReleaseFamily,
): boolean {
  if (family === "android") return typeof downloads.android === "string";
  return [downloads.windows, downloads.linux, downloads.macos].some((builds) =>
    Object.values(builds ?? {}).some(Boolean),
  );
}

export function useLatestRelease(options?: {
  family?: ReleaseFamily;
  channel?: ReleaseChannel;
  releaseTag?: string;
}): ReleaseInfo {
  const family = options?.family ?? "desktop";
  const channel = options?.channel ?? "release";
  const releaseTag = options?.releaseTag?.trim() || undefined;
  const [release, setRelease] = useState<ReleaseInfo>(EMPTY_RELEASE);

  useEffect(() => {
    let cancelled = false;

    async function fetchRelease() {
      try {
        const releases = await loadReleases();
        const candidates = releases.filter((entry) => {
          if (entry.draft) return false;
          return channel === "dev" ? entry.prerelease : !entry.prerelease;
        });

        let selected: GitHubRelease | undefined;
        if (releaseTag) {
          selected =
            candidates.find((entry) => entry.tag_name === releaseTag) ??
            candidates.find(
              (entry) =>
                scoreTag(entry.tag_name, family, channel) &&
                parseVersion(entry.tag_name, family, channel) === releaseTag &&
                hasFamilyDownloads(mapAssets(entry.assets ?? []), family),
            );
        }

        if (!selected) {
          let bestScore: number[] | null = null;
          for (const candidate of candidates) {
            const score = scoreTag(candidate.tag_name, family, channel);
            if (!score) continue;

            const downloads = mapAssets(candidate.assets ?? []);
            if (!hasFamilyDownloads(downloads, family)) continue;

            if (!bestScore || compareScore(score, bestScore) > 0) {
              bestScore = score;
              selected = candidate;
            }
          }
        }

        if (!selected) {
          throw new Error("No matching release found");
        }

        const downloads = mapAssets(selected.assets ?? []);
        if (!hasFamilyDownloads(downloads, family)) {
          throw new Error("Matching release has no downloadable assets");
        }

        if (!cancelled) {
          setRelease({
            version: parseVersion(selected.tag_name, family, channel),
            tag: selected.tag_name,
            isPrerelease: selected.prerelease,
            publishedAt: selected.published_at,
            downloads,
            releaseUrl: selected.html_url,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setRelease({
            ...EMPTY_RELEASE,
            loading: false,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }
    }

    void fetchRelease();

    return () => {
      cancelled = true;
    };
  }, [channel, family, releaseTag]);

  return release;
}

/** Stable versions that still have downloads, newest first. */
export function useStableVersions(): string[] {
  const [versions, setVersions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    loadReleases()
      .then((releases) => {
        const found = new Map<string, number[]>();
        for (const entry of releases) {
          if (entry.draft || entry.prerelease) continue;
          for (const family of ["desktop", "android"] as const) {
            const score = scoreTag(entry.tag_name, family, "release");
            if (!score) continue;
            if (!hasFamilyDownloads(mapAssets(entry.assets ?? []), family)) continue;
            found.set(parseVersion(entry.tag_name, family, "release"), score);
          }
        }
        if (cancelled) return;
        setVersions(
          [...found]
            .sort((left, right) => compareScore(right[1], left[1]))
            .map(([version]) => version),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return versions;
}
