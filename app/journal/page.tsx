import type { Metadata } from "next";
import Link from "next/link";
import { journalTaxonomy, taxonomyCopy } from "@/config/site";
import { publishedPosts } from "@/lib/journal";
import { shareMetadata } from "@/lib/seo";

const title = "Journal";
const description = "House writing. Craft, commerce, and the quiet tests.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/journal", { title, description }),
};

export const dynamic = "force-dynamic";

export default async function JournalIndexPage() {
  const posts = await publishedPosts();
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Journal</p>
        <h1>The cut we keep</h1>
        <p className="lede">The shelves stay plain. The sentences carry the night.</p>
      </header>

      <section>
        {posts.map((post) => (
          <article key={`${post.category}/${post.slug}`} className="card" style={{ marginBottom: "1px" }}>
            <p className="kicker">{post.category}</p>
            <h2>
              <Link href={`/journal/${post.category}/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="muted">{post.dek}</p>
          </article>
        ))}
      </section>

      <section className="section">
        <p className="kicker">Shelves</p>
        <div className="grid-2">
          {journalTaxonomy.map((slug) => (
            <Link className="card" key={slug} href={`/journal/${slug}`}>
              <h3>{taxonomyCopy[slug].title}</h3>
              <p className="muted">{taxonomyCopy[slug].dek}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
