import { Link, useOutletContext } from "react-router-dom";
import { api, type SiteSettings } from "../api";
import { Seo } from "../components/Seo";
import { FEATURED_LIMIT, fmtDate, money, useAsync, youtubeId } from "../lib";
import Chain from "../site/Chain";
import { PostCard, PostArt } from "../site/blog";
import { Arrow, Cover, Endorsements, PlayIcon } from "../site/ui";
import { track } from "../analytics";
import { Split } from "../site/Split";

const topics = ["Due diligence", "Tiering by impact", "Fourth parties", "Concentration risk", "Exit planning", "SOC 2 & ISO 27001", "Outsourcing regulation", "Operational resilience", "Board reporting", "Contract controls", "Continuous monitoring"];
const who = [
  ["Early career", "Entering the discipline", "You are moving into supplier risk, procurement, audit or compliance and need the whole lifecycle explained once, properly: intake, tiering, diligence, contract controls, monitoring and exit."],
  ["Practitioner", "Running the process now", "You already assess vendors and want better evidence, sharper questions and decisions you can defend when the regulator, the auditor or the board asks why."],
  ["Leadership & boards", "Owning the exposure", "You hold the risk appetite, the outsourcing register or the resilience plan and need the argument in plain terms, with the trade-offs and residual risk made explicit."],
];
const services = [
  ["Programme design", "Design"], ["Supplier due diligence & assurance", "Assurance"], ["Regulatory readiness", "Compliance"],
  ["Fourth-party & concentration risk", "Resilience"], ["Briefings, training & board sessions", "Enablement"],
];

