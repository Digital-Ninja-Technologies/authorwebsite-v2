import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, type Format, type ShippingAddress } from "../api";
import { ErrorBox, Field } from "../components/ui";
import { Arrow, Cover, Loading } from "../site/ui";
import { Seo } from "../components/Seo";
import { isEmail, money, useAsync } from "../lib";
import { track } from "../analytics";
import { Split } from "../site/Split";

export default function Checkout() {
  const { slug = "" } = useParams();
  const [sp] = useSearchParams();
  const { data: book, loading, error } = useAsync(() => api.getBook(slug), [slug]);
  const [format, setFormat] = useState<Format>(sp.get("format") === "hardcopy" ? "hardcopy" : "ebook");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [addr, setAddr] = useState<ShippingAddress>({ name: "", line1: "", line2: "", city: "", postcode: "", country: "", phone: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [fail, setFail] = useState("");

  useEffect(() => { if (format === "ebook") setQty(1); }, [format]);
  if (loading) return <Loading />;
  if (error || !book) return <div className="v-wrap v-page"><ErrorBox message={error ?? "Book not found"} /></div>;

  const hard = format === "hardcopy";
  const unit = hard ? book.hardcopy_price : book.ebook_price;
  const setA = (k: keyof ShippingAddress) => (e: { target: { value: string } }) => setAddr({ ...addr, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault(); setFail("");
    const er: Record<string, string> = {};
    if (!name.trim()) er.name = "Enter your name.";
    if (!isEmail(email)) er.email = "Enter a valid email address.";
    if (hard) (["name", "line1", "city", "postcode", "country"] as const).forEach((k) => { if (!addr[k]?.trim()) er["a_" + k] = "Required."; });
    setErrs(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const { checkout_url } = await api.createCheckout({
        items: [{ book_id: book!.id, format, qty }], buyer_name: name, buyer_email: email,
        shipping_address: hard ? addr : undefined,
      });
      track("begin_checkout", { book: book!.slug, format, value: unit * qty });
      window.location.href = checkout_url; // hand-off to Stripe Checkout (card data never touches this app)
    } catch (x) { setFail((x as Error).message || "Something went wrong. Please try again."); setBusy(false); }
  }

  return (
    <section className="v-wrap v-page">
      <Seo title="Checkout" />
      <nav className="v-crumbs" aria-label="Breadcrumb"><Link to="/books">Books</Link><span aria-hidden="true">/</span><Link to={`/books/${book.slug}`}>{book.title}</Link><span aria-hidden="true">/</span><span>Checkout</span></nav>
      <Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.4rem,6vw,4.6rem)", marginBottom: "2.5rem" }} text="Checkout" />
      <div className="v-co">
        <form onSubmit={submit} noValidate className="v-card">
          {fail && <ErrorBox message={fail} />}
          <h3 style={{ marginTop: 0 }}>Your details</h3>
          <div className="form-grid">
            <Field label="Full name" error={errs.name}>{(p) => <input {...p} placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}</Field>
            <Field label="Email" error={errs.email} hint="Your receipt and e-copy link are sent here.">{(p) => <input {...p} placeholder="you@example.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />}</Field>
          </div>
          {hard && (
            <>
              <h3>Shipping address</h3>
              <Field label="Recipient name" error={errs.a_name}>{(p) => <input {...p} placeholder="Recipient's full name" value={addr.name} onChange={setA("name")} autoComplete="shipping name" />}</Field>
              <Field label="Address line 1" error={errs.a_line1}>{(p) => <input {...p} placeholder="Street address" value={addr.line1} onChange={setA("line1")} autoComplete="shipping address-line1" />}</Field>
              <Field label="Address line 2 (optional)">{(p) => <input {...p} placeholder="Apartment, suite or unit" value={addr.line2} onChange={setA("line2")} autoComplete="shipping address-line2" />}</Field>
              <div className="form-grid">
                <Field label="City" error={errs.a_city}>{(p) => <input {...p} placeholder="City" value={addr.city} onChange={setA("city")} autoComplete="shipping address-level2" />}</Field>
                <Field label="Postcode" error={errs.a_postcode}>{(p) => <input {...p} placeholder="Postcode" value={addr.postcode} onChange={setA("postcode")} autoComplete="shipping postal-code" />}</Field>
                <Field label="Country" error={errs.a_country}>{(p) => <input {...p} placeholder="Country" value={addr.country} onChange={setA("country")} autoComplete="shipping country-name" />}</Field>
                <Field label="Phone (optional)">{(p) => <input {...p} placeholder="+234 800 000 0000" type="tel" value={addr.phone} onChange={setA("phone")} autoComplete="shipping tel" />}</Field>
              </div>
            </>
          )}
          <button className="v-btn v-btn--signal v-btn--lg v-btn--block" disabled={busy} style={{ marginTop: "1rem" }}>{busy ? "Redirecting to secure payment…" : <>Continue to payment <Arrow /></>}</button>
          <p className="v-mute" style={{ fontSize: ".85rem", marginTop: "1rem", textAlign: "center" }}>Payment is taken on Stripe’s secure page. Card details never pass through this site.</p>
        </form>

        <aside className="v-card v-sum" aria-label="Order summary">
          <h3 style={{ marginBottom: "1.4rem" }}>Order summary</h3>
          <div className="v-sum__it">
            <Cover book={book} alt={false} />
            <div><strong style={{ fontWeight: 500, fontSize: "1.1rem", letterSpacing: "-.02em" }}>{book.title}</strong>
              <div className="v-mute">{hard ? "Hard copy" : "E-copy"}</div></div>
          </div>
          {book.hardcopy_available && (
            <div className="field" style={{ marginTop: "1.4rem" }}>
              <label htmlFor="fmt">Format</label>
              <select id="fmt" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                <option value="ebook">E-copy — {money(book.ebook_price, book.currency)}</option>
                <option value="hardcopy">Hard copy — {money(book.hardcopy_price, book.currency)}</option>
              </select>
            </div>
          )}
          {hard && (
            <div className="field"><label htmlFor="qty">Quantity</label>
              <input id="qty" type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(10, +e.target.value || 1)))} /></div>
          )}
          <hr />
          <div className="v-tot"><span className="v-mute">Total</span><strong>{money(unit * qty, book.currency)}</strong></div>
          <p style={{ marginTop: "1.2rem" }}><Link to={`/books/${book.slug}`} className="v-link">Back to book</Link></p>
        </aside>
      </div>
    </section>
  );
}

