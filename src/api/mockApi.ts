import type { Api, Review, Transaction, Book, Endorsement, Episode, Order, Post, PublishStatus, SiteSettings } from "./types";
import { seedBooks, seedEndorsements, seedEnquiries, seedEpisodes, seedOrders, seedPosts, seedReviews, seedSite } from "./mockData";

// Mock layer: persists to localStorage so dashboard edits show on the public site.
// Stable key: site updates must never wipe what the admin has added. SEED_VERSION only
// refreshes the bundled sample records (matched by id); records the admin created are kept.
const KEY = "author-mock-db";
const SEED_VERSION = 11;
const OLD_KEYS = ["author-mock-db-v9", "author-mock-db-v8", "author-mock-db-v7", "author-mock-db-v6", "author-mock-db-v5"];
interface DB {
  books: Book[]; episodes: Episode[]; posts: Post[]; endorsements: Endorsement[];
  orders: Order[]; reviews: Review[]; enquiries: typeof seedEnquiries; site: SiteSettings; categories: string[]; _v?: number;
}
const DEFAULT_CATS = ["TPRM", "Regulation", "Cybersecurity", "GRC", "Resilience"];
const catsFrom = (posts: Post[], extra: string[] = []) => [...new Set([...DEFAULT_CATS, ...extra, ...posts.map((p) => p.category).filter(Boolean) as string[]])];
const fresh = (): DB =>
  structuredClone({ books: seedBooks, episodes: seedEpisodes, posts: seedPosts, endorsements: seedEndorsements, orders: seedOrders, reviews: seedReviews, enquiries: seedEnquiries, site: seedSite, categories: catsFrom(seedPosts), _v: SEED_VERSION });
function mergeSeed<T extends { id: string }>(stored: T[] | undefined, seed: T[]): T[] {
  const ids = new Set(seed.map((x) => x.id));
  return [...structuredClone(seed), ...(stored ?? []).filter((x) => !ids.has(x.id))];
}
function load(): DB {
  try {
    const raw = localStorage.getItem(KEY) ?? OLD_KEYS.map((k) => localStorage.getItem(k)).find(Boolean);
    if (raw) {
      const d = JSON.parse(raw) as DB;
      d.categories ??= catsFrom(d.posts ?? []);
      d.reviews ??= structuredClone(seedReviews);
      if (d._v === SEED_VERSION) return d;
      const f = fresh();
      return {
        ...f,
        books: mergeSeed(d.books, f.books), episodes: mergeSeed(d.episodes, f.episodes), posts: mergeSeed(d.posts, f.posts),
        endorsements: mergeSeed(d.endorsements, f.endorsements), orders: d.orders ?? f.orders, reviews: mergeSeed(d.reviews, f.reviews), enquiries: d.enquiries ?? f.enquiries,
        site: { ...f.site, ...(d.site ?? {}) }, categories: catsFrom([...f.posts, ...(d.posts ?? [])], d.categories),
      };
    }
  } catch { /* ignore */ }
  return fresh();
}
let db = load();
try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* quota */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* quota */ } };
const wait = <T,>(v: T, ms = 150) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms));
const fail = (msg: string, ms = 150) => new Promise<never>((_, rej) => setTimeout(() => rej(new Error(msg)), ms));
const uid = (p: string) => p + Math.random().toString(36).slice(2, 9);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const today = () => new Date().toISOString().slice(0, 10);

function upsert<T extends { id: string }>(list: T[], item: Partial<T>, make: () => T): T {
  const i = item.id ? list.findIndex((x) => x.id === item.id) : -1;
  if (i >= 0) { list[i] = { ...list[i], ...item }; return list[i]; }
  const created = { ...make(), ...item, id: uid("id") } as T;
  list.push(created);
  return created;
}
const AUTH = "author-mock-auth";
const needAuth = () => (sessionStorage.getItem(AUTH) ? null : fail("Not signed in"));

