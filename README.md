# Author Website — Frontend

Public website and admin dashboard frontend for the author's website, built by Digital Ninja Technologies. Scope and requirements: [`docs/AuthorWebsite-Frontend-PRD.pdf`](docs/AuthorWebsite-Frontend-PRD.pdf). Backend contract: [`docs/API-INTEGRATION-GUIDE.md`](docs/API-INTEGRATION-GUIDE.md).

React + TypeScript + Vite. No backend is required to run it: a mock data layer persists to the browser's `localStorage`.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```
- Public site: `/#/`
- Dashboard: `/#/admin/login` (mock mode: any email, password of 4+ characters)

## Switch from mock to live API
1. Copy `.env.example` to `.env`.
2. Set `VITE_API_MODE=live` and `VITE_API_BASE_URL=https://your-api`.
3. Adjust auth (cookie vs token) in one place: `req()` in `src/api/liveApi.ts`.

Every screen imports `api` from `src/api/index.ts`; nothing else touches data. Types live in `src/api/types.ts`.

## Theme
Colours and fonts are tokens in `src/styles/tokens.css`. Two themes ship (`dark-gold`, `blue-white`); the author picks one in Dashboard → Settings, or set the default by editing `theme` in the site settings. Add a theme by adding a `[data-theme="..."]` block.

## Analytics and SEO
- Set `VITE_GA_ID` for GA4. Events: `enquiry_submitted`, `begin_checkout`, `purchase`, `podcast_play`, `consulting_cta_click` (`src/analytics.ts`).
- Each page sets title, description and Open Graph tags (`src/components/Seo.tsx`); blog posts add JSON-LD.
- Routing uses `HashRouter` so it deploys to any static host. Because crawlers do not index hash URLs well, switch to `BrowserRouter` in `src/main.tsx` once the host rewrites all paths to `index.html`, and use `/checkout/success` style URLs in the Stripe success/cancel settings. Sitemap generation depends on how the client's team deploys.

## Structure
```
src/api/        types, mock layer, live layer, switch
src/components/ layout, SEO, shared UI
src/pages/      public pages
src/admin/      dashboard
docs/           PRD and API integration guide
```
