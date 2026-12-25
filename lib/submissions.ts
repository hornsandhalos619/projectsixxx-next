import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { list, put } from "@vercel/blob";
import { localAllowed } from "@/lib/cms/local-allowed";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import {
  HOUSE_SUBMISSIONS_EMAIL,
  WORK_CATEGORIES,
  type WorkCategoryId,
} from "@/lib/submissions-shared";

export { HOUSE_SUBMISSIONS_EMAIL, WORK_CATEGORIES, type WorkCategoryId };

export type WorkSubmissionInput = {
  creator?: string;
  email?: string;
  portfolioUrl?: string;
  title?: string;
  category?: string;
  description?: string;
  workLinks?: string;
  rightsConfirmed?: boolean | string;
  website?: string;
};

export type WorkSubmission = {
  id: string;
  creator: string;
  email: string;
  portfolioUrl: string | null;
  title: string;
  category: WorkCategoryId;
  description: string;
  workLinks: string[];
  rightsConfirmed: true;
  createdAt: string;
};

export type ParseResult =
  | { ok: false; error: string }
  | { ok: true; spam: boolean; value: Omit<WorkSubmission, "id" | "createdAt"> };

export type PersistResult = { ok: true; persisted: boolean; via?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CATEGORY_IDS = new Set<string>(WORK_CATEGORIES.map((item) => item.id));

function trim(value: unknown): string {
  return String(value ?? "").trim();
}

function truthy(value: unknown): boolean {
  if (value === true) return true;
  const raw = trim(value).toLowerCase();
  return raw === "true" || raw === "on" || raw === "yes" || raw === "1";
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseWorkLinks(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(/[\n,]+/)
        .map((part) => part.trim())
        .filter(Boolean),
    ),
  ];
}

export function categoryLabel(id: string): string {
  return WORK_CATEGORIES.find((item) => item.id === id)?.label ?? id;
}

export function parseSubmission(input: WorkSubmissionInput): ParseResult {
  const website = trim(input.website);
  const creator = trim(input.creator);
  const email = trim(input.email).toLowerCase();
  const portfolioUrl = trim(input.portfolioUrl);
  const title = trim(input.title);
  const category = trim(input.category);
  const description = trim(input.description);
  const workLinks = parseWorkLinks(trim(input.workLinks));
  const rightsConfirmed = truthy(input.rightsConfirmed);

  if (website) {
    return {
      ok: true,
      spam: true,
      value: {
        creator: creator || "spam",
        email: email || "spam@invalid.example",
        portfolioUrl: null,
        title: title || "spam",
        category: "other",
        description: "",
        workLinks: [],
        rightsConfirmed: true,
      },
    };
  }

  if (!creator) return { ok: false, error: "Name or handle is required." };
  if (creator.length > 120) return { ok: false, error: "Name or handle is too long." };
  if (!email) return { ok: false, error: "Email is required." };
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return { ok: false, error: "Need a real email." };
  }
  if (portfolioUrl) {
    if (portfolioUrl.length > 2000 || !isHttpUrl(portfolioUrl)) {
      return { ok: false, error: "Portfolio URL must be a valid http(s) link." };
    }
  }
  if (!title) return { ok: false, error: "Work title is required." };
  if (title.length > 200) return { ok: false, error: "Work title is too long." };
  if (!CATEGORY_IDS.has(category)) {
    return { ok: false, error: "Choose a work type." };
  }
  if (!description) {
    return { ok: false, error: "Description and notes are required." };
  }
  if (description.length > 4000) {
    return { ok: false, error: "Description is too long." };
  }
  if (workLinks.length === 0) {
    return { ok: false, error: "Add at least one link to view or download the work." };
  }
  if (workLinks.length > 8) {
    return { ok: false, error: "Keep work links to eight or fewer." };
  }
  for (const link of workLinks) {
    if (link.length > 2000 || !isHttpUrl(link)) {
      return { ok: false, error: "Each work link must be a valid http(s) URL." };
    }
  }
  if (!rightsConfirmed) {
    return {
      ok: false,
      error: "Confirm you own the work and authorize review for online listing.",
    };
  }

  return {
    ok: true,
    spam: false,
    value: {
      creator,
      email,
      portfolioUrl: portfolioUrl || null,
      title,
      category: category as WorkCategoryId,
      description,
      workLinks,
      rightsConfirmed: true,
    },
  };
}

function localSubmissionPath(): string {
  const override = (process.env.SUBMISSIONS_LOCAL_PATH ?? "").trim();
  if (override) return override;
  return path.join(process.cwd(), "data", "work-submissions.json");
}

