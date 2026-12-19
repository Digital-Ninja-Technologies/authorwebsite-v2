import { useEffect } from "react";

// Sets title, description and Open Graph tags per page. Structured data optional (blog posts).
export function Seo({ title, description, image, type = "website", jsonLd }: {
  title: string; description?: string; image?: string; type?: string; jsonLd?: object;
}) {
  useEffect(() => {
    document.title = title;
    const set = (attr: "name" | "property", key: string, value?: string) => {
      if (!value) return;
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.setAttribute("content", value);
    };
    set("name", "description", description);
    set("property", "og:title", title);
    set("property", "og:description", description);
    set("property", "og:type", type);
    set("property", "og:image", image);
    set("property", "og:url", location.href);
    set("name", "twitter:card", image ? "summary_large_image" : "summary");
    let ld = document.getElementById("ld-json");
    if (jsonLd) {
      if (!ld) { ld = document.createElement("script"); ld.id = "ld-json"; ld.setAttribute("type", "application/ld+json"); document.head.appendChild(ld); }
      ld.textContent = JSON.stringify(jsonLd);
    } else ld?.remove();
  }, [title, description, image, type, jsonLd]);
  return null;
}
