import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { primaryNav } from "../config/site";
import {
  HOUSE_SUBMISSIONS_EMAIL,
  WORK_CATEGORIES,
  parseSubmission,
  persistSubmission,
  type WorkSubmissionInput,
} from "./submissions";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function validInput(overrides: Partial<WorkSubmissionInput> = {}): WorkSubmissionInput {
  return {
    creator: "Night Ink",
    email: "maker@example.com",
    portfolioUrl: "https://example.com/night-ink",
    title: "Obsidian crest print",
    category: "digital-art-print",
    description: "A dark print for listing review. Suggested $40.",
    workLinks: "https://example.com/work/obsidian\nhttps://example.com/work/obsidian.png",
    rightsConfirmed: true,
    website: "",
    ...overrides,
  };
}

async function withEnv(values: Record<string, string | undefined>, run: () => Promise<void>) {
  const previous = new Map<string, string | undefined>();
  for (const key of Object.keys(values)) previous.set(key, process.env[key]);
  for (const [key, value] of Object.entries(values)) {
    if (value == null) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    await run();
  } finally {
    for (const [key, value] of previous) {
      if (value == null) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

const page = readFileSync(join(root, "app/submit/page.tsx"), "utf8");
const form = readFileSync(join(root, "components/SubmitWorkForm.tsx"), "utf8");
const footer = readFileSync(join(root, "components/Footer.tsx"), "utf8");
const nav = readFileSync(join(root, "config/site.ts"), "utf8");
const api = readFileSync(join(root, "app/api/submissions/route.ts"), "utf8");
const migration = readFileSync(join(root, "supabase/migrations/0005_work_submissions.sql"), "utf8");

assert.ok(
  primaryNav.some((item) => item.href === "/submit"),
  "primary nav must include /submit",
);
assert.ok(
  /Submissions|Submit Work/.test(
    primaryNav.find((item) => item.href === "/submit")?.label ?? "",
  ),
  "header nav label must be Submissions or Submit Work",
);
assert.ok(footer.includes('href="/submit"'), "footer must link to /submit");
assert.ok(nav.includes('href: "/submit"'), "site config must list /submit");
assert.ok(page.includes("SubmitWorkForm"), "submit page must mount the form");
assert.ok(page.includes("shareMetadata"), "submit page must set share metadata");
assert.ok(form.includes('name="creator"'), "form collects creator name or handle");
assert.ok(form.includes('name="email"'), "form collects email");
assert.ok(form.includes('name="portfolioUrl"'), "form collects optional portfolio URL");
assert.ok(form.includes('name="title"'), "form collects work title");
assert.ok(form.includes('name="category"'), "form collects work category");
assert.ok(form.includes('name="description"'), "form collects description and notes");
assert.ok(form.includes('name="workLinks"'), "form collects work links");
assert.ok(form.includes('name="rightsConfirmed"'), "form requires rights confirmation");
assert.ok(form.includes('name="website"'), "form includes a honeypot field");
assert.ok(form.includes("/api/submissions"), "form posts to the submissions API");
assert.ok(api.includes("parseSubmission"), "API validates submissions server-side");
assert.ok(migration.includes("work_submissions"), "migration creates work_submissions");
assert.equal(HOUSE_SUBMISSIONS_EMAIL, "Hornsandhalos619@gmail.com");
assert.ok(!page.includes("hornshalosshop.myshopify.com"), "submit page must not link the retired shop host");
assert.ok(!form.includes("hornshalosshop.myshopify.com"), "submit form must not link the retired shop host");
assert.deepEqual(
  WORK_CATEGORIES.map((item) => item.id),
  ["graphic-apparel", "digital-art-print", "3d-asset-pack", "physical-product", "custom-art", "other"],
);

{
  const missingEmail = parseSubmission(validInput({ email: "" }));
  assert.equal(missingEmail.ok, false);
  if (!missingEmail.ok) assert.match(missingEmail.error, /email/i);
}

{
  const badEmail = parseSubmission(validInput({ email: "not-an-email" }));
  assert.equal(badEmail.ok, false);
}

{
  const missingTitle = parseSubmission(validInput({ title: "  " }));
  assert.equal(missingTitle.ok, false);
}

{
  const missingLinks = parseSubmission(validInput({ workLinks: "" }));
  assert.equal(missingLinks.ok, false);
}

{
  const badLink = parseSubmission(validInput({ workLinks: "javascript:alert(1)" }));
  assert.equal(badLink.ok, false);
}

{
  const noRights = parseSubmission(validInput({ rightsConfirmed: false }));
  assert.equal(noRights.ok, false);
}

{
  const badCategory = parseSubmission(validInput({ category: "spam-pack" }));
  assert.equal(badCategory.ok, false);
}

{
  const badPortfolio = parseSubmission(validInput({ portfolioUrl: "ftp://files.example" }));
  assert.equal(badPortfolio.ok, false);
}

{
  const parsed = parseSubmission(validInput({ email: "  Maker@Example.com " }));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.email, "maker@example.com");
    assert.equal(parsed.value.workLinks.length, 2);
    assert.equal(parsed.spam, false);
  }
}

{
  const spam = parseSubmission(validInput({ website: "https://spam.example" }));
  assert.equal(spam.ok, true);
  if (spam.ok) assert.equal(spam.spam, true);
}

async function main() {
  await withEnv(
    {
      VERCEL: undefined,
      NEXT_PUBLIC_SUPABASE_URL: undefined,
      SUPABASE_SERVICE_ROLE_KEY: undefined,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: undefined,
      DATABASE_URL: undefined,
      POSTGRES_URL: undefined,
      BLOB_READ_WRITE_TOKEN: undefined,
      SUBMISSIONS_LOCAL_PATH: undefined,
    },
    async () => {
      const dir = await mkdtemp(join(tmpdir(), "work-submissions-"));
      const file = join(dir, "work-submissions.json");
      process.env.SUBMISSIONS_LOCAL_PATH = file;
      try {
        const parsed = parseSubmission(validInput());
        assert.equal(parsed.ok, true);
        if (!parsed.ok) return;
        const result = await persistSubmission(parsed.value);
        assert.equal(result.persisted, true);
        assert.equal(result.via, "local");
        const rows = JSON.parse(await readFile(file, "utf8")) as { title: string; email: string }[];
        assert.equal(rows.length, 1);
        assert.equal(rows[0]?.title, "Obsidian crest print");
        assert.equal(rows[0]?.email, "maker@example.com");
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
  );

  await withEnv(
    {
      VERCEL: "1",
      NEXT_PUBLIC_SUPABASE_URL: undefined,
      SUPABASE_SERVICE_ROLE_KEY: undefined,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: undefined,
      DATABASE_URL: undefined,
      POSTGRES_URL: undefined,
      BLOB_READ_WRITE_TOKEN: undefined,
    },
    async () => {
      const parsed = parseSubmission(validInput());
      assert.equal(parsed.ok, true);
      if (!parsed.ok) return;
      const result = await persistSubmission(parsed.value);
      assert.equal(result.persisted, false);
    },
  );

  console.log("submissions tests ok");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
