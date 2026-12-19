import { Link } from "react-router-dom";
import type { Post } from "../api";
import { fmtDate } from "../lib";

export const readTime = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200));
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const categoryUrl = (c: string) => `/blog?c=${encodeURIComponent(c)}`;

// Generated editorial artwork (flat shapes) used when a post has no cover image.
export function PostArt({ seed }: { seed: string }) {
  const v = hash(seed) % 4;
  const art = [
    <><rect width="400" height="200" fill="#0B1F22" /><circle cx="310" cy="70" r="78" fill="#B4863F" /><path d="M0 200V110a90 90 0 0 1 90 90z" fill="#2C6A66" /><rect x="150" y="120" width="46" height="46" fill="#EFEDE6" transform="rotate(45 173 143)" /><circle cx="60" cy="40" r="14" fill="#D8B47B" /></>,
    <><rect width="400" height="200" fill="#B4863F" /><circle cx="90" cy="110" r="90" fill="#0B1F22" /><rect x="250" y="30" width="60" height="60" fill="#EFEDE6" transform="rotate(45 280 60)" /><path d="M400 200V120a80 80 0 0 0-80 80z" fill="#1B4247" /></>,
    <><rect width="400" height="200" fill="#2C6A66" /><path d="M0 0h200a200 200 0 0 1-200 200z" fill="#0B1F22" /><circle cx="300" cy="100" r="62" fill="#D8B47B" /><rect x="320" y="20" width="26" height="26" fill="#EFEDE6" transform="rotate(45 333 33)" /></>,
    <><rect width="400" height="200" fill="#E3E0D4" /><circle cx="120" cy="100" r="70" fill="#1B4247" /><rect x="220" y="40" width="120" height="120" fill="#B4863F" transform="rotate(45 280 100)" /><circle cx="340" cy="160" r="18" fill="#0B1F22" /></>,
  ][v];
  return <svg className="post-art" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{art}</svg>;
}

export const PostMedia = ({ post }: { post: Post }) =>
  post.cover_url ? <img className="post-art" src={post.cover_url} alt="" loading="lazy" /> : <PostArt seed={post.category + post.slug} />;

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="pcard reveal">
      <Link to={`/blog/${post.slug}`} className="pcard__media" aria-hidden="true" tabIndex={-1}><PostMedia post={post} /></Link>
      <Link to={categoryUrl(post.category)} className="pcard__cat">{post.category}</Link>
      <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
      <p className="pcard__meta">{fmtDate(post.published_at)} · {readTime(post.body)} min read</p>
    </article>
  );
}
