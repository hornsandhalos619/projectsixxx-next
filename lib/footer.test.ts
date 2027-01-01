import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const footer = readFileSync(join(root, "components/Footer.tsx"), "utf8");
const layout = readFileSync(join(root, "app/layout.tsx"), "utf8");
const tokens = readFileSync(join(root, "app/styles/void-tokens.css"), "utf8");
const css = readFileSync(join(root, "app/globals.css"), "utf8");

assert.ok(
  layout.includes('from "@/components/Footer"'),
  "root layout must mount the shared Footer on every page",
);
assert.ok(footer.includes("HORNS UP"), "footer must render HORNS UP");
assert.ok(footer.includes("HALOS ON"), "footer must render HALOS ON");
assert.ok(footer.includes("Choose wisely."), "footer must render Choose wisely.");
assert.ok(footer.includes("™"), "footer must render the trademark mark");
assert.ok(
  footer.includes("visually-hidden"),
  "tagline must expose a natural screen-reader reading",
);
assert.ok(
  /--crimson:\s*#C41E2A/.test(tokens),
  "void tokens must keep a true crimson (no ember/brown)",
);
assert.ok(/--gold:\s*#E8D16B/.test(tokens), "void tokens must define a gold token");
assert.ok(
  css.includes("color: var(--crimson)") && css.includes(".footer-horns"),
  "HORNS UP must use the crimson token",
);
assert.ok(
  css.includes("var(--silver)") && css.includes("var(--gold)") && css.includes(".footer-halos"),
  "HALOS ON must use the silver and gold tokens",
);
assert.ok(
  css.includes("background: var(--void)") && css.includes(".footer"),
  "footer must sit on the void ground",
);
assert.ok(
  footer.includes("{site.name} · {site.mood}") &&
    footer.includes("{site.domain}") &&
    footer.includes("footer-house-host"),
  "house brand line must keep site.name · mood, with domain in footer-house-host",
);
assert.ok(
  /@media\s*\(\s*max-width:\s*480px\s*\)[\s\S]*\.footer-house-host/.test(css),
  "house host segment must hide at 480px and below",
);
assert.ok(
  footer.includes("© 2026") && footer.includes("Horns &amp; Halos™"),
  "footer must add a 2026 Horns & Halos copyright line",
);
assert.ok(
  footer.includes('href="/picks"') && footer.includes(">Amazon<"),
  "footer must include a small Amazon link",
);
assert.ok(
  footer.includes('href="https://reviews.projectsixxx.com"') && footer.includes("Reviews"),
  "footer must include a visible Reviews link to the house reviews site",
);
assert.ok(
  !footer.includes("hornshalosshop.myshopify.com"),
  "footer must not link the retired Shopify host",
);
assert.ok(
  footer.includes("AMAZON_ASSOCIATE_LINE") && footer.includes("footer-amazon-disclosure"),
  "footer must show the Amazon Associate disclosure next to the Amazon link",
);
assert.ok(!footer.includes("®"), "footer must use ™ only, never ®");
assert.ok(
  css.includes(".footer-brand-lock") &&
    /footer-brand-lock[\s\S]*white-space:\s*nowrap/.test(css),
  "Horns & Halos™ must stay on one line",
);


assert.ok(
  footer.includes('FollowTheHouse') && footer.includes('spot="footer"'),
  "footer must mount the Follow the House strip",
);

console.log("footer tagline + copyright ok");
