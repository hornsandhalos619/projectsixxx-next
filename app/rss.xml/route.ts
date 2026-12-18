import { overmindRssResponse } from "@/lib/overmind-rss";

export const dynamic = "force-dynamic";

export function GET() {
  return overmindRssResponse();
}
