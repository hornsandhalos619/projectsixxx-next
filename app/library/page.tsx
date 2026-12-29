import type { Metadata } from "next";
import Link from "next/link";
import { listLibraryTitles } from "@/lib/titles/store";

import { shareMetadata } from "@/lib/seo";

const title = "Library";
const description = "The reading room. On-site samples you can read here.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/library", { title, description }),
};

export const dynamic = "force-dynamic";

export default async function LibraryIndexPage() {
  const works = await listLibraryTitles();
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Library</p>
        <h1>Reading room</h1>
        <p className="lede">
          The catalog is plain. The samples are here to be read. There is no
          pretend checkout on this shelf.
        </p>
      </header>
      <div className="grid-2">
        {works.map((work) => (
          <article className="card" key={work.slug}>
            <p className="kicker">{work.format}</p>
            <h2>
              <Link href={`/library/${work.slug}`}>{work.title}</Link>
            </h2>
            <p className="muted">{work.blurb}</p>
            <p className="muted">
              {work.author} · {work.year}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
