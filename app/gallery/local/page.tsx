import type { Metadata } from "next";
import Link from "next/link";
import {
  listPublishedCustomArt,
  listPublishedLocalArtists,
  type LocalArtistEntry,
} from "@/lib/local-artists";
import { shareMetadata } from "@/lib/seo";

const title = "Local Artists";
const description =
  "Local artists and custom art for Horns & Halos / Project SiXXX. The house lists only real approved work.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/gallery/local", { title, description }),
};

export const dynamic = "force-dynamic";

function ArtistCards({ entries }: { entries: LocalArtistEntry[] }) {
  return (
    <div className="grid-2">
      {entries.map((artist) => (
        <article className="card" key={artist.slug}>
          <p className="kicker">
            {artist.lane === "custom" ? "Custom Art" : "Local artist"}
            {artist.locale ? ` · ${artist.locale}` : ""}
          </p>
          <h2>{artist.name}</h2>
          <p className="muted">{artist.bio}</p>
          {artist.portfolioUrl ? (
            <p>
              <a href={artist.portfolioUrl} rel="noopener noreferrer" target="_blank">
                Portfolio
              </a>
            </p>
          ) : null}
          {artist.works.length ? (
            <ul className="local-works">
              {artist.works.map((work) => (
                <li key={`${artist.slug}-${work.title}`}>
                  <strong>{work.title}</strong>
                  {work.medium ? <span className="muted"> · {work.medium}</span> : null}
                  {work.year ? <span className="muted"> · {work.year}</span> : null}
                  {work.caption ? <p className="muted">{work.caption}</p> : null}
                  {work.priceNote ? <p className="muted">{work.priceNote}</p> : null}
                  {work.href ? (
                    <p>
                      <a href={work.href} rel="noopener noreferrer" target="_blank">
                        View work
                      </a>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </div>
  );
}

export default async function LocalArtistsPage() {
  const [locals, custom] = await Promise.all([
    listPublishedLocalArtists(),
    listPublishedCustomArt(),
  ]);

  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Gallery</p>
        <h1>Local Artists</h1>
        <p className="lede">
          Real makers only. The house does not hang invented names, pieces, or
          prices. Send work through Submissions if you want a review.
        </p>
      </header>

      <nav className="lane-nav" aria-label="Gallery lanes">
        <a href="#local-artists">Local Artists</a>
        <a href="#custom-art">Custom Art</a>
        <Link href="/gallery">House roster</Link>
      </nav>

      <section id="local-artists" className="gallery-lane" aria-labelledby="local-artists-title">
        <h2 id="local-artists-title">Local Artists Gallery</h2>
        {locals.length ? (
          <ArtistCards entries={locals} />
        ) : (
          <div className="card void-glass showcase-frame">
            <p className="kicker">Open call</p>
            <h3>Now Accepting Local Artists</h3>
            <p className="muted">
              No local-artist entries are listed yet. When a real maker is
              approved, their name and work land here. Until then this frame
              stays empty on purpose.
            </p>
            <div className="cta-row">
              <Link className="btn btn-house" href="/submit">
                Submit work
              </Link>
            </div>
          </div>
        )}
      </section>

      <section id="custom-art" className="gallery-lane" aria-labelledby="custom-art-title">
        <h2 id="custom-art-title">Custom Art</h2>
        {custom.length ? (
          <ArtistCards entries={custom} />
        ) : (
          <div className="card void-glass showcase-frame">
            <p className="kicker">Custom lane</p>
            <h3>Now Accepting Custom Art</h3>
            <p className="muted">
              Custom pieces and custom listings wait for a real maker and a
              house review. Nothing here is a placeholder product.
            </p>
            <div className="cta-row">
              <Link className="btn btn-ember" href="/submit?category=custom-art">
                Submit custom art
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
