# API Integration Guide (draft v1 — for the client's backend team)

The frontend only talks to the API through `src/api/liveApi.ts`. Set `VITE_API_MODE=live` and `VITE_API_BASE_URL=<api origin>` to switch from the mock layer. Shapes below mirror `src/api/types.ts`, which is the source of truth. Per PRD §8.5, changes after sign-off are change requests.

## Conventions
- **Auth (dashboard):** `POST /auth/login {email,password}` sets a session cookie; the frontend sends `credentials: "include"`. If you prefer tokens, change `req()` in `liveApi.ts` (one place). Dashboard routes return `401` when signed out; the UI then redirects to login. **[confirm]**
- **CORS:** allow the site origin with credentials.
- **Errors:** non-2xx with JSON `{ "message": "Human readable text" }`. The message is shown to users.
- **Pagination:** none yet; lists return plain arrays. If needed, agree `?page=&limit=` with `X-Total-Count`.
- **Dates:** ISO 8601 (`YYYY-MM-DD` or full timestamp). **Money:** decimal numbers in major units plus a `currency` code.
- **Public vs admin:** public `GET`s return **published** records only. `?include=all` on `/books`, `/posts`, `/endorsements` returns every status for authenticated admins.

## Public endpoints
| Method | Path | Returns |
|---|---|---|
| GET | `/books` | `Book[]` (published) |
| GET | `/books/:slug` | `Book` |
| GET | `/episodes` | `Episode[]` |
| GET | `/posts` | `Post[]` (published only; never drafts/unpublished) |
| GET | `/posts/:slug` | `Post` |
| GET | `/endorsements` | `Endorsement[]` (published) |
| GET | `/books/:id/reviews` | `Review[]` (**approved** only, newest first) |
| POST | `/books/:id/reviews` | body `{ reviewer_name, rating(1-5), title?, comment }` → `201`. Save as `status:"pending"`; rate-limit / spam-check server side. |
| GET | `/site` | `SiteSettings` (bio, photo, links, consulting label + options, theme) |
| POST | `/enquiries` | body `EnquiryInput` → `201`. Server emails the enquiry destination address. |
| POST | `/checkout` | body `{ items:[{book_id,format,qty}], buyer_name, buyer_email, shipping_address? }` → `{ checkout_url }` (Stripe Checkout URL). Success/cancel URLs: `<site>/#/checkout/success?session_id={CHECKOUT_SESSION_ID}` and `<site>/#/checkout/cancelled`. |
| GET | `/orders/by-session/:sessionId` | `Order` incl. `download_url` for e-copies. Must work with the Stripe session id only; return a short-lived signed link. |

## Dashboard endpoints (authenticated)
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/login`, `/auth/logout` | |
| POST / PUT / DELETE | `/books`, `/books/:id` | `PUT` receives the full object; set `status` to publish/unpublish |
| GET | `/orders`, `/orders/:id` | |
| GET | `/transactions` | `Transaction[]` (payments from Stripe, newest first): `id, order_id, payment_ref, amount, currency, status(succeeded\|pending\|failed\|refunded), method, buyer_name, buyer_email, description, created_at`. Update from Stripe webhooks, including refunds. |
| PATCH | `/orders/:id` | `{ fulfilment_status?: "to_ship"\|"shipped"\|"delivered", tracking_note? }` |
| POST | `/orders/:id/resend-download` | re-sends the e-book link |
| GET / PATCH | `/enquiries`, `/enquiries/:id` | `{ status: "handled" }` |
| POST / PUT / DELETE | `/episodes`, `/episodes/:id` | |
| POST / PUT / DELETE | `/posts`, `/posts/:id` | `GET /posts/:id?include=all` for editing |
| PATCH | `/posts/:id/status` | `{ status: "draft"\|"published"\|"unpublished" }`; set `published_at` on first publish |
| GET / POST / DELETE | `/categories`, `/categories/:name` | Blog categories (admin). `GET` → `string[]`; `POST {name}` → updated `string[]` (409 if it exists); `DELETE` → updated `string[]` (409 if posts still use it). Post `category` must be one of these. |
| POST / PUT / DELETE | `/endorsements`, `/endorsements/:id` | |
| GET | `/reviews` | all reviews, any status (admin) |
| PATCH / DELETE | `/reviews/:id` | `{ status: "approved"\|"pending" }` / remove |
| PUT | `/settings` | full `SiteSettings` |
| POST | `/uploads` | `multipart/form-data` field `file` → `{ url }` (covers, e-book PDFs, post images, photo) |

CSV export is generated in the browser from the list responses, so no extra endpoint is needed.

## Data shapes
```
Book        id, slug, title, subtitle, series, cover_url, description, contents[], ebook_price, hardcopy_price, currency, hardcopy_available, featured? (bool; max 3 true at once, enforced in the admin UI and should be enforced by the API),
            sample_chapter_title?, sample_chapter_html? (free preview chapter, HTML; omit/empty to hide the preview), status
Order       id, buyer_name, buyer_email, items[{book_id,title?,format,qty,unit_price}], total, currency, payment_ref, status(paid|pending|failed|cancelled),
            shipping_address?{name,line1,line2?,city,postcode,country,phone?}, fulfilment_status(to_ship|shipped|delivered|n/a), tracking_note?, download_url?, created_at
Enquiry     id, name, email, organisation, role, topic, message, status(new|handled), created_at
Episode     id, title, description, youtube_url (video episodes only, "" for audio), audio_url? (audio episodes only: Spotify episode link, embedded, or a direct .mp3), duration?, type(audio|video), book_id?, chapter?, published_at
Post        id, slug, title, subtitle?, summary, category, author?, featured?, views? (optional, for "Most popular"), body(HTML), cover_url?, status(draft|published|unpublished), seo_title?, seo_description?, published_at?, updated_at
Review id, book_id, reviewer_name, rating(1-5), title?, comment, created_at, status(pending|approved)
Endorsement id, reviewer_name, reviewer_title, organisation, quote, book_id?, status(draft|published)
```
Post `body` and Book `sample_chapter_html` are HTML limited to: `p h2 h3 h4 ul ol li a strong em blockquote br img figure figcaption`. The frontend sanitises on save and on render; please also sanitise server-side.

## Payments (PRD §8.4)
The frontend never handles card data. `POST /checkout` creates the Stripe Checkout session and returns its URL. **Create the order and trigger e-book delivery from a verified Stripe webhook** (`checkout.session.completed`), idempotently — never from the browser redirect. The success screen only reads the order via `GET /orders/by-session/:id`; it may briefly return 404 until the webhook lands, and the UI shows a "confirming" message in that case.

## Rich-text bodies (blog posts, sample chapters)
The dashboard editor is Word-style and stores **HTML**. Besides the basic tags it can contain `u, s, mark, span, sub, sup, hr, table/thead/tbody/tr/td/th, pre, code`, plus a small set of inline `style` properties (`text-align, color, background-color, font-size, font-family, font-weight, font-style, text-decoration, margin-left`). The front end sanitises on save and again on display. **The server must sanitise too** (allow-list the same tags and style properties; strip scripts, event handlers and `javascript:` URLs) before storing or returning it.
