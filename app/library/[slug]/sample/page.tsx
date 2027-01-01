import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allLibraryWorks } from "@/lib/library";
import { getLibraryTitle } from "@/lib/titles/store";
import { shareMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allLibraryWorks().map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const work = await getLibraryTitle(slug);
  if (!work) return { title: "Sample" };
  const title = `Sample — ${work.title}`;
  return {
    title,
    description: work.dek,
    ...shareMetadata(`/library/${work.slug}/sample`, {
      title,
      description: work.dek,
    }),
  };
}

export default async function LibrarySamplePage({ params }: Props) {
  const { slug } = await params;
  const work = await getLibraryTitle(slug);
  if (!work) notFound();

  return (
    <article className="shell">
      <header className="page-head">
        <p className="kicker">
          Reader
        </p>
        <h1>{work.title}</h1>
        <p className="lede">Local sample. No account required. No payment.</p>
      </header>
      <div className="prose mdx">
        {work.sample.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      <div className="cta-row">
        <Link className="btn btn-house" href={`/library/${work.slug}`}>
          Work detail
        </Link>
        <Link className="btn" href="/library">
          Library
        </Link>
      </div>
    </article>
  );
}
