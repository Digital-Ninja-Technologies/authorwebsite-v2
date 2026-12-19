import { useState } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { api, type Episode as Ep, type SiteSettings } from "../api";
import { ErrorBox } from "../components/ui";
import { Seo } from "../components/Seo";
import { fmtDate, spotifyEmbed, useAsync, youtubeId } from "../lib";
import { PostArt } from "../site/blog";
import { Arrow, Loading, PlayIcon } from "../site/ui";
import { track } from "../analytics";
import { Split } from "../site/Split";

function Thumb({ ep }: { ep: Ep }) {
  const id = youtubeId(ep.youtube_url);
  return (
    <>
      <PostArt seed={ep.id + ep.title} className="v-art" />
      {id && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />}
      <span className="v-ep__p" aria-hidden="true"><PlayIcon /></span>
      {ep.duration && <span className="v-ep__d">{ep.duration}</span>}
    </>
  );
}

export function Player({ ep, autoplay }: { ep: Ep; autoplay?: boolean }) {
  const hit = () => track("podcast_play", { episode: ep.id });
  if (ep.type === "audio") {
    const link = ep.audio_url ?? "";
    const sp = spotifyEmbed(link);
    if (sp) return <iframe className="spotify" src={sp} title={ep.title} height="152" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" onLoad={hit} />;
    if (/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(link)) return <audio controls preload="none" src={link} autoPlay={autoplay} style={{ width: "100%", marginTop: "1rem" }} onPlay={hit} />;
    return link ? <a className="v-btn v-btn--ink" href={link} target="_blank" rel="noopener noreferrer" onClick={hit}>Listen to this episode <Arrow /></a> : null;
  }
  const id = youtubeId(ep.youtube_url);
  if (id) return (
    <div className="v-vid" onClick={hit}>
      <iframe src={`https://www.youtube-nocookie.com/embed/${id}${autoplay ? "?autoplay=1" : ""}`} title={ep.title} loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  );
  return <a className="v-btn v-btn--ink" href={ep.youtube_url} target="_blank" rel="noopener noreferrer">Watch on YouTube <Arrow /></a>;
}

const Mic = () => (
  <svg className="v-mic" viewBox="0 0 200 260" role="img" aria-label="Podcast microphone illustration">
    <ellipse cx="100" cy="246" rx="62" ry="8" fill="rgba(0,0,0,.35)" />
    <rect x="92" y="196" width="16" height="44" fill="#FF4A1C" />
    <rect x="60" y="238" width="80" height="8" rx="4" fill="#FF8A6B" />
    <path d="M44 112v18a56 56 0 0 0 112 0v-18" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    <rect x="68" y="20" width="64" height="130" rx="32" fill="#fff" />
    <g stroke="#0C0D10" strokeWidth="3" opacity=".5"><path d="M68 54h64M68 76h64M68 98h64M68 120h64" /><path d="M100 20v130" /></g>
    <rect x="68" y="20" width="64" height="130" rx="32" fill="none" stroke="#FF4A1C" strokeWidth="5" />
    <g fill="none" stroke="#FF4A1C" strokeWidth="4" strokeLinecap="round" opacity=".8"><path d="M20 70q-10 40 0 80" /><path d="M180 70q10 40 0 80" /><path d="M6 56q-18 54 0 108" opacity=".45" /><path d="M194 56q18 54 0 108" opacity=".45" /></g>
  </svg>
);

