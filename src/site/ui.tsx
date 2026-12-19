import { Link } from "react-router-dom";
import type { Book, Endorsement } from "../api";
import { Split } from "./Split";

export const Arrow = () => <svg className="v-arw" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
export const PlayIcon = () => <svg viewBox="0 0 12 14" aria-hidden="true"><path d="M0 0l12 7L0 14z" /></svg>;

/* Network patterns used as cover art: each book's network grows with its number. */
type Net = { n: [number, number][]; e: [number, number][]; hot: [number, number][] };
const NET: Net[] = [
  { n: [[16, 50], [36, 36], [56, 40], [78, 20], [90, 8]], e: [[0, 1], [1, 2], [2, 3], [3, 4]], hot: [[2, 3], [3, 4]] },
  { n: [[60, 32], [30, 18], [22, 42], [48, 54], [84, 18], [88, 46], [46, 8]], e: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 6], [1, 2]], hot: [[0, 4]] },
  { n: [[58, 34], [34, 22], [30, 48], [60, 56], [86, 26], [78, 50], [52, 10], [14, 34], [18, 58], [92, 50], [84, 6], [70, 8]], e: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 7], [2, 8], [5, 9], [4, 10], [6, 11], [1, 6], [2, 3]], hot: [[0, 4], [4, 10]] },
];

export function Cover({ book, index = 0, alt = true }: { book: Pick<Book, "title" | "subtitle" | "series" | "cover_url">; index?: number; alt?: boolean }) {
  if (book.cover_url) return <span className="v-cover v-cover--img"><img src={book.cover_url} alt={alt ? `Cover of ${book.title}` : ""} loading="lazy" /></span>;
  const net = NET[index % 3];
  const hotNodes = new Set(net.hot.flat());
  const label = book.series.split("·").pop()?.trim() || "Book";
  return (
    <span className={`v-cover v-cover--${index % 4}`} role={alt ? "img" : undefined} aria-label={alt ? `Cover of ${book.title}` : undefined} aria-hidden={alt ? undefined : true}>
      <svg viewBox="0 -10 100 72" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {net.e.map(([a, b], i) => <line key={i} className="cv-l" x1={net.n[a][0]} y1={net.n[a][1]} x2={net.n[b][0]} y2={net.n[b][1]} />)}
        {net.hot.map(([a, b], i) => <line key={"h" + i} className="cv-hl" x1={net.n[a][0]} y1={net.n[a][1]} x2={net.n[b][0]} y2={net.n[b][1]} />)}
        {net.n.map(([x, y], i) => <circle key={i} className={hotNodes.has(i) ? "cv-h" : "cv-n"} cx={x} cy={y} r={i === 0 && index % 3 > 0 ? 3.2 : hotNodes.has(i) ? 2.2 : 1.6} />)}
      </svg>
      <span className="v-cover__tx"><span>{label}</span><span>TPRM</span></span>
      <span className="v-cover__bd"><span className="v-cover__t">{book.title}</span>{book.subtitle && <span className="v-cover__s">{book.subtitle}</span>}</span>
    </span>
  );
}

export function Endorsements({ items, bookId }: { items: Endorsement[]; bookId?: string }) {
  const list = bookId ? items.filter((e) => !e.book_id || e.book_id === bookId) : items;
  if (!list.length) return null;
  return (
    <section className="v-sec v-sec--tight" aria-labelledby="endorse-h">
      <div className="v-wrap">
        <div className="v-head2"><div><p className="v-eye">Endorsements</p><Split as="h2" id="endorse-h" className="v-h2" text="What senior\nleaders say." /></div></div>
        <div className="v-quotes">
          {list.map((e) => (
            <blockquote key={e.id} className="v-quote v-rv"><p>{e.quote}</p><cite><b>{e.reviewer_name}</b>{e.reviewer_title}, {e.organisation}</cite></blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export const Loading = ({ label = "Loading…" }: { label?: string }) => <div className="v-state" role="status">{label}</div>;
