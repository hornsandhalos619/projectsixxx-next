import { NextResponse } from "next/server";
import { parseSubmission, persistSubmission, type WorkSubmissionInput } from "@/lib/submissions";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return ip;
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function POST(request: Request) {
  try {
    if (rateLimited(clientKey(request))) {
      return NextResponse.json({ ok: false, error: "Too many submissions. Try again later." }, { status: 429 });
    }

    const body = (await request.json()) as WorkSubmissionInput;
    const parsed = parseSubmission(body);
    if (!parsed.ok) {
      return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
    }
    if (parsed.spam) {
      return NextResponse.json({ ok: true, persisted: true });
    }

    const result = await persistSubmission(parsed.value);
    if (!result.persisted) {
      return NextResponse.json(
        {
          ok: false,
          persisted: false,
          error: "The house cannot keep submissions until storage is configured.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true, persisted: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not read that submission." }, { status: 400 });
  }
}
