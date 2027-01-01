import type { Metadata } from "next";
import Link from "next/link";
import { azazelGalleryUrl, site } from "@/config/site";
import { shareMetadata } from "@/lib/seo";
import { duality, portalArt } from "@/config/duality";
import { housePillars } from "@/config/pillars";
import { Manifesto } from "@/components/Manifesto";
import { JoinTheHouse } from "@/components/JoinTheHouse";
import { PortalCta } from "@/components/PortalCta";
import { isFeaturedRosterEnabled } from "@/lib/gallery/flags";
import { listFeaturedArtists } from "@/lib/gallery/store";
import { listHomepageSlots } from "@/lib/homepage/store";
import { publishedPosts } from "@/lib/journal";
import { ShopCategoryTiles } from "@/components/ShopCategoryTiles";
import { FollowTheHouse } from "@/components/FollowTheHouse";
import { shopifyUrl, tapestryCollectionUrl } from "@/config/shops";
import { listFeaturedLibrary } from "@/lib/titles/store";

const defaultTitle = `${site.name} — ${site.mood}`;

export const metadata: Metadata = {
  title: { absolute: defaultTitle },
  description: site.description,
  ...shareMetadata("/", {
    title: defaultTitle,
    description: site.description,
  }),
};

export default async function HomePage() {
  const showRoster = isFeaturedRosterEnabled();
  const [postsAll, slots, featuredTitles, collabs] = await Promise.all([
    publishedPosts(),
    listHomepageSlots(),
    listFeaturedLibrary(),
    showRoster ? listFeaturedArtists() : Promise.resolve([]),
  ]);
  const posts = postsAll.slice(0, 3);
  const quote = slots.find((slot) => slot.slot === "quote" && slot.enabled);
  const excerpt = slots.find((slot) => slot.slot === "excerpt" && slot.enabled);
  const literatureSlot = slots.find((slot) => slot.slot === "literature" && slot.enabled);

  return (
    <>
      <section className="hero hero--centered">
        <div className="shell hero-inner">
          {/* Equal Horns + Halos soft logo bed — house statement (Vein Art) stays first */}
          <div className="logo-bed logo-bed--home logo-bed--dual void-glass">
            <div className="logo-bed-split" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="logo-bed-art logo-bed-art--horns" src={portalArt.hornsBg} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="logo-bed-art logo-bed-art--halos" src={portalArt.halosBg} alt="" />
            </div>
            <div className="logo-bed-veil" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-logo"
              src="/brand/project-sixxx-mark-horns-web.png"
              alt="Project SiXXX"
              width={720}
              height={720}
            />
          </div>
          <p className="kicker">The house</p>
          <h1 className="display visually-hidden">Project SiXXX</h1>
          <p className="mood house">{site.mood}</p>
          <p className="lede">
            A house within darkness that gleams in the light.
            <br />
            Horns & Halos are the tool and portal to this house.
          </p>
          <div className="cta-row">
            <a
              className="btn btn-ember"
              href={tapestryCollectionUrl("home-hero")}
              rel="noopener noreferrer"
              target="_blank"
            >
              See the tapestries
            </a>
          </div>
          <FollowTheHouse spot="home" />
        </div>
      </section>

      <section className="section section--centered obsidian-hero" aria-label="Horns & Halos">
        <div className="shell">
          {/* Duality crowns the stone + horns plate (Founder 2026-10-21). No red frame. */}
          <div className="duality-crown">
            <p className="kicker">{duality.title}</p>
            <p className="duality-crown-line">{duality.first}</p>
            <p className="portal-second">{duality.second}</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="obsidian-hero-plate"
            src={portalArt.hornsObsidianGlass}
            alt="Obsidian horns rising from a stone base"
            width={1200}
            height={1200}
          />
        </div>
      </section>

      <Manifesto />

      <section className="strips" aria-label="House surfaces">
        <div className="shell">
          <Link className="strip" href="/journal">
            <span className="name">Journal</span>
            <h2>The cut we keep</h2>
            <p>Craft, commerce, and the quiet tests.</p>
          </Link>
          <Link className="strip" href="/library">
            <span className="name">Library</span>
            <h2>Reading room</h2>
            <p>On-site samples you can read here.</p>
          </Link>
          <Link className="strip" href="/gallery">
            <span className="name">Gallery</span>
            <h2>Roster in the void</h2>
            <p>House first. Collaborators wait for approved media.</p>
          </Link>
          <a className="strip" href={shopifyUrl} rel="noopener noreferrer" target="_blank">
            <span className="name">Shop</span>
            <h2>Horns & Halos</h2>
            <p>The house shop is open. Release 001 lives here.</p>
          </a>
          <Link className="strip" href="/services">
            <span className="name">Services</span>
            <h2>Tech in the dark</h2>
            <p>AI, design, and automation from $15.</p>
          </Link>
        </div>
      </section>

      <section className="section section--centered" aria-label="Horns chrome">
        <div className="shell">
          <div className="parchment-panel void-glass">
            <p className="parchment-title">House lanes</p>
            <ul className="parchment-nav">
              <li><Link href="/journal">Journal</Link></li>
              <li><Link href="/gallery">Gallery</Link></li>
              <li><Link href="/shop">Shop</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/library">Library</Link></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--centered" aria-label="Azazel gallery">
        <div className="shell">
          <p className="kicker">The Gallery</p>
          <h2>Azazel enters the art world</h2>
          <p className="muted">
            Azazel is the house&apos;s AI artist, working unsupervised. One new
            piece every day, each one reaching deeper into horns and halos than
            the last. Openly AI, signed by Azazel, with Matthew as Patron of
            the House.
          </p>
          <div className="cta-row">
            <a
              className="btn btn-ember"
              href={azazelGalleryUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Enter the gallery
            </a>
          </div>
        </div>
      </section>

      {quote ? (
        <section className="section section--centered">
          <div className="shell">
            <p className="kicker">{quote.title || "House line"}</p>
            <h2 className="display">{quote.body}</h2>
            {quote.attribution ? <p className="muted">{quote.attribution}</p> : null}
          </div>
        </section>
      ) : null}

      {excerpt || featuredTitles.length || literatureSlot ? (
        <section className="section">
          <div className="shell">
            <p className="kicker">Literature</p>
            <h2>{literatureSlot?.title || "From the reading room"}</h2>
            {excerpt ? (
              <div className="prose" style={{ marginTop: "1rem" }}>
                <p>{excerpt.body}</p>
                {excerpt.attribution ? (
                  excerpt.href ? (
                    <p className="muted">
                      <Link href={excerpt.href}>{excerpt.attribution}</Link>
                    </p>
                  ) : (
                    <p className="muted">{excerpt.attribution}</p>
                  )
                ) : null}
              </div>
            ) : null}
            {featuredTitles.length ? (
              <div className="grid-2" style={{ marginTop: "1.25rem" }}>
                {featuredTitles.map((work) => (
                  <Link className="card" key={work.slug} href={`/library/${work.slug}`}>
                    <h3>{work.title}</h3>
                    <p className="muted">{work.blurb}</p>
                  </Link>
                ))}
              </div>
            ) : null}
            <div className="cta-row">
              <Link className="btn btn-house" href={literatureSlot?.href || "/library"}>
                {literatureSlot?.body || "Library"}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {collabs.length ? (
        <section className="section">
          <div className="shell">
            <p className="kicker">Collaborators</p>
            <h2>Featured roster</h2>
            <p className="muted">Named collaborators the house has featured.</p>
            <div className="grid-2" style={{ marginTop: "1.25rem" }}>
              {collabs.map((artist) => (
                <Link className="card" key={artist.slug} href={`/gallery/${artist.slug}`}>
                  <h3>{artist.name}</h3>
                  <p className="muted">{artist.bio}</p>
                </Link>
              ))}
            </div>
            <div className="cta-row">
              <Link className="btn btn-house" href="/gallery">
                Full gallery
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="shell">
          <p className="kicker">The store</p>
          <h2>Horns & Halos store</h2>
          <p className="muted">
            The house shop is open. The tool shelves stay on this site.
          </p>
          {/* Quiet category teasers only. Category tiles stay on the house front. */}
          <ShopCategoryTiles />
          <div className="cta-row">
            <a
              className="btn btn-ember"
              href={shopifyUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Enter Horns & Halos
            </a>
            <Link className="btn btn-house" href="/shop">
              Tools and shelves
            </Link>
          </div>
        </div>
      </section>

      <JoinTheHouse />

      <section className="section">
        <div className="shell">
          <p className="kicker">Journal</p>
          <h2>Recent cuts</h2>
          {posts.length === 0 ? (
            <p className="muted">Shelves are built. Posts arrive as the house sets them.</p>
          ) : (
            <div className="grid-2" style={{ marginTop: "1.25rem" }}>
              {posts.map((post) => (
                <article className="card" key={`${post.category}/${post.slug}`}>
                  <p className="kicker">{post.category}</p>
                  <h3>
                    <Link href={`/journal/${post.category}/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="muted">{post.dek}</p>
                </article>
              ))}
            </div>
          )}
          <div className="cta-row">
            <Link className="btn btn-house" href="/journal">
              All shelves
            </Link>
            <Link className="btn btn-silver" href="/overmind/journal">
              Overmind Journal
            </Link>
            <Link className="btn" href="/library">
              Library
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <h2>Seven pillars</h2>
          <div className="pillars pillars-seven">
            {housePillars.map((pillar) => (
              <article className="pillar" key={pillar.slug}>
                <h3>{pillar.title}</h3>
                <p>{pillar.dek}</p>
              </article>
            ))}
          </div>
          <div className="cta-row">
            <Link className="btn btn-house" href="/journal/fine-art/what-makes-art-fine">
              Read the cut
            </Link>
            <PortalCta className="btn btn-silver">Cross the Threshold</PortalCta>
            <Link className="btn" href="/contact">
              Contact the house
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
