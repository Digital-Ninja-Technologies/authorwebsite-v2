import type { Book, Endorsement, Enquiry, Episode, Order, Post, Review, SiteSettings } from "./types";

export const seedSite: SiteSettings = {
  author_name: "Wale Omolere",
  tagline: "Trainer and consultant in third-party risk management.",
  author_photo_url: import.meta.env.BASE_URL + "author.png",
  author_bio:
    "I work with senior risk, compliance and procurement teams on the risk that comes with handing critical work to someone else: the due diligence that is supposed to catch it, the contracts that are supposed to control it, and the monitoring that is supposed to notice when it changes.\n\nI am a long-time trainer and consultant in risk management. This is placeholder biography text: replace it from Dashboard, Settings.",
  author_experience: [
    "Third-party risk management training and consulting",
    "Risk, compliance and procurement advisory for senior teams",
    "Supplier assurance and due diligence design",
    "Operational resilience and concentration risk",
  ],
  social_links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
    { label: "YouTube", url: "https://www.youtube.com/" },
  ],
  consulting_label: "Consulting",
  consulting_topics: [
    "Third-party risk programme design",
    "Vendor due diligence",
    "Training for my team",
    "Speaking or a podcast appearance",
    "Something else",
  ],
  enquiry_email: "enquiries@example.com",
  youtube_channel_url: "https://www.youtube.com/",
  theme: "dark-gold",
};

const SAMPLE = `<p><em>Sample chapter. This is placeholder text: upload the real opening chapter from Dashboard, Books.</em></p>
<h2>Why this chapter matters</h2>
<p>Most organisations discover the limits of their third-party risk process only when a supplier fails. The purpose of this opening chapter is to make those limits visible early, while there is still time to change the process rather than explain it.</p>
<p>We start with a simple question: if this supplier stopped tomorrow, what would stop with it? The honest answer is rarely in the contract, and almost never in the procurement system.</p>
<h3>Three things to take from this chapter</h3>
<ul><li>Risk follows impact and data, not contract value.</li><li>Evidence is only useful if someone can defend the decision it supports.</li><li>The register is a decision tool, not an inventory.</li></ul>
<blockquote>A policy tells you what should happen. A defensible decision tells you what did.</blockquote>
<p>In the pages that follow, we work through a short scenario in four steps: scoping, tiering, evidence and escalation. By the end you will have a one-page method you can apply to your next supplier review.</p>`;

export const seedBooks: Book[] = [
  {
    id: "b1", featured: true, slug: "foundations-the-third-party-risk-lifecycle", title: "Foundations", subtitle: "The third-party risk lifecycle, end to end", series: "Third-Party Risk · Book 1",
    cover_url: "",
    description: "Foundations builds the operating model in the order the work actually happens: how to define which third parties matter, tier them on impact rather than spend, design due diligence that produces usable evidence, and turn it all into contractual controls that survive a change of account manager.",
    contents: ["Scope, inventory and the outsourcing register", "Criticality tiering and risk appetite setting", "Due diligence design and evidence standards", "Contract clauses, SLAs and audit rights", "Onboarding gates and approvals", "Roles, governance and escalation routes"],
    ebook_price: 15, hardcopy_price: 29, currency: "USD", hardcopy_available: true,
    sample_chapter_title: "Chapter 1: Why third parties are your risk",
    sample_chapter_html: SAMPLE,
    status: "published",
  },
  {
    id: "b2", featured: true, slug: "in-practice-judgement-calls-and-evidence", title: "In Practice", subtitle: "Judgement calls, evidence and escalation", series: "Third-Party Risk · Book 2",
    cover_url: "",
    description: "In Practice is the judgement layer. It walks through the reports practitioners are expected to read, such as SOC 2, ISO 27001 certificates, penetration test summaries and financial filings, and shows what they do and do not prove. Industry scenarios follow each technique through to a defensible decision.",
    contents: ["Reading a SOC 2 Type II without being fooled", "ISO 27001 scope gaps and certificate theatre", "Scenario walkthroughs across regulated sectors", "Monitoring cadence and continuous assurance", "Issue management, remediation and deadlines", "Escalation, risk acceptance and documentation"],
    ebook_price: 15, hardcopy_price: 29, currency: "USD", hardcopy_available: true,
    sample_chapter_title: "Chapter 1: Reading the evidence",
    sample_chapter_html: SAMPLE,
    status: "published",
  },
  {
    id: "b3", featured: true, slug: "at-scale-concentration-resilience-regulation", title: "At Scale", subtitle: "Concentration, resilience and regulation", series: "Third-Party Risk · Book 3",
    cover_url: "",
    description: "At Scale moves from the single supplier to the portfolio: mapping fourth parties and data flows, quantifying concentration in cloud and outsourced operations, planning exit and substitution, and meeting the outsourcing and operational resilience expectations that supervisors now test against evidence rather than intent.",
    contents: ["Fourth-party mapping and data-flow analysis", "Concentration risk and substitutability", "Operational resilience and impact tolerances", "Exit plans, termination and transition", "Regulatory outsourcing expectations", "Board reporting and assurance mapping"],
    ebook_price: 15, hardcopy_price: 29, currency: "USD", hardcopy_available: true,
    sample_chapter_title: "Chapter 1: From supplier to portfolio",
    sample_chapter_html: SAMPLE,
    status: "published",
  },
];

