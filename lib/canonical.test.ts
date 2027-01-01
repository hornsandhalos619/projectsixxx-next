import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Metadata } from "next";
import sitemap from "../app/sitemap";
import { getGuide, guideCanonicalUrl } from "./guides";
import { getPost } from "./journal";
import { getOvermindPost, overmindCanonicalUrl } from "./overmind-journal";
import { SITE_ORIGIN, absoluteUrl, shareMetadata } from "./seo";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type PageModule = {
  metadata?: Metadata;
  generateMetadata?: (props: {
    params: Promise<Record<string, string>>;
  }) => Promise<Metadata> | Metadata;
};

function pathFromSitemapUrl(url: string): string {
  assert.ok(url.startsWith(SITE_ORIGIN), `sitemap url must stay on ${SITE_ORIGIN}: ${url}`);
  const path = url.slice(SITE_ORIGIN.length) || "/";
  return path === "" ? "/" : path;
}

function routeForPath(path: string): { file: string; params: Record<string, string> } {
  if (path === "/") return { file: "app/page.tsx", params: {} };

  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "shop" && parts.length === 2) {
    return { file: "app/shop/[category]/page.tsx", params: { category: parts[1] } };
  }
  if (parts[0] === "shop" && parts.length === 3) {
    return {
      file: "app/shop/[category]/[slug]/page.tsx",
      params: { category: parts[1], slug: parts[2] },
    };
  }
  if (parts[0] === "library" && parts.length === 2) {
    return { file: "app/library/[slug]/page.tsx", params: { slug: parts[1] } };
  }
  if (parts[0] === "library" && parts.length === 3 && parts[2] === "sample") {
    return { file: "app/library/[slug]/sample/page.tsx", params: { slug: parts[1] } };
  }
  if (parts[0] === "gallery" && parts.length === 2 && parts[1] !== "local") {
    return { file: "app/gallery/[artist]/page.tsx", params: { artist: parts[1] } };
  }
  if (parts[0] === "journal" && parts.length === 2) {
    return { file: "app/journal/[category]/page.tsx", params: { category: parts[1] } };
  }
  if (parts[0] === "journal" && parts.length === 3) {
    return {
      file: "app/journal/[category]/[slug]/page.tsx",
      params: { category: parts[1], slug: parts[2] },
    };
  }
  if (parts[0] === "overmind" && parts[1] === "journal" && parts.length === 3) {
    return { file: "app/overmind/journal/[slug]/page.tsx", params: { slug: parts[2] } };
  }
  if (parts[0] === "guides" && parts.length === 2) {
    return { file: "app/guides/[slug]/page.tsx", params: { slug: parts[1] } };
  }
  if (parts[0] === "drop" && parts.length === 2) {
    return { file: "app/drop/[slug]/page.tsx", params: { slug: parts[1] } };
  }
  if (parts[0] === "services" && parts.length === 2) {
    return { file: `app/services/${parts[1]}/page.tsx`, params: {} };
  }
  if (parts[0] === "legal" && parts.length === 2) {
    return { file: `app/legal/${parts[1]}/page.tsx`, params: {} };
  }

  return { file: `app${path}/page.tsx`, params: {} };
}

function resolveCanonical(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") {
    if (value.startsWith("http://") || value.startsWith("https://")) {
      return value === `${SITE_ORIGIN}/` ? SITE_ORIGIN : value;
    }
    return absoluteUrl(value);
  }
  if (value instanceof URL) {
    return resolveCanonical(value.href);
  }
  if (typeof value === "object" && value && "url" in value) {
    return resolveCanonical((value as { url: unknown }).url);
  }
  return "";
}

function sourceForRoute(path: string): string {
  return readFileSync(join(root, routeForPath(path).file), "utf8");
}

async function metadataFromHelpers(path: string): Promise<Metadata | null> {
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "guides" && parts.length === 2) {
    const source = sourceForRoute(path);
    assert.ok(source.includes("shareMetadata(`/guides/${guide.slug}`"), `${path} must set a self canonical`);
    assert.ok(source.includes("guideCanonicalUrl"), `${path} must keep guideCanonicalUrl`);
    const guide = getGuide(parts[1]);
    assert.ok(guide && guide.status === "published", `${path} must resolve a published guide`);
    return {
      ...shareMetadata(`/guides/${guide.slug}`, {
        title: guide.title,
        description: guide.description,
        type: "article",
      }),
      alternates: { canonical: guideCanonicalUrl(guide.slug) },
    };
  }
  if (parts[0] === "journal" && parts.length === 3) {
    const source = sourceForRoute(path);
    assert.ok(
      source.includes("shareMetadata(`/journal/${category}/${slug}`"),
      `${path} must set a self canonical`,
    );
    const post = await getPost(parts[1], parts[2]);
    assert.ok(post && post.visibility === "published", `${path} must resolve a published post`);
    return shareMetadata(`/journal/${parts[1]}/${parts[2]}`, {
      title: post.title,
      description: post.excerpt,
      type: "article",
    });
  }
  if (parts[0] === "overmind" && parts[1] === "journal" && parts.length === 3) {
    const source = sourceForRoute(path);
    assert.ok(source.includes("shareMetadata(`/overmind/journal/${post.slug}`"), `${path} must set a self canonical`);
    assert.ok(source.includes("overmindCanonicalUrl"), `${path} must keep overmindCanonicalUrl`);
    const post = await getOvermindPost(parts[2]);
    assert.ok(post && post.status === "published", `${path} must resolve a published overmind post`);
    return {
      ...shareMetadata(`/overmind/journal/${post.slug}`, {
        title: post.title,
        description: post.teaser,
        type: "article",
      }),
      alternates: { canonical: overmindCanonicalUrl(post.slug) },
    };
  }
  return null;
}

async function metadataForRoute(path: string): Promise<Metadata> {
  const route = routeForPath(path);
  const href = pathToFileURL(join(root, route.file)).href;
  try {
    const mod = (await import(href)) as PageModule;
    if (typeof mod.generateMetadata === "function") {
      return await mod.generateMetadata({ params: Promise.resolve(route.params) });
    }
    assert.ok(mod.metadata, `${path} must export metadata or generateMetadata`);
    return mod.metadata;
  } catch (error) {
    const fallback = await metadataFromHelpers(path);
    if (fallback) return fallback;
    throw error;
  }
}

async function main() {
  const layoutSource = readFileSync(join(root, "app/layout.tsx"), "utf8");
  assert.ok(layoutSource.includes("metadataBase"), "root layout must keep metadataBase");
  assert.ok(
    !/alternates\s*:/.test(layoutSource),
    "root layout must not export a canonical that child pages inherit",
  );

  const entries = await sitemap();
  assert.ok(entries.length > 0, "sitemap must list public routes");

  const failures: string[] = [];
  for (const entry of entries) {
    const path = pathFromSitemapUrl(entry.url);
    const expected = path === "/" ? SITE_ORIGIN : absoluteUrl(path);
    try {
      const meta = await metadataForRoute(path);
      const canonical = resolveCanonical(meta.alternates?.canonical);
      if (canonical !== expected) {
        failures.push(`${path} canonical ${canonical || "(missing)"} !== ${expected}`);
      }
    } catch (error) {
      failures.push(`${path} metadata failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  assert.equal(failures.length, 0, failures.join("\n"));
  console.log(`canonical ok (${entries.length} sitemap routes self-reference)`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
