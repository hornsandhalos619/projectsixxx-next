import type { Metadata } from "next";
import Link from "next/link";
import { housePillars } from "@/config/pillars";
import { SERVICE_INQUIRE_EMAIL, serviceTiers } from "@/lib/services";
import { shareMetadata } from "@/lib/seo";

const title = "Services";
const description =
  "AI, automation, design, and digital services from $15. Micro-tasks, small-business packs, starter automations, and scoped agent work.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/services", { title, description }),
};

const lanes = [
  {
    href: "/services/web-design",
    title: "Web design",
    dek: "Sites with atmosphere over a clean IA. No kit sludge.",
  },
  {
    href: "/services/agentic-bots",
    title: "Agentic bots",
    dek: "Agents that stay on a leash. House rules first.",
  },
  {
    href: "/services/b2b",
    title: "B2B",
    dek: "Quiet engagements. Abacus Films, Oakwood-Residential.",
  },
];

export default function ServicesPage() {
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Services</p>
        <h1>From $15</h1>
        <p className="lede">
          AI, automation, design, and digital work for people who need a real
          deliverable. Starting prices below. Larger jobs get a scope first. No
          invented clients, stats, or case studies.
        </p>
      </header>

      <section className="section" aria-labelledby="service-tiers-title">
        <p className="kicker">Lineup</p>
        <h2 id="service-tiers-title">Tiered work</h2>
        <div className="grid-2 service-tiers">
          {serviceTiers.map((tier) => (
            <article className="card" key={tier.id}>
              <p className="kicker">{tier.price}</p>
              <h3>{tier.name}</h3>
              <p className="muted">{tier.dek}</p>
              <ul className="service-tier-list">
                {tier.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="card void-glass" aria-labelledby="service-inquire-title">
        <p className="kicker">Inquire or book</p>
        <h2 id="service-inquire-title">Write the job</h2>
        <p className="muted">
          Email{" "}
          <a href={`mailto:${SERVICE_INQUIRE_EMAIL}`}>{SERVICE_INQUIRE_EMAIL}</a>
          , or send the schedule form. Small jobs are payable via Venmo business
          profile on delivery. This page does not take a card.
        </p>
        <div className="cta-row">
          <a className="btn btn-house" href={`mailto:${SERVICE_INQUIRE_EMAIL}`}>
            Email 6
          </a>
          <Link className="btn btn-ember" href="/schedule">
            Schedule
          </Link>
          <Link className="btn" href="/contact">
            Contact
          </Link>
        </div>
      </section>

      <section className="section">
        <p className="kicker">Seven pillars</p>
        <div className="pillars pillars-seven">
          {housePillars.map((pillar) => (
            <article className="pillar" key={pillar.slug}>
              <h3>{pillar.title}</h3>
              <p>{pillar.dek}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid-2">
        {lanes.map((item) => (
          <Link className="card" key={item.href} href={item.href}>
            <h2>{item.title}</h2>
            <p className="muted">{item.dek}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
