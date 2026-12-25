import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { artists } from "./artists";
import {
  customArtListings,
  localArtists,
  publishedCustomArt,
  publishedLocalArtists,
} from "./local-artists";
import { WORK_CATEGORIES } from "./submissions";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = readFileSync(join(root, "app/gallery/local/page.tsx"), "utf8");
const gallery = readFileSync(join(root, "app/gallery/page.tsx"), "utf8");
const submit = readFileSync(join(root, "app/submit/page.tsx"), "utf8");
const form = readFileSync(join(root, "components/SubmitWorkForm.tsx"), "utf8");
const footer = readFileSync(join(root, "components/Footer.tsx"), "utf8");
const readme = readFileSync(join(root, "README.md"), "utf8");
const seed = readFileSync(join(root, "lib/local-artists.ts"), "utf8");
const migration = readFileSync(join(root, "supabase/migrations/0006_local_artists.sql"), "utf8");

const unpublishedNames = artists.filter((artist) => artist.published === false).map((artist) => artist.name);

assert.equal(publishedLocalArtists().length, 0, "do not invent public local-artist entries");
assert.equal(publishedCustomArt().length, 0, "do not invent public custom-art listings");
assert.ok(
  localArtists.every((entry) => entry.published !== true),
  "seed local artists stay unpublished until 6 adds a real approved entry",
);
assert.ok(
  customArtListings.every((entry) => entry.published !== true),
  "seed custom-art listings stay unpublished until 6 adds a real approved entry",
);

for (const name of unpublishedNames) {
  assert.ok(
    !publishedLocalArtists().some((entry) => entry.name === name),
    `${name} must not appear as a local artist without approval`,
  );
}

assert.ok(page.includes("Now Accepting Local Artists"), "empty local gallery must say the house is accepting artists");
assert.ok(page.includes("Custom Art"), "local gallery page must include a Custom Art lane");
assert.ok(page.includes('href="/submit"') || page.includes('href="/submit?'), "empty gallery must CTA to /submit");
assert.ok(gallery.includes("/gallery/local"), "house gallery must link the local artists lane");
assert.ok(submit.includes("/gallery/local"), "submit page must link the local artists gallery");
assert.ok(footer.includes('href="/gallery/local"'), "footer must link the local artists gallery");
assert.ok(
  WORK_CATEGORIES.some((item) => item.id === "custom-art"),
  "submit form must include Custom Art as a category",
);
assert.ok(form.includes("custom-art") || form.includes("WORK_CATEGORIES"), "form uses shared work categories");
assert.ok(seed.includes("EXAMPLE"), "typed seed must keep a commented example for adding a real artist");
assert.ok(readme.includes("local-artists.ts") || readme.includes("Local Artists"), "README must tell 6 how to add a real artist");
assert.ok(migration.includes("local_artists"), "migration creates local_artists");
assert.ok(!page.includes("hornshalosshop.myshopify.com"));
assert.ok(!/\$\d+/.test(seed.replace(/\/\/.*$/gm, "")), "seed must not invent prices");

console.log("local artists gallery ok");
