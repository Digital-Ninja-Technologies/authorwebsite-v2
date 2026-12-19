import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
import { Arrow } from "../site/ui";

export default function NotFound() {
  return (
    <section className="v-wrap v-404">
      <Seo title="Page not found" />
      <div><b>404</b><p>That page isn’t on the map. Let’s get you back.</p>
        <Link to="/" className="v-btn v-btn--ink v-btn--lg">Back to home <Arrow /></Link></div>
    </section>
  );
}