export function CheckoutSuccess() {
  const [sp] = useSearchParams();
  const id = sp.get("session_id") ?? "";
  const { data: order, loading, error } = useAsync(() => api.getOrderBySession(id), [id]);
  useEffect(() => { if (order) track("purchase", { value: order.total, currency: order.currency, order_id: order.id }); }, [order]);
  if (loading) return <Loading label="Confirming your order…" />;
  return (
    <section className="v-wrap v-narrow v-page">
      <Seo title="Order confirmed" />
      {error || !order ? (
        <><Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.2rem,5vw,3.8rem)" }} text="We’re confirming your payment" /><p className="v-lead">If you were charged, your order will appear shortly and a confirmation email will be sent. Contact us if you hear nothing.</p></>
      ) : (
        <>
          <p className="v-tag"><i />Thank you</p>
          <Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.6rem,6vw,5rem)" }} text="Order confirmed" />
          <p className="v-lead">A receipt has been sent to {order.buyer_email}.</p>
          <div className="v-card" style={{ marginTop: "2.2rem" }}>
            <div className="v-lines">{order.items.map((i, n) => <div key={n}><span>{i.title ?? "Book"} · {i.format === "ebook" ? "E-copy" : "Hard copy"} × {i.qty}</span><span>{money(i.unit_price * i.qty, order.currency)}</span></div>)}</div>
            <div className="v-tot" style={{ marginTop: "1.2rem" }}><span className="v-mute">Total</span><strong>{money(order.total, order.currency)}</strong></div>
          </div>
          {order.items.some((i) => i.format === "hardcopy") && <p className="v-mute" style={{ marginTop: "1.2rem" }}>Your hard copy will be posted to the address you provided.</p>}
          <div className="v-row" style={{ marginTop: "2rem" }}>
            {order.download_url && <a className="v-btn v-btn--signal v-btn--lg" href={order.download_url} download>Download your e-copy</a>}
            <Link to="/books" className="v-btn v-btn--ghost v-btn--lg">Back to books</Link>
          </div>
        </>
      )}
    </section>
  );
}

export function CheckoutCancelled() {
  return (
    <section className="v-wrap v-narrow v-page">
      <Seo title="Payment cancelled" />
      <Split as="h1" className="v-h1" style={{ fontSize: "clamp(2.4rem,6vw,4.6rem)" }} text="Payment not completed" />
      <p className="v-lead">You have not been charged. You can go back and try again whenever you are ready.</p>
      <div className="v-row" style={{ marginTop: "2rem" }}><Link to="/books" className="v-btn v-btn--ink v-btn--lg">Back to books</Link><Link to="/consulting" className="v-btn v-btn--ghost v-btn--lg">Consulting</Link></div>
    </section>
  );
}
