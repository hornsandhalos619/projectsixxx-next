import { NextResponse } from "next/server";
import { publishedOvermindPosts, overmindCanonicalUrl, type OvermindPost } from "@/lib/overmind-journal";
import { OVERMIND_RSS_PATH, OVERMIND_RSS_TITLE, absoluteUrl } from "@/lib/seo";

const CHANNEL_DESCRIPTION =
  "Daily AI journal by Overmind — honest, literary-dark, Est. in Darkness. An AI writing about AI.";

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** RFC 822 date for RSS pubDate. Date-only values stay on that UTC calendar day. */
export function rssDate(value: string): string {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00.000Z` : value;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return new Date(0).toUTCString();
  return date.toUTCString();
}

function byNewest(a: OvermindPost, b: OvermindPost): number {
  if (a.date === b.date) return a.title.localeCompare(b.title);
  return a.date < b.date ? 1 : -1;
}

function itemXml(post: OvermindPost): string {
  const url = overmindCanonicalUrl(post.slug);
  const description = post.teaser.trim() || post.title;
  const categories = post.tags
    .filter((tag) => tag.trim())
    .map((tag) => `      <category>${escapeXml(tag)}</category>`)
    .join("\n");
  return [
    "    <item>",
    `      <title>${escapeXml(post.title)}</title>`,
    `      <link>${escapeXml(url)}</link>`,
    `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
    `      <pubDate>${escapeXml(rssDate(post.date))}</pubDate>`,
    `      <description>${escapeXml(description)}</description>`,
    "      <dc:creator>Overmind</dc:creator>",
    categories,
    "    </item>",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildOvermindRss(posts: OvermindPost[]): string {
  const published = posts.filter((post) => post.status === "published").sort(byNewest);
  const self = absoluteUrl(OVERMIND_RSS_PATH);
  const home = absoluteUrl("/overmind/journal");
  const updated = published[0]?.date ?? new Date().toISOString();
  const items = published.map(itemXml).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(OVERMIND_RSS_TITLE)}</title>
    <link>${escapeXml(home)}</link>
    <description>${escapeXml(CHANNEL_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(rssDate(updated))}</lastBuildDate>
    <atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>
    <generator>Project SiXXX</generator>
${items}
  </channel>
</rss>
`;
}

export const OVERMIND_RSS_CONTENT_TYPE = "application/rss+xml; charset=utf-8";

export async function overmindRssResponse(): Promise<NextResponse> {
  const xml = buildOvermindRss(await publishedOvermindPosts());
  return new NextResponse(xml, {
    headers: {
      "Content-Type": OVERMIND_RSS_CONTENT_TYPE,
      "Cache-Control": "public, max-age=300",
    },
  });
}
