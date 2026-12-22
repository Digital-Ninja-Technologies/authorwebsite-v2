export type PublishStatus = "draft" | "published" | "unpublished";
export type Format = "ebook" | "hardcopy";

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  series: string;
  cover_url: string;
  description: string;
  contents: string[];
  ebook_price: number;
  hardcopy_price: number;
  currency: string;
  hardcopy_available: boolean;
  featured?: boolean; // shown in the home-page "Every book, one subject" section (max FEATURED_LIMIT)
  sample_chapter_title?: string;
  sample_chapter_html?: string; // free preview chapter (sanitised HTML); empty = no preview
  status: PublishStatus;
}

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
  phone?: string;
}

export interface OrderItem {
  book_id: string;
  title?: string;
  format: Format;
  qty: number;
  unit_price: number;
}

export type FulfilmentStatus = "to_ship" | "shipped" | "delivered" | "n/a";

export interface Order {
  id: string;
  buyer_name: string;
  buyer_email: string;
  items: OrderItem[];
  total: number;
  currency: string;
  payment_ref: string;
  status: "paid" | "pending" | "failed" | "cancelled" | "refunded";
  shipping_address?: ShippingAddress;
  fulfilment_status: FulfilmentStatus;
  tracking_note?: string;
  download_url?: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  order_id: string;
  payment_ref: string; // Stripe payment intent / charge id
  amount: number;
  currency: string;
  status: "succeeded" | "pending" | "failed" | "refunded";
  method: string; // e.g. "card"
  buyer_name: string;
  buyer_email: string;
  description: string;
  created_at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  organisation: string;
  role: string;
  topic: string;
  message: string;
  status: "new" | "handled";
  created_at: string;
}

export interface EnquiryInput {
  name: string;
  email: string;
  organisation: string;
  role: string;
  topic: string;
  message: string;
}

export interface Episode {
  id: string;
  title: string;
  description: string;
  youtube_url: string; // video episodes only (empty for audio)
  audio_url?: string; // audio episodes only: Spotify episode link (embedded) or a direct .mp3 file
  duration?: string; // e.g. "14 min"
  type: "audio" | "video";
  book_id?: string;
  chapter?: string;
  published_at: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  summary: string;
  category: string;
  author?: string;
  featured?: boolean; // shown in the large banner on the blog home
  views?: number; // optional; powers "Most popular"
  body: string; // sanitised HTML
  cover_url?: string;
  status: PublishStatus;
  seo_title?: string;
  seo_description?: string;
  published_at?: string;
  updated_at: string;
}

export type ReviewStatus = "pending" | "approved";
export interface Review {
  id: string;
  book_id: string;
  reviewer_name: string;
  rating: number; // 1-5
  title?: string;
  comment: string;
  created_at: string;
  status: ReviewStatus; // new reviews arrive "pending" and only show publicly once approved
}
export type ReviewInput = Pick<Review, "book_id" | "reviewer_name" | "rating" | "title" | "comment">;

export interface Endorsement {
  id: string;
  reviewer_name: string;
  reviewer_title: string;
  organisation: string;
  quote: string;
  book_id?: string;
  status: "draft" | "published";
}

export interface SiteSettings {
  author_name: string;
  tagline: string;
  author_photo_url: string;
  author_bio: string;
  author_experience: string[];
  social_links: { label: string; url: string }[];
  consulting_label: string;
  consulting_topics: string[];
  enquiry_email: string;
  youtube_channel_url: string;
  theme: "dark-gold" | "blue-white";
}

export interface CheckoutInput {
  items: { book_id: string; format: Format; qty: number }[];
  buyer_email: string;
  buyer_name: string;
  shipping_address?: ShippingAddress;
}

export interface Api {
  // public
  getBooks(): Promise<Book[]>;
  getBook(slug: string): Promise<Book>;
  getEpisodes(): Promise<Episode[]>;
  getPosts(): Promise<Post[]>;
  getPost(slug: string): Promise<Post>;
  getEndorsements(): Promise<Endorsement[]>;
  getSite(): Promise<SiteSettings>;
  getReviews(bookId: string): Promise<Review[]>; // approved only
  createReview(input: ReviewInput): Promise<void>; // saved as pending
  createEnquiry(input: EnquiryInput): Promise<void>;
  createCheckout(input: CheckoutInput): Promise<{ checkout_url: string }>;
  getOrderBySession(sessionId: string): Promise<Order>;
  // admin
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  adminBooks(): Promise<Book[]>;
  saveBook(book: Partial<Book>): Promise<Book>;
  deleteBook(id: string): Promise<void>;
  adminOrders(): Promise<Order[]>;
  adminOrder(id: string): Promise<Order>;
  adminTransactions(): Promise<Transaction[]>;
  updateOrder(id: string, patch: Partial<Pick<Order, "fulfilment_status" | "tracking_note">>): Promise<Order>;
  resendDownload(id: string): Promise<void>;
  adminEnquiries(): Promise<Enquiry[]>;
  updateEnquiry(id: string, patch: Partial<Pick<Enquiry, "status">>): Promise<Enquiry>;
  adminEpisodes(): Promise<Episode[]>;
  saveEpisode(e: Partial<Episode>): Promise<Episode>;
  deleteEpisode(id: string): Promise<void>;
  adminCategories(): Promise<string[]>;
  addCategory(name: string): Promise<string[]>;
  deleteCategory(name: string): Promise<string[]>;
  adminPosts(): Promise<Post[]>;
  adminPost(id: string): Promise<Post>;
  savePost(p: Partial<Post>): Promise<Post>;
  setPostStatus(id: string, status: PublishStatus): Promise<Post>;
  deletePost(id: string): Promise<void>;
  adminEndorsements(): Promise<Endorsement[]>;
  saveEndorsement(e: Partial<Endorsement>): Promise<Endorsement>;
  deleteEndorsement(id: string): Promise<void>;
  adminReviews(): Promise<Review[]>;
  setReviewStatus(id: string, status: ReviewStatus): Promise<Review>;
  deleteReview(id: string): Promise<void>;
  saveSettings(s: SiteSettings): Promise<SiteSettings>;
  upload(file: File): Promise<{ url: string }>;
}
