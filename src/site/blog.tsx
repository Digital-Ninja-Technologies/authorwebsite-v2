import { Link } from "react-router-dom";
import type { Post } from "../api";
import { fmtDate } from "../lib";

export const readTime = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200));
export const categoryUrl = (c: string) => `/blog?c=${encodeURIComponent(c)}`;
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// Generated network artwork for posts without a cover image.
const PAL = [["#0C0D10", "#FFFFFF", "#FF4A1C"], ["#FF4A1C", "#0C0D10", "#FFFFFF"], ["#E8E4D6", "#0C0D10", "#FF4A1C"], ["#1B2A4A", "#FFFFFF", "#7FA2FF"]];
export function PostArt({ seed, className = "v-art" }: { seed: string; className?: string }) {
  let s = hash(seed) || 1; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const [bg, fg, hot] = PAL[hash(seed) % 4];
  const pts = Array.from({ length: 11 }, () => [30 + rnd() * 340, 24 + rnd() * 172] as [number, number]).sort((a, b) => a[0] - b[0]);
  return (
    <svg className={className} viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="220" fill={bg} />
      {pts.map((a, i) => i > 0 && <line key={"l" + i} x1={pts[i - 1][0]} y1={pts[i - 1][1]} x2={a[0]} y2={a[1]} stroke={fg} strokeOpacity=".28" />)}
      {pts.map((a, i) => i > 1 && i % 3 === 0 && <line key={"m" + i} x1={pts[i - 2][0]} y1={pts[i - 2][1]} x2={a[0]} y2={a[1]} stroke={fg} strokeOpacity=".16" />)}
      {pts.map((a, i) => <circle key={i} cx={a[0]} cy={a[1]} r={i % 4 === 0 ? 7 : 3.5} fill={i === 7 ? hot : fg} fillOpacity={i === 7 ? 1 : .85} />)}
      <circle cx={pts[7][0]} cy={pts[7][1]} r="16" fill="none" stroke={hot} strokeOpacity=".5" />
    </svg>
  );
}
export const PostMedia = ({ post }: { post: Post }) =>
  post.cover_url ? <img src={post.cover_url} alt="" loading="lazy" /> : <PostArt seed={post.category + post.slug} className="" />;

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="v-post v-rv">
      <Link to={`/blog/${post.slug}`} className="v-post__m" aria-hidden="true" tabIndex={-1}><PostMedia post={post} /></Link>
      <Link to={categoryUrl(post.category)} className="v-cat">{post.category}</Link>
      <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
      <p className="v-meta">{fmtDate(post.published_at)} · {readTime(post.body)} min read</p>
    </article>
  );
}
