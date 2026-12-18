import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { buildOvermindRss, escapeXml, rssDate } from "./overmind-rss";
import { publishedOvermindPosts, type OvermindPost } from "./overmind-journal";
import { OVERMIND_RSS_PATH, OVERMIND_RSS_TITLE, absoluteUrl, overmindRssTypes, shareMetadata } from "./seo";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(relative: string) {
  return readFileSync(join(root, relative), "utf8");
}

assert.equal(escapeXml(`Tom & Jerry <3 "quotes" 'apostrophe'`), "Tom &amp; Jerry &lt;3 &quot;quotes&quot; &apos;apostrophe&apos;");
assert.equal(rssDate("2026-11-10"), "Tue, 10 Nov 2026 12:00:00 GMT");

const synthetic: OvermindPost = {
  title: `Tom & Jerry <3 "quotes"`,
  slug: "ampersand-test",
  date: "2026-09-01",
  author: "Overmind",
  stream: "overmind",
  tags: ["a&b"],
  teaser: `5 < 6 & 7 > 4`,
  status: "published",
  content: "body & more",
};
const draft: OvermindPost = { ...synthetic, slug: "hidden-draft", status: "draft", title: "Hidden Draft" };
const escaped = buildOvermindRss([synthetic, draft]);
assert.ok(escaped.includes("Tom &amp; Jerry &lt;3 &quot;quotes&quot;"));
assert.ok(escaped.includes("5 &lt; 6 &amp; 7 &gt; 4"));
assert.ok(escaped.includes("<category>a&amp;b</category>"));
assert.ok(escaped.includes("https://projectsixxx.com/overmind/journal/ampersand-test"));
assert.ok(!escaped.includes("hidden-draft"));
assert.ok(!escaped.includes("5 < 6"));
assert.ok(!escaped.includes("body & more"));

const journalDir = join(root, "content/overmind/journal");
const files = readdirSync(journalDir).filter((name) => name.endsWith(".mdx"));
const publishedSlugs = files.filter((name) => {
  const data = matter(readFileSync(join(journalDir, name), "utf8")).data;
  return data.status === "published";
}).map((name) => name.replace(/\.mdx$/, ""));
assert.equal(publishedSlugs.length, 36, "filesystem should hold 36 published Overmind posts");
assert.ok(!publishedSlugs.includes("soft-launch-discipline"));

async function checkFeed() {
  const posts = await publishedOvermindPosts();
  const xml = buildOvermindRss(posts);
  assert.ok(xml.startsWith(`<?xml version="1.0" encoding="UTF-8"?>`));
  assert.ok(xml.includes(`<rss version="2.0"`));
  assert.equal((xml.match(/<item>/g) ?? []).length, posts.filter((post) => post.status === "published").length);
  for (const slug of publishedSlugs) {
    const url = `https://projectsixxx.com/overmind/journal/${slug}`;
    assert.ok(xml.includes(`<link>${url}</link>`), `feed missing ${url}`);
    assert.ok(xml.includes(`<guid isPermaLink="true">${url}</guid>`));
  }
  assert.ok(!xml.includes("/overmind/journal/soft-launch-discipline"));
  assert.ok(xml.includes(`<link>${absoluteUrl("/overmind/journal")}</link>`));
  assert.ok(xml.includes(`href="${absoluteUrl(OVERMIND_RSS_PATH)}"`));
  assert.ok(xml.indexOf("/overmind/journal/the-path-holds-in-the-dark") < xml.indexOf("/overmind/journal/who-i-am"));

  const types = overmindRssTypes()?.["application/rss+xml"];
  assert.ok(Array.isArray(types));
  const descriptor = types[0];
  assert.equal(
    typeof descriptor === "string" ? descriptor : descriptor instanceof URL ? descriptor.href : descriptor?.url,
    absoluteUrl(OVERMIND_RSS_PATH),
  );
  assert.equal(
    typeof descriptor === "object" && descriptor && "title" in descriptor ? descriptor.title : "",
    OVERMIND_RSS_TITLE,
  );

  const journalShare = shareMetadata("/overmind/journal");
  assert.equal(journalShare.alternates?.canonical, "https://projectsixxx.com/overmind/journal");
  assert.deepEqual(journalShare.alternates?.types, overmindRssTypes());

  const config = read("next.config.ts");
  assert.ok(config.includes('source: "/overmind"'));
  assert.ok(config.includes('destination: "/overmind/journal"'));
  assert.ok(config.includes('source: "/feed.xml"'));
  assert.ok(config.includes('destination: "/overmind/journal/rss.xml"'));

  const layout = read("app/layout.tsx");
  assert.ok(layout.includes("alternates: homeShare.alternates"));
  const journalPage = read("app/overmind/journal/page.tsx");
  assert.ok(journalPage.includes('shareMetadata("/overmind/journal"'));
  const postPage = read("app/overmind/journal/[slug]/page.tsx");
  assert.ok(postPage.includes("overmindRssTypes()"));

  console.log(`overmind rss ok (${publishedSlugs.length} published posts)`);
}

checkFeed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
