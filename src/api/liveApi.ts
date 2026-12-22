import type { Api, Book, Endorsement, Episode, Post } from "./types";

// Live layer: the only place that talks to the client's API.
// Endpoints and shapes are defined in docs/API-INTEGRATION-GUIDE.md.
const BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(BASE + path, {
    method,
    credentials: "include", // session cookie; switch to a Bearer header here if the API uses tokens
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  if (!res.ok) {
    let msg = res.statusText;
    try { msg = (await res.json()).message ?? msg; } catch { /* not json */ }
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? (undefined as T) : res.json();
}
const get = <T,>(p: string) => req<T>("GET", p);
const send = <T,>(m: string, p: string, b?: unknown) => req<T>(m, p, b);
const save = <T extends { id?: string }, R>(path: string, item: T) =>
  (item.id ? send<R>("PUT", `${path}/${item.id}`, item) : send<R>("POST", path, item));

export const liveApi: Api = {
  getBooks: () => get("/books"),
  getBook: (slug) => get(`/books/${slug}`),
  getEpisodes: () => get("/episodes"),
  getPosts: () => get("/posts"),
  getPost: (slug) => get(`/posts/${slug}`),
  getEndorsements: () => get("/endorsements"),
  getSite: () => get("/site"),
  getReviews: (bookId) => get(`/books/${bookId}/reviews`),
  createReview: ({ book_id, ...r }) => send("POST", `/books/${book_id}/reviews`, r),
  createEnquiry: (i) => send("POST", "/enquiries", i),
  createCheckout: (i) => send("POST", "/checkout", i),
  getOrderBySession: (id) => get(`/orders/by-session/${encodeURIComponent(id)}`),

  login: (email, password) => send("POST", "/auth/login", { email, password }),
  logout: () => send("POST", "/auth/logout"),
  adminBooks: () => get("/books?include=all"),
  saveBook: (b) => save<typeof b, Book>("/books", b),
  deleteBook: (id) => send("DELETE", `/books/${id}`),
  adminOrders: () => get("/orders"),
  adminOrder: (id) => get(`/orders/${id}`),
  adminTransactions: () => get("/transactions"),
  updateOrder: (id, p) => send("PATCH", `/orders/${id}`, p),
  resendDownload: (id) => send("POST", `/orders/${id}/resend-download`),
  adminEnquiries: () => get("/enquiries"),
  updateEnquiry: (id, p) => send("PATCH", `/enquiries/${id}`, p),
  adminEpisodes: () => get("/episodes"),
  saveEpisode: (e) => save<typeof e, Episode>("/episodes", e),
  deleteEpisode: (id) => send("DELETE", `/episodes/${id}`),
  adminCategories: () => get("/categories"),
  addCategory: (name) => send("POST", "/categories", { name }),
  deleteCategory: (name) => send("DELETE", `/categories/${encodeURIComponent(name)}`),
  adminPosts: () => get("/posts?include=all"),
  adminPost: (id) => get(`/posts/${id}?include=all`),
  savePost: (p) => save<typeof p, Post>("/posts", p),
  setPostStatus: (id, status) => send("PATCH", `/posts/${id}/status`, { status }),
  deletePost: (id) => send("DELETE", `/posts/${id}`),
  adminEndorsements: () => get("/endorsements?include=all"),
  saveEndorsement: (e) => save<typeof e, Endorsement>("/endorsements", e),
  deleteEndorsement: (id) => send("DELETE", `/endorsements/${id}`),
  adminReviews: () => get("/reviews"),
  setReviewStatus: (id, status) => send("PATCH", `/reviews/${id}`, { status }),
  deleteReview: (id) => send("DELETE", `/reviews/${id}`),
  saveSettings: (s) => send("PUT", "/settings", s),
  upload: (file) => { const f = new FormData(); f.append("file", file); return send("POST", "/uploads", f); },
};