export default function Home() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const { data } = useAsync(() => Promise.all([api.getBooks(), api.getEndorsements(), api.getEpisodes(), api.getPosts()]));
  const [books, endorsements, episodes, posts] = data ?? [[], [], [], []];
  const featured = books.filter((b) => b.featured).slice(0, FEATURED_LIMIT);
  const consulting = site?.consulting_label ?? "Consulting";
  const name = site?.author_name ?? "";
  const cta = (from: string) => () => track("consulting_cta_click", { from });
  const video = episodes.filter((e) => e.type === "video");
  const hero = video[0] ?? episodes[0];
  const heroId = hero ? youtubeId(hero.youtube_url) : null;
  const eps = episodes.filter((e) => e !== hero).slice(0, 3);

  return (
    <>
      <Seo title="TPRM | Third-Party Risk Management" description={site?.tagline} />

      {/* HERO */}
      <section className="v-hero">
        <div className="v-wrap v-hero__grid">
          <div className="v-hero__copy">
            <Split as="h1" className="v-h1" text="Risk doesn’t stop at your front door." />
            <p className="v-lead">Books, a podcast and advisory for the people who answer for supplier, vendor and outsourcing risk.</p>
            <div className="v-row">
              <Link to="/books" className="v-btn v-btn--ink v-btn--lg">Explore the books <Arrow /></Link>
              <Link to="/podcast" className="v-btn v-btn--ghost v-btn--lg">Listen to the podcast</Link>
            </div>
            {name && (
              <div className="v-by">
                {site?.author_photo_url && <img src={site.author_photo_url} alt="" />}
                <span><b>By {name}</b>{site?.tagline}</span>
              </div>
            )}
          </div>
          <Chain />
        </div>
      </section>

      <div className="v-marq" aria-hidden="true">
        <div className="v-marq__t">{[...topics, ...topics].map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>

      {/* BOOKS */}
      {featured.length > 0 && (
        <section className="v-sec" id="books" aria-labelledby="books-h">
          <div className="v-wrap">
            <div className="v-head2">
              <div><p className="v-eye">Third-party risk knowledge</p><Split as="h2" id="books-h" className="v-h2" text="Every book,\none subject." /></div>
              <p className="v-mute">Read a free chapter of any book before you buy. E-copy or hard copy.</p>
            </div>
            <div className="v-books">
              {featured.map((b, i) => (
                <article key={b.id} className="v-bk v-rv">
                  <Link to={`/books/${b.slug}`} className="v-bk__stage" aria-label={`${b.title}: view book`}><Cover book={b} index={i} alt={false} /></Link>
                  <div className="v-bk__body">
                    <p className="v-bk__lab">{b.series || "Book"}</p>
                    <h3 className="v-h3">{b.title}{b.subtitle && <>: {b.subtitle}</>}</h3>
                    <p className="v-mute">{b.description}</p>
                    <div className="v-bk__foot">
                      <span className="v-price"><small>from</small>{money(b.ebook_price, b.currency)}</span>
                      <span className="v-row">
                        {b.sample_chapter_html && <Link to={`/books/${b.slug}/sample`} className="v-link">Free chapter</Link>}
                        <Link to={`/books/${b.slug}`} className="v-btn v-btn--ink v-btn--sm">Buy <Arrow /></Link>
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="v-center"><Link to="/books" className="v-btn v-btn--ghost v-btn--lg">View all books <Arrow /></Link></div>
          </div>
        </section>
      )}

      {/* WHO */}
      <section className="v-sec v-sec--tight" aria-labelledby="who-h">
        <div className="v-wrap">
          <div className="v-head2"><div><p className="v-eye">Who it’s for</p><Split as="h2" id="who-h" className="v-h2" text="Wherever you are\nin the work." /></div></div>
          <div className="v-who">
            {who.map(([k, t, d], i) => (
              <article key={k} className="v-rv"><span className="v-who__n">0{i + 1}</span><small>{k}</small><h3 className="v-h3">{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      <Endorsements items={endorsements} />

      {/* PODCAST */}
      {episodes.length > 0 && (
        <section className="v-sec v-dark" id="podcast" aria-labelledby="pod-h" style={{ marginBlock: "clamp(2rem, 5vw, 5rem)" }}>
          <div className="v-wrap v-pod">
            <div className="v-pod__copy">
              <p className="v-eye">The podcast</p>
              <Split as="h2" id="pod-h" className="v-h2" style={{ fontSize: "clamp(2.2rem, 4vw, 3.6rem)" }} text="The conversations behind the chapters." />
              <p className="v-lead">Watch the full video conversations, or listen to short audio chapter reviews on the go.</p>
              <div className="v-eps">
                {eps.map((e) => (
                  <Link key={e.id} to={`/podcast/${e.id}`}><span className="v-play"><PlayIcon /></span><b>{e.title}</b><small>{e.type === "audio" ? "Audio" : "Video"}{e.duration && ` · ${e.duration}`}</small></Link>
                ))}
              </div>
              <div className="v-row" style={{ marginTop: "2rem" }}>
                <Link to="/podcast" className="v-btn v-btn--light v-btn--lg">All episodes <Arrow /></Link>
                {site?.youtube_channel_url && <a href={site.youtube_channel_url} className="v-btn v-btn--ghost-d v-btn--lg" target="_blank" rel="noopener noreferrer">YouTube</a>}
              </div>
            </div>
            {hero && (
              <Link to={`/podcast/${hero.id}`} className="v-feature" aria-label={`Play: ${hero.title}`}>
                <PostArt seed={hero.id + hero.title} />
                {heroId && <img src={`https://i.ytimg.com/vi/${heroId}/hqdefault.jpg`} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />}
                <span className="v-feature__big"><PlayIcon /></span>
                <span className="v-feature__txt"><small><span className="v-eq" aria-hidden="true"><i /><i /><i /><i /></span> Latest episode · {fmtDate(hero.published_at)}</small><h3>{hero.title}</h3></span>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* INSIGHTS */}
      {posts.length > 0 && (
        <section className="v-sec" id="insights" aria-labelledby="ins-h">
          <div className="v-wrap">
            <div className="v-head2">
              <div><p className="v-eye">The blog</p><Split as="h2" id="ins-h" className="v-h2" text="Short, sharp\nand practical." /></div>
              <Link to="/blog" className="v-link">All articles <Arrow /></Link>
            </div>
            <div className="v-posts">{posts.slice(0, 3).map((p) => <PostCard key={p.id} post={p} />)}</div>
          </div>
        </section>
      )}

      {/* AUTHOR */}
      {site && (
        <section className="v-sec v-sec--tight" id="author" aria-labelledby="author-h">
          <div className="v-wrap">
            <div className="v-author v-rv">
              <div className="v-author__ph">{site.author_photo_url && <img src={site.author_photo_url} alt={`Portrait of ${site.author_name}`} />}</div>
              <div className="v-author__tx">
                <p className="v-eye">The author</p>
                <Split as="h2" id="author-h" className="v-h2" text={site.author_name} />
                <p className="v-lead">{site.author_bio}</p>
                <Link to="/author" className="v-btn v-btn--ink v-btn--lg">About {site.author_name.split(" ")[0]} <Arrow /></Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CONSULTING */}
      <section className="v-sec v-sec--tight" id="advisory" aria-labelledby="adv-h">
        <div className="v-wrap">
          <div className="v-cta v-rv">
            <div>
              <p className="v-eye">{consulting}</p>
              <Split as="h2" id="adv-h" className="v-h2" text="Take it inside your organisation." />
              <p className="v-lead">Programme design, assurance reviews and board briefings from the author, tailored to your suppliers and your regulator.</p>
              <div className="v-row"><Link to="/consulting" className="v-btn v-btn--ink v-btn--lg" onClick={cta("home_advisory")}>Start a conversation <Arrow /></Link></div>
            </div>
            <ul className="v-svc">{services.map(([t, k]) => <li key={t}><span>{t}</span><small>{k}</small></li>)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}
