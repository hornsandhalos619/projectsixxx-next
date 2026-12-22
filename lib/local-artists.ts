import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export type GalleryLane = "local" | "custom";

export type LocalArtistWork = {
  title: string;
  medium: string;
  year?: string;
  caption?: string;
  mediaUrl?: string;
  href?: string;
  /** Only set a real approved price or range. Leave empty otherwise. */
  priceNote?: string;
};

export type LocalArtistEntry = {
  slug: string;
  name: string;
  lane: GalleryLane;
  /** Public only after the artist approves and 6 sets this true. */
  published: boolean;
  locale?: string;
  bio: string;
  portfolioUrl?: string;
  works: LocalArtistWork[];
};

/**
 * Local Artists seed. Keep this list empty of public names until a real artist
 * approves. Do not invent names, pieces, prices, or testimonials.
 *
 * EXAMPLE — copy, fill with a real approved artist, set published: true:
 *
 * {
 *   slug: "replace-with-real-slug",
 *   name: "Replace with the artist's real public name",
 *   lane: "local",
 *   published: true,
 *   locale: "Replace with a real city only if the artist confirmed it",
 *   bio: "Short attribution the artist approved. No invented history.",
 *   portfolioUrl: "https://replace-with-real-portfolio.example",
 *   works: [
 *     {
 *       title: "Replace with the real piece title",
 *       medium: "Replace with the real medium",
 *       year: "2026",
 *       caption: "Optional real caption.",
 *       mediaUrl: "https://replace-with-real-image.example/piece.jpg",
 *       href: "https://replace-with-real-view-or-shop-link.example",
 *     },
 *   ],
 * }
 */
export const localArtists: LocalArtistEntry[] = [];

/**
 * Custom Art listings. Same rule: no invented makers, pieces, or prices.
 * Use lane: "custom" on a real approved entry, or add a row in Supabase.
 *
 * EXAMPLE — copy after a real custom-art maker approves listing:
 *
 * {
 *   slug: "replace-with-real-custom-slug",
 *   name: "Replace with the maker's real public name",
 *   lane: "custom",
 *   published: true,
 *   bio: "Short attribution the maker approved.",
 *   works: [
 *     {
 *       title: "Replace with the real custom piece or listing title",
 *       medium: "Custom art",
 *     },
 *   ],
 * }
 */
export const customArtListings: LocalArtistEntry[] = [];

export function publishedLocalArtists(entries: LocalArtistEntry[] = localArtists): LocalArtistEntry[] {
  return entries.filter((entry) => entry.published && entry.lane === "local");
}

export function publishedCustomArt(entries: LocalArtistEntry[] = customArtListings): LocalArtistEntry[] {
  return entries.filter((entry) => entry.published && entry.lane === "custom");
}

type LocalArtistRow = {
  slug: string;
  name: string;
  lane: string;
  published: boolean;
  locale: string | null;
  bio: string;
  portfolio_url: string | null;
  local_artist_works?: {
    title: string;
    medium: string;
    year: string | null;
    caption: string | null;
    media_url: string | null;
    href: string | null;
    price_note: string | null;
    sort_order: number | null;
  }[] | null;
};

function fromRow(row: LocalArtistRow): LocalArtistEntry | null {
  const slug = String(row.slug ?? "").trim();
  const name = String(row.name ?? "").trim();
  const lane = row.lane === "custom" ? "custom" : row.lane === "local" ? "local" : null;
  if (!slug || !name || !lane) return null;
  const works = [...(row.local_artist_works ?? [])]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((work) => ({
      title: String(work.title ?? "").trim(),
      medium: String(work.medium ?? "").trim(),
      ...(work.year ? { year: work.year } : {}),
      ...(work.caption ? { caption: work.caption } : {}),
      ...(work.media_url ? { mediaUrl: work.media_url } : {}),
      ...(work.href ? { href: work.href } : {}),
      ...(work.price_note ? { priceNote: work.price_note } : {}),
    }))
    .filter((work) => work.title);
  return {
    slug,
    name,
    lane,
    published: Boolean(row.published),
    ...(row.locale ? { locale: row.locale } : {}),
    bio: String(row.bio ?? ""),
    ...(row.portfolio_url ? { portfolioUrl: row.portfolio_url } : {}),
    works,
  };
}

async function overlayFromSupabase(): Promise<LocalArtistEntry[]> {
  if (!supabaseConfigured()) return [];
  try {
    const { data, error } = await getSupabase()
      .from("local_artists")
      .select("*, local_artist_works(*)")
      .eq("published", true);
    if (error || !data) return [];
    return data.map((row) => fromRow(row as LocalArtistRow)).filter((row): row is LocalArtistEntry => Boolean(row));
  } catch {
    return [];
  }
}

function mergeEntries(seed: LocalArtistEntry[], overlay: LocalArtistEntry[]): LocalArtistEntry[] {
  const map = new Map<string, LocalArtistEntry>();
  for (const entry of seed) map.set(entry.slug, entry);
  for (const entry of overlay) map.set(entry.slug, entry);
  return [...map.values()];
}

export async function listPublishedLocalArtists(): Promise<LocalArtistEntry[]> {
  const overlay = await overlayFromSupabase();
  return publishedLocalArtists(mergeEntries(localArtists, overlay.filter((entry) => entry.lane === "local")));
}

export async function listPublishedCustomArt(): Promise<LocalArtistEntry[]> {
  const overlay = await overlayFromSupabase();
  return publishedCustomArt(mergeEntries(customArtListings, overlay.filter((entry) => entry.lane === "custom")));
}
