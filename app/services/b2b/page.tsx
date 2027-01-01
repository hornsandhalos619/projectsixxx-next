import type { Metadata } from "next";
import Link from "next/link";
import { shareMetadata } from "@/lib/seo";

const title = "B2B";
const description = "B2B engagements. Abacus Films, Oakwood-Residential.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/services/b2b", { title, description }),
};

export default function B2BPage() {
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Services</p>
        <h1>B2B</h1>
        <p className="lede">Quiet work for companies that do not need a carnival.</p>
      </header>
      <div className="grid-2">
        <article className="card">
          <h2>Abacus Films</h2>
          <p className="muted">Production house, night-side tooling.</p>
        </article>
        <article className="card">
          <h2>Oakwood-Residential</h2>
          <p className="muted">Residential operations, sterile IA.</p>
        </article>
      </div>
      <div className="cta-row">
        <Link className="btn btn-house" href="/schedule">
          Schedule
        </Link>
      </div>
    </div>
  );
}
