import type { Metadata } from "next";
import Link from "next/link";
import { shareMetadata } from "@/lib/seo";

const title = "Agentic bots";
const description = "Constrained agents. House rules. No unauthorized-access theater.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/services/agentic-bots", { title, description }),
};

export default function AgenticBotsPage() {
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Services</p>
        <h1>Agentic bots</h1>
        <p className="lede">
          Agents that read, draft, and file. They do not pick locks. Research
          on this house means public-source literacy — never exploit how-tos.
        </p>
      </header>
      <section className="card" aria-labelledby="ai-agent-file-fault-checker-title">
        <h2 id="ai-agent-file-fault-checker-title">
          Free tool: AI Agent File Fault Checker
        </h2>
        <p className="muted">
          See what your website tells AI agents. Enter your domain to check its
          AI-agent discovery files, skill checksums, DNS records, and API
          catalog. You'll get a downloadable list of findings, each with a
          suggested fix. Free to run on Apify; runs count toward the usage
          included in your own Apify plan.
        </p>
        <div className="cta-row">
          <a
            className="btn btn-house"
            href="https://apify.com/hornsandhalos/ai-agent-file-checker"
            rel="noopener noreferrer"
            target="_blank"
          >
            Check your site with AI Agent File Fault Checker
          </a>
        </div>
        <p className="muted">
          Found this useful?{" "}
          <a
            href="https://buy.stripe.com/3cIcN695u5ft5d4a0L0RG01"
            rel="noopener noreferrer"
            target="_blank"
          >
            Leave a tip for Project Sixxx
          </a>
        </p>
      </section>
      <div className="cta-row">
        <Link className="btn btn-house" href="/schedule">
          Schedule
        </Link>
      </div>
    </div>
  );
}
