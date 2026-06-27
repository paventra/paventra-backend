import { env } from "@/config/env";

const PEXELS_BASE = "https://api.pexels.com/v1";

type PexelsPhoto = {
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
  };
  photographer: string;
  photographer_url: string;
};

export type ResolvedImage = {
  url: string;
  /** Set only when the image came from the Pexels fallback — Pexels' API
   *  terms require visible photographer attribution wherever the photo is
   *  shown. Uploaded (Cloudinary) images have no attribution requirement,
   *  so this is null for those. */
  attribution: { photographer: string; photographerUrl: string } | null;
};

// Short in-memory cache so repeated requests for the same fallback query
// (e.g. many visitors loading the same project page within the same
// warm server instance) don't each spend a Pexels API call.
const cache = new Map<string, { value: ResolvedImage | null; expiresAt: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour, mirrors the original frontend's revalidate window

async function fetchPexelsFallback(query: string): Promise<ResolvedImage | null> {
  if (!env.pexels.configured) return null;

  const cached = cache.get(query);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  try {
    const params = new URLSearchParams({ query, per_page: "1", orientation: "landscape" });
    const res = await fetch(`${PEXELS_BASE}/search?${params.toString()}`, {
      headers: { Authorization: env.pexels.apiKey },
    });
    if (!res.ok) throw new Error(`Pexels ${res.status}`);
    const data = (await res.json()) as { photos: PexelsPhoto[] };
    const photo = data.photos[0];
    const resolved: ResolvedImage | null = photo
      ? {
          url: photo.src.large2x,
          attribution: { photographer: photo.photographer, photographerUrl: photo.photographer_url },
        }
      : null;
    cache.set(query, { value: resolved, expiresAt: Date.now() + CACHE_TTL_MS });
    return resolved;
  } catch (err) {
    console.error(`[pexels-fallback] failed for "${query}":`, err);
    return null;
  }
}

/**
 * Resolves a display image URL with the hybrid strategy:
 *   1. Use the uploaded (Cloudinary) URL if present.
 *   2. Otherwise, fall back to a Pexels search using `imageQuery`.
 *   3. Otherwise, return null — the frontend renders its existing
 *      placeholder (a plain stone-colored box) in that case.
 *
 * Call this from controllers/services right before sending a response,
 * not at write time, so a later upload always takes priority without
 * needing a migration of stored fallback URLs.
 *
 * NOTE ON ATTRIBUTION: this function returns a bare URL string, which
 * loses the photographer credit Pexels' API terms require you to display
 * alongside any fallback photo. It's kept as-is because every existing
 * controller already depends on this exact return shape. Use
 * `resolveImageWithAttribution` (below) instead for any new field, and see
 * frontend-integration/src/components/PexelsImage.tsx for how the credit
 * is meant to be rendered. Cloudinary uploads have no such requirement.
 */
export async function resolveImage(
  uploadedUrl: string | null | undefined,
  fallbackQuery: string | null | undefined
): Promise<string | null> {
  if (uploadedUrl) return uploadedUrl;
  if (fallbackQuery) {
    const resolved = await fetchPexelsFallback(fallbackQuery);
    return resolved?.url ?? null;
  }
  return null;
}

/** Batch version — resolves many (uploaded, query) pairs concurrently. */
export async function resolveImages(
  pairs: Array<[string | null | undefined, string | null | undefined]>
): Promise<(string | null)[]> {
  return Promise.all(pairs.map(([uploaded, query]) => resolveImage(uploaded, query)));
}

/**
 * Attribution-preserving variant. Returns null `attribution` for uploaded
 * images (no credit needed) and a populated one for Pexels fallbacks
 * (credit required). Prefer this for any image prominently displayed as a
 * hero or feature image; the bare `resolveImage` above is fine for small
 * thumbnails where retrofitting attribution into every call site isn't
 * worth the churn, but new code should default to this version.
 */
export async function resolveImageWithAttribution(
  uploadedUrl: string | null | undefined,
  fallbackQuery: string | null | undefined
): Promise<ResolvedImage | null> {
  if (uploadedUrl) return { url: uploadedUrl, attribution: null };
  if (fallbackQuery) return fetchPexelsFallback(fallbackQuery);
  return null;
}

// ── Video fallback (Hero background) ────────────────────────────────────
// Pexels videos use a different attribution shape than photos (`user.name`
// / `user.url`, a videographer credit, vs `photographer` / `photographer_url`
// for photos) — kept as a separate function rather than overloading
// fetchPexelsFallback's photo-shaped return type.

const PEXELS_VIDEO_BASE = "https://api.pexels.com/videos";

type PexelsVideo = {
  user: { name: string; url: string };
  video_files: { quality: string; file_type: string; link: string }[];
};

const videoCache = new Map<string, { value: ResolvedImage | null; expiresAt: number }>();

async function fetchPexelsVideoFallback(query: string): Promise<ResolvedImage | null> {
  if (!env.pexels.configured) return null;

  const cached = videoCache.get(query);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  try {
    const params = new URLSearchParams({ query, per_page: "1", orientation: "landscape" });
    const res = await fetch(`${PEXELS_VIDEO_BASE}/search?${params.toString()}`, {
      headers: { Authorization: env.pexels.apiKey },
    });
    if (!res.ok) throw new Error(`Pexels video ${res.status}`);
    const data = (await res.json()) as { videos: PexelsVideo[] };
    const video = data.videos[0];
    const hd = video?.video_files.find((f) => f.quality === "hd" && f.file_type === "video/mp4");
    const fallbackFile = video?.video_files.find((f) => f.file_type === "video/mp4");
    const link = hd?.link ?? fallbackFile?.link;

    const resolved: ResolvedImage | null =
      video && link
        ? { url: link, attribution: { photographer: video.user.name, photographerUrl: video.user.url } }
        : null;
    videoCache.set(query, { value: resolved, expiresAt: Date.now() + CACHE_TTL_MS });
    return resolved;
  } catch (err) {
    console.error(`[pexels-video-fallback] failed for "${query}":`, err);
    return null;
  }
}

/** Same hybrid strategy as resolveImageWithAttribution, but for the Hero's background video using Pexels' video search endpoint. */
export async function resolveVideoWithAttribution(
  uploadedUrl: string | null | undefined,
  fallbackQuery: string | null | undefined
): Promise<ResolvedImage | null> {
  if (uploadedUrl) return { url: uploadedUrl, attribution: null };
  if (fallbackQuery) return fetchPexelsVideoFallback(fallbackQuery);
  return null;
}
