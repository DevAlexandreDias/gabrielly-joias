import type { MetadataRoute } from "next";

export const dynamic = "force-static";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://devalexandredias.github.io/gabrielly-joias").replace(/\/$/, "");

// Protótipo: indexação bloqueada até a aprovação da loja. Troque por `allow: "/"` na publicação oficial.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
