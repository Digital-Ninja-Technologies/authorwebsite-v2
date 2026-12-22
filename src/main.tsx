import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Route, Routes } from "react-router-dom";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/site.css";
import { initAnalytics } from "./analytics";
import { SiteContext } from "./site/Layout";
import Home from "./pages/Home";
import Books from "./pages/Books";
import Book from "./pages/Book";
import Sample from "./pages/Sample";
import Checkout, { CheckoutCancelled, CheckoutSuccess } from "./pages/Checkout";
import Author from "./pages/Author";
import Podcast, { Episode } from "./pages/Podcast";
import Blog, { PostPage } from "./pages/Blog";
import Consulting from "./pages/Consulting";
import NotFound from "./pages/NotFound";
import AdminLayout from "./admin/AdminLayout";
import Login from "./admin/Login";
import AdminBooks, { BookForm } from "./admin/Books";
import Orders, { OrderDetail } from "./admin/Orders";
import Transactions from "./admin/Transactions";
import Enquiries from "./admin/Enquiries";
import AdminPodcast from "./admin/Podcast";
import Posts, { PostEditor } from "./admin/Posts";
import AdminEndorsements from "./admin/Endorsements";
import AdminReviews from "./admin/Reviews";
import Settings from "./admin/Settings";

initAnalytics();

// HashRouter keeps the build deployable on any static host. If the client's host supports
// rewrites, switch to BrowserRouter (see README) for clean URLs.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route element={<SiteContext />}>
          <Route index element={<Home />} />
          <Route path="books" element={<Books />} />
          <Route path="books/:slug" element={<Book />} />
          <Route path="books/:slug/sample" element={<Sample />} />
          <Route path="checkout/success" element={<CheckoutSuccess />} />
          <Route path="checkout/cancelled" element={<CheckoutCancelled />} />
          <Route path="checkout/:slug" element={<Checkout />} />
          <Route path="author" element={<Author />} />
          <Route path="podcast" element={<Podcast />} />
          <Route path="podcast/:id" element={<Episode />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<PostPage />} />
          <Route path="consulting" element={<Consulting />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminBooks />} />
          <Route path="books" element={<AdminBooks />} />
          <Route path="books/:id" element={<BookForm />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="podcast" element={<AdminPodcast />} />
          <Route path="posts" element={<Posts />} />
          <Route path="posts/:id" element={<PostEditor />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="endorsements" element={<AdminEndorsements />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>
);