function stamp(value: Omit<WorkSubmission, "id" | "createdAt">): WorkSubmission {
  return {
    ...value,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
}

async function persistSupabase(row: WorkSubmission): Promise<void> {
  const { error } = await getSupabase().from("work_submissions").insert({
    id: row.id,
    creator: row.creator,
    email: row.email,
    portfolio_url: row.portfolioUrl,
    title: row.title,
    category: row.category,
    description: row.description,
    work_links: row.workLinks,
    rights_confirmed: row.rightsConfirmed,
    created_at: row.createdAt,
  });
  if (error) throw new Error(error.message);
}

let neonReady: Promise<void> | null = null;

function neonUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

async function persistNeon(row: WorkSubmission): Promise<void> {
  const url = neonUrl();
  if (!url) throw new Error("database_unconfigured");
  const sql = neon(url);
  if (!neonReady) {
    neonReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS work_submissions (
          id UUID PRIMARY KEY,
          creator TEXT NOT NULL,
          email TEXT NOT NULL,
          portfolio_url TEXT,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL,
          work_links JSONB NOT NULL,
          rights_confirmed BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  await neonReady;
  await sql`
    INSERT INTO work_submissions (
      id, creator, email, portfolio_url, title, category, description, work_links, rights_confirmed, created_at
    ) VALUES (
      ${row.id}, ${row.creator}, ${row.email}, ${row.portfolioUrl}, ${row.title}, ${row.category},
      ${row.description}, ${JSON.stringify(row.workLinks)}::jsonb, ${row.rightsConfirmed}, ${row.createdAt}
    )
  `;
}

async function persistBlob(row: WorkSubmission): Promise<void> {
  const token = (process.env.BLOB_READ_WRITE_TOKEN ?? "").trim();
  if (!token) throw new Error("blob_unconfigured");
  await put(`work-submissions/${row.id}.json`, JSON.stringify(row), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType: "application/json",
    token,
  });
}

async function persistLocal(row: WorkSubmission): Promise<void> {
  const file = localSubmissionPath();
  await mkdir(path.dirname(file), { recursive: true });
  const rows = await readLocal();
  rows.push(row);
  await writeFile(file, `${JSON.stringify(rows, null, 2)}\n`);
}

async function readLocal(): Promise<WorkSubmission[]> {
  try {
    const parsed = JSON.parse(await readFile(localSubmissionPath(), "utf8")) as WorkSubmission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function persistSubmission(
  value: Omit<WorkSubmission, "id" | "createdAt">,
): Promise<PersistResult> {
  const row = stamp(value);
  const stores: { name: string; ready: boolean; save: () => Promise<void> }[] = [
    { name: "supabase", ready: supabaseConfigured(), save: () => persistSupabase(row) },
    { name: "postgres", ready: Boolean(neonUrl()), save: () => persistNeon(row) },
    {
      name: "blob",
      ready: Boolean((process.env.BLOB_READ_WRITE_TOKEN ?? "").trim()),
      save: () => persistBlob(row),
    },
    { name: "local", ready: localAllowed(), save: () => persistLocal(row) },
  ];

  for (const store of stores) {
    if (!store.ready) continue;
    try {
      await store.save();
      return { ok: true, persisted: true, via: store.name };
    } catch {
      console.error("submission store failed", store.name);
    }
  }
  return { ok: true, persisted: false };
}

function asLinks(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function fromUnknown(raw: unknown): WorkSubmission | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const links = asLinks(row.workLinks).length ? asLinks(row.workLinks) : asLinks(row.work_links);
  const id = trim(row.id);
  const email = trim(row.email);
  const title = trim(row.title);
  if (!id || !email || !title) return null;
  return {
    id,
    creator: trim(row.creator),
    email,
    portfolioUrl: trim(row.portfolioUrl ?? row.portfolio_url) || null,
    title,
    category: (CATEGORY_IDS.has(trim(row.category)) ? trim(row.category) : "other") as WorkCategoryId,
    description: trim(row.description),
    workLinks: links.map((item) => trim(item)).filter(Boolean),
    rightsConfirmed: true,
    createdAt: trim(row.createdAt ?? row.created_at) || new Date().toISOString(),
  };
}

async function listSupabase(): Promise<WorkSubmission[]> {
  const { data, error } = await getSupabase()
    .from("work_submissions")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromUnknown).filter((row): row is WorkSubmission => Boolean(row));
}

async function listNeon(): Promise<WorkSubmission[]> {
  const url = neonUrl();
  if (!url) throw new Error("database_unconfigured");
  const sql = neon(url);
  if (!neonReady) {
    neonReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS work_submissions (
          id UUID PRIMARY KEY,
          creator TEXT NOT NULL,
          email TEXT NOT NULL,
          portfolio_url TEXT,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL,
          work_links JSONB NOT NULL,
          rights_confirmed BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  await neonReady;
  const rows = await sql`SELECT * FROM work_submissions ORDER BY created_at DESC`;
  return rows.map(fromUnknown).filter((row): row is WorkSubmission => Boolean(row));
}

async function listBlob(): Promise<WorkSubmission[]> {
  const token = (process.env.BLOB_READ_WRITE_TOKEN ?? "").trim();
  if (!token) throw new Error("blob_unconfigured");
  const { blobs } = await list({ prefix: "work-submissions/", token });
  const rows = await Promise.all(
    blobs.map(async (entry) => {
      try {
        const response = await fetch(entry.url, {
          cache: "no-store",
          headers: { authorization: `Bearer ${token}` },
        });
        if (!response.ok) return null;
        return fromUnknown(await response.json());
      } catch {
        return null;
      }
    }),
  );
  return rows
    .filter((row): row is WorkSubmission => Boolean(row))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listSubmissions(): Promise<WorkSubmission[]> {
  const stores: { ready: boolean; load: () => Promise<WorkSubmission[]> }[] = [
    { ready: supabaseConfigured(), load: listSupabase },
    { ready: Boolean(neonUrl()), load: listNeon },
    {
      ready: Boolean((process.env.BLOB_READ_WRITE_TOKEN ?? "").trim()),
      load: listBlob,
    },
    { ready: localAllowed(), load: readLocal },
  ];

  for (const store of stores) {
    if (!store.ready) continue;
    try {
      return await store.load();
    } catch {
      console.error("submission list failed");
    }
  }
  return [];
}
