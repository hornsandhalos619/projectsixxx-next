import type { Metadata } from "next";
import Link from "next/link";
import { shareMetadata } from "@/lib/seo";

const title = "Web design";
const description = "House web design — haunting atmosphere over sterile IA.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/services/web-design", { title, description }),
};

export default function WebDesignPage() {
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Services</p>
        <h1>Web design</h1>
        <p className="lede">
          Dual surface: night skin, corporate bones. Tokens, type, and routes
          that do not collapse into a template.
        </p>
      </header>
      <p className="muted">Scope, rate, and timeline live on the schedule form. There is no pretend checkout.</p>
      <div className="cta-row">
        <Link className="btn btn-house" href="/schedule">
          Schedule
        </Link>
        <Link className="btn" href="/contact">
          Contact
        </Link>
      </div>
    </div>
  );
}