export const seedEpisodes: Episode[] = [
  { id: "e6", title: "Fourth-party exposure: what your vendors' vendors can cost you", description: "Your register stops at Tier 1. Attackers do not. A case study in mapping sub-processors and data flows.", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", duration: "32 min", type: "video", book_id: "b3", chapter: "Case study", published_at: "2026-12-01" },
  { id: "e5", title: "Reading a SOC 2 Type II report without being fooled", description: "What an assurance report does and does not prove, and the questions to ask before you rely on it.", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", duration: "27 min", type: "video", book_id: "b2", chapter: "Assurance", published_at: "2026-11-24" },
  { id: "e4", title: "Concentration risk in a single-cloud estate", description: "How to quantify dependency and plan for substitution before you need it.", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", duration: "35 min", type: "video", book_id: "b3", chapter: "Resilience", published_at: "2026-11-17" },
  { id: "e3", title: "Chapter 3 review: Due diligence that produces evidence", description: "An audio-first review of the due diligence chapter of Foundations.", youtube_url: "", audio_url: "https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk", duration: "14 min", type: "audio", book_id: "b1", chapter: "Chapter 3", published_at: "2026-11-13" },
  { id: "e2", title: "Chapter 2 review: Tiering by impact, not spend", description: "A short audio review of how to decide which suppliers deserve the deepest scrutiny.", youtube_url: "", audio_url: "https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk", duration: "12 min", type: "audio", book_id: "b1", chapter: "Chapter 2", published_at: "2026-11-06" },
  { id: "e1", title: "Chapter 1 review: Why third parties are your risk", description: "A short audio-first review of the opening chapter of Foundations.", youtube_url: "", audio_url: "https://open.spotify.com/episode/4rOoJ6Egrf8K2IrywzwOMk", duration: "11 min", type: "audio", book_id: "b1", chapter: "Chapter 1", published_at: "2026-10-30" },
];

const BODY = `<p>Placeholder article body. Replace it from the dashboard.</p>
<h2>Start with impact</h2>
<p>Most organisations discover the limits of their third-party risk process only when a supplier fails. The better question to ask early is simple: if this supplier stopped tomorrow, what would stop with it? The honest answer is rarely in the contract, and almost never in the procurement system.</p>
<ul><li>What would stop if this supplier failed?</li><li>What data does it touch, and where does it go next?</li><li>Who would notice first, and who decides what happens then?</li></ul>
<h2>Make the decision defensible</h2>
<p>A policy tells you what should happen. A defensible decision tells you what did. Write down the evidence you relied on, the residual risk you accepted and the person who accepted it, so the record still makes sense when the regulator, the auditor or the board asks why.</p>
<blockquote>The register is a decision tool, not an inventory.</blockquote>
<p>Revisit the tiering when the supplier changes, not only when the calendar says so.</p>`;

export const seedPosts: Post[] = [
  { id: "p1", slug: "tiering-by-spend-is-how-risk-gets-missed", title: "Tiering by spend is how risk gets missed", summary: "Why criticality should follow impact and data, not contract value, and how to rescore a legacy vendor estate in a fortnight.", category: "TPRM", author: "Wale Omolere", featured: true, views: 940, body: BODY, status: "published", published_at: "2026-11-24", updated_at: "2026-11-24" },
  { id: "p2", slug: "what-supervisors-now-mean-by-evidence", title: "What supervisors now mean by “evidence”", summary: "Outsourcing and resilience rules have moved from policy documents to artefacts. A practical view of what gets tested.", category: "Regulation", author: "Wale Omolere", views: 1210, body: BODY, status: "published", published_at: "2026-11-17", updated_at: "2026-11-17" },
  { id: "p3", slug: "fourth-parties-the-visibility-problem-nobody-owns", title: "Fourth parties: the visibility problem nobody owns", summary: "Mapping sub-processors and data flows without drowning in questionnaires.", category: "Cybersecurity", author: "Wale Omolere", views: 780, body: BODY, status: "published", published_at: "2026-11-10", updated_at: "2026-11-10" },
  { id: "p4", slug: "risk-acceptance-is-a-decision-not-a-form", title: "Risk acceptance is a decision, not a form", summary: "How to document residual risk so the person accepting it understands what they are signing.", category: "GRC", author: "Wale Omolere", views: 650, body: BODY, status: "published", published_at: "2026-11-03", updated_at: "2026-11-03" },
  { id: "p5", slug: "reading-a-soc-2-report-without-being-fooled", title: "Reading a SOC 2 report without being fooled", summary: "What an assurance report does and does not prove, and the five questions to ask before relying on it.", category: "TPRM", author: "Wale Omolere", views: 1480, body: BODY, status: "published", published_at: "2026-10-27", updated_at: "2026-10-27" },
  { id: "p6", slug: "concentration-risk-in-a-single-cloud-estate", title: "Concentration risk in a single-cloud estate", summary: "How to quantify dependency and plan for substitution before you need it.", category: "Resilience", author: "Wale Omolere", views: 560, body: BODY, status: "published", published_at: "2026-10-20", updated_at: "2026-10-20" },
  { id: "p7", slug: "exit-plans-that-survive-a-real-exit", title: "Exit plans that survive a real exit", summary: "Most exit plans are never tested. Here is a lightweight way to find out whether yours would work.", category: "Resilience", author: "Wale Omolere", views: 410, body: BODY, status: "published", published_at: "2026-10-13", updated_at: "2026-10-13" },
  { id: "p8", slug: "board-reporting-on-third-party-risk", title: "Board reporting on third-party risk", summary: "Three charts and one page: what a board actually needs to see about its suppliers.", category: "GRC", author: "Wale Omolere", views: 520, body: BODY, status: "published", published_at: "2026-10-06", updated_at: "2026-10-06" },
  { id: "p9", slug: "draft-on-contract-controls", title: "Contract controls that actually help", summary: "A draft post on contract clauses.", category: "TPRM", author: "Wale Omolere", body: "<p>Draft body.</p>", status: "draft", updated_at: "2026-11-25" },
];

export const seedEndorsements: Endorsement[] = [
  {
    id: "n1",
    reviewer_name: "Placeholder Reviewer",
    reviewer_title: "Chief Risk Officer",
    organisation: "Example Bank",
    quote: "Clear, practical and immediately useful for our procurement and risk teams.",
    status: "draft", // sample only: hidden publicly until the author publishes real endorsements
  },
];

export const seedReviews: Review[] = [
  { id: "r1", book_id: "b1", reviewer_name: "Chidi N.", rating: 5, title: "Finally, a plain-English guide", comment: "Clear and practical. I shared the chapter on vendor tiering with my whole procurement team.", created_at: "2026-11-20", status: "approved" },
  { id: "r2", book_id: "b1", reviewer_name: "Amara O.", rating: 4, title: "Great starting point", comment: "Well structured, with good examples. I would have liked a few more templates.", created_at: "2026-11-27", status: "approved" },
  { id: "r4", book_id: "b1", reviewer_name: "Dr. Emeka U.", rating: 5, title: "The lifecycle finally makes sense", comment: "I have sat through three vendor risk courses and this laid out the lifecycle better than all of them. The onboarding checklist alone was worth it.", created_at: "2026-12-03", status: "approved" },
  { id: "r5", book_id: "b1", reviewer_name: "Hannah K.", rating: 4, title: "Practical and well paced", comment: "Short chapters, no jargon for the sake of it. Perfect for someone moving into a TPRM role.", created_at: "2026-12-06", status: "approved" },
  { id: "r3", book_id: "b1", reviewer_name: "Tobi A.", rating: 5, comment: "Just finished it. Sharp and to the point.", created_at: "2026-12-10", status: "pending" },
  { id: "r6", book_id: "b2", reviewer_name: "Folake S.", rating: 5, title: "Judgement calls, explained", comment: "The worked examples on evidence quality changed how our team reviews SOC 2 reports. Highly recommended.", created_at: "2026-11-18", status: "approved" },
  { id: "r7", book_id: "b2", reviewer_name: "Michael D.", rating: 4, title: "Useful for assessors", comment: "Strong on what to ask and what a weak answer looks like. A few sections felt repetitive but the substance is excellent.", created_at: "2026-11-25", status: "approved" },
  { id: "r8", book_id: "b2", reviewer_name: "Ifeoma R.", rating: 5, title: "Exactly what our audit team needed", comment: "We now use the evidence checklist in every vendor review. It cut our back-and-forth with suppliers noticeably.", created_at: "2026-12-02", status: "approved" },
  { id: "r9", book_id: "b2", reviewer_name: "Samuel P.", rating: 5, comment: "Realistic and honest about trade-offs. Not a box-ticking book.", created_at: "2026-12-08", status: "approved" },
  { id: "r10", book_id: "b2", reviewer_name: "Zainab L.", rating: 3, title: "Good, but dense in places", comment: "Great content, though I needed a second read of the fourth-party chapter. Worth the effort.", created_at: "2026-12-12", status: "pending" },
  { id: "r11", book_id: "b3", reviewer_name: "Olumide F.", rating: 5, title: "A must for risk leaders", comment: "The concentration risk chapter is the clearest treatment I have read. Gave me the language to brief our board.", created_at: "2026-11-22", status: "approved" },
  { id: "r12", book_id: "b3", reviewer_name: "Catherine W.", rating: 4, title: "Regulation made manageable", comment: "Helpful mapping of regulatory expectations to day-to-day controls. I would love a follow-up on cloud exit plans.", created_at: "2026-11-30", status: "approved" },
  { id: "r13", book_id: "b3", reviewer_name: "Adaeze M.", rating: 5, title: "Scales from a startup to a bank", comment: "The resilience testing material is practical whatever your size. Bought copies for my whole team.", created_at: "2026-12-05", status: "approved" },
  { id: "r14", book_id: "b3", reviewer_name: "James T.", rating: 4, comment: "Thoughtful and well researched, with real-world cases.", created_at: "2026-12-09", status: "approved" },
];

export const seedOrders: Order[] = [
  {
    id: "o1001",
    buyer_name: "Ada Obi",
    buyer_email: "ada@example.com",
    items: [{ book_id: "b1", title: "Foundations", format: "hardcopy", qty: 1, unit_price: 29 }],
    total: 29,
    currency: "USD",
    payment_ref: "pi_mock_001",
    status: "paid",
    shipping_address: { name: "Ada Obi", line1: "1 Example Street", city: "Lagos", postcode: "100001", country: "Nigeria" },
    fulfilment_status: "to_ship",
    created_at: "2026-11-28",
  },
  {
    id: "o1002",
    buyer_name: "Tunde Bello",
    buyer_email: "tunde@example.com",
    items: [{ book_id: "b2", title: "In Practice", format: "ebook", qty: 1, unit_price: 12 }],
    total: 12,
    currency: "USD",
    payment_ref: "pi_mock_002",
    status: "paid",
    fulfilment_status: "n/a",
    download_url: "#mock-download",
    created_at: "2026-11-29",
  },
];

seedOrders.push(
  { id: "o1003", buyer_name: "Ngozi Eze", buyer_email: "ngozi@example.com", items: [{ book_id: "b3", title: "At Scale", format: "ebook", qty: 1, unit_price: 15 }], total: 15, currency: "USD", payment_ref: "pi_mock_003", status: "paid", fulfilment_status: "n/a", download_url: "#mock-download", created_at: "2026-12-01" },
  { id: "o1004", buyer_name: "Femi Adeyemi", buyer_email: "femi@example.com", items: [{ book_id: "b1", title: "Foundations", format: "hardcopy", qty: 2, unit_price: 29 }], total: 58, currency: "USD", payment_ref: "pi_mock_004", status: "paid", shipping_address: { name: "Femi Adeyemi", line1: "12 Sample Road", city: "Abuja", postcode: "900001", country: "Nigeria" }, fulfilment_status: "shipped", tracking_note: "DHL 123456", created_at: "2026-12-02" },
  { id: "o1005", buyer_name: "Sade Bakare", buyer_email: "sade@example.com", items: [{ book_id: "b2", title: "In Practice", format: "ebook", qty: 1, unit_price: 15 }], total: 15, currency: "USD", payment_ref: "pi_mock_005", status: "refunded", fulfilment_status: "n/a", created_at: "2026-12-03" },
  { id: "o1006", buyer_name: "Kunle Ojo", buyer_email: "kunle@example.com", items: [{ book_id: "b2", title: "In Practice", format: "hardcopy", qty: 1, unit_price: 29 }], total: 29, currency: "USD", payment_ref: "pi_mock_006", status: "failed", fulfilment_status: "n/a", created_at: "2026-12-04" },
);

export const seedEnquiries: Enquiry[] = [
  {
    id: "q1",
    name: "Chika Eze",
    email: "chika@example.com",
    organisation: "Example Holdings",
    role: "Head of Procurement",
    topic: "Third-party risk programme design",
    message: "We would like help designing a TPRM programme for 300 suppliers.",
    status: "new",
    created_at: "2026-11-30",
  },
];