export default function Podcast() {
  const { site } = useOutletContext<{ site: SiteSettings | null }>();
  const { data, loading, error } = useAsync(() => api.getEpisodes());
  const [sp, setSp] = useSearchParams();
  const tab = sp.get("t") === "audio" ? "audio" : "video";
  const [playing, setPlaying] = useState<string | null>(null);
  const all = data ?? [];
  const video = all.filter((e) => e.type === "video"); const audio = all.filter((e) => e.type === "audio");
  const list = tab === "video" ? video : audio;
  const lead = tab === "video" ? video[0] : null;

  return (
    <>
      <Seo title="Podcast" description="Video conversations and audio chapter reviews on third-party risk management." />
      <section className="v-wrap v-page">
        <div className="v-hero2">
          <div>
            <p className="v-eye">The podcast</p>
            <Split as="h1" className="v-h1" text="The TPRM Podcast" />
            <p className="v-lead">One idea from the books per episode, pushed into the messy part: live case studies, supplier incidents and what good looks like when the deadline is Friday.</p>
            <div className="v-row" style={{ marginTop: "2rem" }}>
              {site?.youtube_channel_url && <a className="v-btn v-btn--signal" href={site.youtube_channel_url} target="_blank" rel="noopener noreferrer">Subscribe on YouTube <Arrow /></a>}
              <Link className="v-btn v-btn--ghost-d" to="/books">Read the books</Link>
            </div>
          </div>
          <Mic />
        </div>

        <div className="v-tabs" role="tablist" aria-label="Podcast format">
          {([["video", "Video podcast", video.length], ["audio", "Audio podcast", audio.length]] as const).map(([k, label, n]) => (
            <button key={k} role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls="pod-panel" className={tab === k ? "on" : ""} onClick={() => { setSp(k === "video" ? {} : { t: k }); setPlaying(null); }}>{label} <i>{n}</i></button>
          ))}
        </div>

        <div id="pod-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {loading && <Loading />}{error && <ErrorBox message={error} />}

          {tab === "video" && lead && (
            <div className="v-lead-ep v-rv">
              <Player ep={lead} />
              <div><p className="v-eye">Latest video</p><h2><Link to={`/podcast/${lead.id}`}>{lead.title}</Link></h2><p className="v-mute">{lead.description}</p>
                <p className="v-meta" style={{ margin: "1.2rem 0" }}>{fmtDate(lead.published_at)}{lead.chapter && ` · ${lead.chapter}`}{lead.duration && ` · ${lead.duration}`}</p>
                <Link to={`/podcast/${lead.id}`} className="v-btn v-btn--ghost">Episode details <Arrow /></Link></div>
            </div>
          )}

          {tab === "video" && (
            <div className="v-posts v-posts--4">
              {video.slice(1).map((e) => (
                <article key={e.id} className="v-ep v-rv">
                  <Link to={`/podcast/${e.id}`} className="v-ep__m" aria-hidden="true" tabIndex={-1}><Thumb ep={e} /></Link>
                  <span className="v-cat">{e.chapter || "Video"}</span>
                  <h3><Link to={`/podcast/${e.id}`}>{e.title}</Link></h3>
                  <p className="v-meta">{fmtDate(e.published_at)}</p>
                </article>
              ))}
            </div>
          )}

          {tab === "audio" && (
            <ol className="v-aud">
              {audio.map((e, i) => (
                <li key={e.id} className="v-rv">
                  <button className="v-aud__b" onClick={() => setPlaying(playing === e.id ? null : e.id)} aria-label={`${playing === e.id ? "Close player for" : "Play"} ${e.title}`} aria-expanded={playing === e.id}><PlayIcon /></button>
                  <div>
                    <p className="v-meta">EP {String(audio.length - i).padStart(2, "0")}{e.chapter && ` · ${e.chapter}`}</p>
                    <h3><Link to={`/podcast/${e.id}`}>{e.title}</Link></h3>
                    <p className="v-mute">{e.description}</p>
                    {playing === e.id && <Player ep={e} autoplay />}
                  </div>
                  <p className="v-aud__m">{fmtDate(e.published_at)}<br />{e.duration}</p>
                </li>
              ))}
            </ol>
          )}

          {!loading && !error && !list.length && <div className="v-state">{tab === "video" ? "Video episodes" : "Audio episodes"} are coming soon.</div>}
        </div>
      </section>
    </>
  );
}

export function Episode() {
  const { id = "" } = useParams();
  const { data: all, loading, error } = useAsync(() => api.getEpisodes());
  const { data: books } = useAsync(() => api.getBooks());
  if (loading) return <Loading />;
  const ep = all?.find((e) => e.id === id);
  if (error || !ep) return <div className="v-wrap v-page"><ErrorBox message={error ?? "Episode not found"} /></div>;
  const book = books?.find((b) => b.id === ep.book_id);
  const more = (all ?? []).filter((e) => e.type === ep.type && e.id !== ep.id).slice(0, 3);
  return (
    <section className="v-wrap v-page">
      <Seo title={ep.title} description={ep.description} />
      <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/podcast">Podcast</Link><span aria-hidden="true">/</span><Link to={ep.type === "audio" ? "/podcast?t=audio" : "/podcast"}>{ep.type === "audio" ? "Audio" : "Video"}</Link></nav>
      <div className="v-narrow" style={{ marginTop: "2rem" }}>
        <Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.2rem,5vw,4rem)" }} text={ep.title} />
        <p className="v-meta" style={{ margin: "1.2rem 0 2rem" }}>{fmtDate(ep.published_at)}{ep.chapter && ` · ${ep.chapter}`}{ep.duration && ` · ${ep.duration}`}</p>
        <Player ep={ep} />
        <p className="v-lead" style={{ marginTop: "2rem" }}>{ep.description}</p>
        {book && <p className="v-mute" style={{ marginTop: "1.5rem" }}>Related book: <Link className="v-link" to={`/books/${book.slug}`}>{book.title}</Link>{ep.chapter && ` (${ep.chapter})`}</p>}
      </div>
      {more.length > 0 && <div style={{ marginTop: "4rem" }}><div className="v-sechead"><h2>More {ep.type} episodes</h2></div>
        <div className="v-posts v-posts--4">{more.map((m) => (
          <article key={m.id} className="v-ep"><Link to={`/podcast/${m.id}`} className="v-ep__m" aria-hidden="true" tabIndex={-1}><Thumb ep={m} /></Link><h3><Link to={`/podcast/${m.id}`}>{m.title}</Link></h3><p className="v-meta">{fmtDate(m.published_at)}</p></article>))}</div></div>}
    </section>
  );
}