export const mockApi: Api = {
  getBooks: () => wait(db.books.filter((b) => b.status === "published")),
  async getBook(slug) {
    const b = db.books.find((x) => x.slug === slug && x.status === "published");
    return b ? wait(b) : fail("Book not found");
  },
  getEpisodes: () => wait([...db.episodes].sort((a, b) => b.published_at.localeCompare(a.published_at))),
  getPosts: () => wait(db.posts.filter((p) => p.status === "published").sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""))),
  async getPost(slug) {
    const p = db.posts.find((x) => x.slug === slug && x.status === "published");
    return p ? wait(p) : fail("Post not found");
  },
  getEndorsements: () => wait(db.endorsements.filter((e) => e.status === "published")),
  getSite: () => wait(db.site),
  getReviews: (bookId) => wait(db.reviews.filter((r) => r.book_id === bookId && r.status === "approved").sort((a, b) => b.created_at.localeCompare(a.created_at))),
  async createReview(i) {
    const rating = Math.round(Number(i.rating));
    if (!i.reviewer_name?.trim() || !i.comment?.trim() || !(rating >= 1 && rating <= 5)) return fail("Please add your name, a rating and a comment.");
    db.reviews.unshift({ id: uid("r"), book_id: i.book_id, reviewer_name: i.reviewer_name.trim().slice(0, 80), rating, title: i.title?.trim().slice(0, 100) || undefined, comment: i.comment.trim().slice(0, 2000), created_at: today(), status: "pending" });
    persist(); return wait(undefined as void);
  },
  async createEnquiry(input) {
    db.enquiries.unshift({ ...input, id: uid("q"), status: "new", created_at: today() });
    persist();
    return wait(undefined as void, 400);
  },
  async createCheckout(input) {
    const items = input.items.map((i) => {
      const b = db.books.find((x) => x.id === i.book_id)!;
      return { ...i, title: b.title, unit_price: i.format === "ebook" ? b.ebook_price : b.hardcopy_price };
    });
    const order: Order = {
      id: uid("o"), buyer_name: input.buyer_name, buyer_email: input.buyer_email, items,
      total: items.reduce((s, i) => s + i.unit_price * i.qty, 0), currency: db.books[0]?.currency ?? "USD",
      payment_ref: "pi_mock_" + uid(""), status: "paid", shipping_address: input.shipping_address,
      fulfilment_status: items.some((i) => i.format === "hardcopy") ? "to_ship" : "n/a",
      download_url: items.some((i) => i.format === "ebook") ? "#mock-download" : undefined,
      created_at: today(),
    };
    db.orders.unshift(order);
    persist();
    // Mock "Stripe": go straight to the success screen.
    return wait({ checkout_url: `${location.origin}${location.pathname}#/checkout/success?session_id=${order.id}` }, 500);
  },
  async getOrderBySession(id) {
    const o = db.orders.find((x) => x.id === id);
    return o ? wait(o) : fail("Order not found");
  },

  async login(email, password) {
    if (email && password.length >= 4) { sessionStorage.setItem(AUTH, "1"); return wait(undefined as void); }
    return fail("Invalid email or password");
  },
  async logout() { sessionStorage.removeItem(AUTH); },
  async adminBooks() { return needAuth() ?? wait(db.books); },
  async saveBook(book) {
    await needAuth();
    const saved = upsert(db.books, book, () => ({
      id: "", slug: "", title: "", subtitle: "", series: "", cover_url: "", description: "", contents: [],
      ebook_price: 0, hardcopy_price: 0, currency: "USD", hardcopy_available: false, status: "draft" as PublishStatus,
    }));
    if (!saved.slug) saved.slug = slugify(saved.title);
    persist();
    return wait(saved);
  },
  async deleteBook(id) { await needAuth(); db.books = db.books.filter((b) => b.id !== id); persist(); },
  async adminOrders() { return needAuth() ?? wait(db.orders); },
  async adminTransactions() {
    await needAuth();
    const map = { paid: "succeeded", pending: "pending", failed: "failed", cancelled: "failed", refunded: "refunded" } as const;
    const tx: Transaction[] = db.orders.map((o) => ({
      id: "tx_" + o.id, order_id: o.id, payment_ref: o.payment_ref, amount: o.total, currency: o.currency, status: map[o.status], method: "card",
      buyer_name: o.buyer_name, buyer_email: o.buyer_email, created_at: o.created_at,
      description: o.items.map((i) => `${i.title ?? i.book_id} (${i.format === "ebook" ? "e-copy" : "hard copy"}) × ${i.qty}`).join(", "),
    }));
    return wait(tx.sort((a, b) => b.created_at.localeCompare(a.created_at)));
  },
  async adminOrder(id) {
    const o = db.orders.find((x) => x.id === id);
    return o ? wait(o) : fail("Order not found");
  },
  async updateOrder(id, patch) {
    const o = db.orders.find((x) => x.id === id)!; Object.assign(o, patch); persist(); return wait(o);
  },
  async resendDownload() { return wait(undefined as void, 400); },
  async adminEnquiries() { return needAuth() ?? wait(db.enquiries); },
  async updateEnquiry(id, patch) {
    const q = db.enquiries.find((x) => x.id === id)!; Object.assign(q, patch); persist(); return wait(q);
  },
  async adminEpisodes() { return needAuth() ?? wait(db.episodes); },
  async saveEpisode(e) {
    await needAuth();
    const saved = upsert(db.episodes, e, () => ({ id: "", title: "", description: "", youtube_url: "", type: "audio" as const, published_at: today() }));
    persist(); return wait(saved);
  },
  async deleteEpisode(id) { db.episodes = db.episodes.filter((e) => e.id !== id); persist(); },
  async adminCategories() { return needAuth() ?? wait([...new Set([...db.categories, ...db.posts.map((p) => p.category).filter(Boolean) as string[]])].sort((a, b) => a.localeCompare(b))); },
  async addCategory(name) {
    const n = name.trim(); if (!n) return fail("Enter a category name.");
    if (db.categories.some((c) => c.toLowerCase() === n.toLowerCase())) return fail("That category already exists.");
    db.categories.push(n); persist(); return wait([...db.categories].sort((a, b) => a.localeCompare(b)));
  },
  async deleteCategory(name) {
    if (db.posts.some((p) => p.category === name)) return fail("This category is used by posts. Move those posts first.");
    db.categories = db.categories.filter((c) => c !== name); persist(); return wait([...db.categories].sort((a, b) => a.localeCompare(b)));
  },
  async adminPosts() { return needAuth() ?? wait(db.posts); },
  async adminPost(id) {
    const p = db.posts.find((x) => x.id === id);
    return p ? wait(p) : fail("Post not found");
  },
  async savePost(p) {
    await needAuth();
    const saved = upsert(db.posts, { ...p, updated_at: today() }, () => ({
      id: "", slug: "", title: "", summary: "", category: "TPRM", body: "", status: "draft" as PublishStatus, updated_at: today(),
    } as Post));
    if (!saved.slug) saved.slug = slugify(saved.title);
    if (saved.status === "published" && !saved.published_at) saved.published_at = today();
    persist(); return wait(saved);
  },
  async setPostStatus(id, status) {
    const p = db.posts.find((x) => x.id === id)!;
    p.status = status; p.updated_at = today();
    if (status === "published" && !p.published_at) p.published_at = today();
    persist(); return wait(p);
  },
  async deletePost(id) { db.posts = db.posts.filter((p) => p.id !== id); persist(); },
  async adminEndorsements() { return needAuth() ?? wait(db.endorsements); },
  async saveEndorsement(e) {
    const saved = upsert(db.endorsements, e, () => ({ id: "", reviewer_name: "", reviewer_title: "", organisation: "", quote: "", status: "draft" as const }));
    persist(); return wait(saved);
  },
  async deleteEndorsement(id) { db.endorsements = db.endorsements.filter((e) => e.id !== id); persist(); },
  async adminReviews() { return needAuth() ?? wait([...db.reviews].sort((a, b) => b.created_at.localeCompare(a.created_at))); },
  async setReviewStatus(id, status) {
    const r = db.reviews.find((x) => x.id === id); if (!r) return fail("Review not found");
    r.status = status; persist(); return wait(r);
  },
  async deleteReview(id) { db.reviews = db.reviews.filter((r) => r.id !== id); persist(); },
  async saveSettings(s) { db.site = s; persist(); return wait(s); },
  async upload(file) {
    // Mock: inline the file as a data URL.
    const url = await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(file); });
    return { url };
  },
};
