import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { primaryNav } from "../config/site";
import { SERVICE_INQUIRE_EMAIL, serviceTiers } from "./services";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = readFileSync(join(root, "app/services/page.tsx"), "utf8");
const footer = readFileSync(join(root, "components/Footer.tsx"), "utf8");

assert.ok(
  primaryNav.some((item) => item.href === "/services"),
  "main nav must keep Services",
);
assert.ok(footer.includes('href="/services"'), "footer must link Services");
assert.equal(SERVICE_INQUIRE_EMAIL, "6@projectsixxx.com");
assert.ok(page.includes("serviceTiers") || page.includes("$15"), "services page must show the priced lineup");
assert.ok(page.includes("mailto:") || page.includes("SERVICE_INQUIRE_EMAIL"), "services page must offer an inquire CTA");
assert.ok(page.includes("/schedule") || page.includes("/contact"), "services page must offer a booking/inquiry path");
assert.ok(/Venmo/i.test(page), "services page must mention Venmo on delivery for small jobs");
assert.ok(!/testimonial/i.test(page), "services page must not invent testimonials");
assert.ok(!page.includes("hornshalosshop.myshopify.com"));

assert.ok(serviceTiers.length >= 4, "need a tiered lineup");
assert.equal(serviceTiers[0]?.price, "$15");
assert.ok(serviceTiers.some((tier) => tier.price.includes("$50") && tier.price.includes("$75")));
assert.ok(serviceTiers.some((tier) => tier.price.includes("$100") && tier.price.includes("$150")));
assert.ok(serviceTiers.some((tier) => /scope/i.test(tier.price)));
assert.ok(serviceTiers.every((tier) => tier.items.length > 0));

const blob = JSON.stringify(serviceTiers).toLowerCase();
assert.ok(blob.includes("copy") || blob.includes("bio") || blob.includes("gbp"));
assert.ok(blob.includes("flyer") || blob.includes("menu"));
assert.ok(blob.includes("lead") || blob.includes("auto-reply") || blob.includes("review"));
assert.ok(blob.includes("audit") || blob.includes("agent"));
assert.ok(blob.includes("maintenance") || blob.includes("monthly"));

console.log("services lineup ok");
