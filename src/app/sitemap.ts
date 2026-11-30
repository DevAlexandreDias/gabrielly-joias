import type { MetadataRoute } from "next";
import { produtos } from "@/data/catalogo";

export const dynamic = "force-static";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://devalexandredias.github.io/gabrielly-joias").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "colecoes/", "presentes/", "essencia/", "contato/", ...produtos.map((p) => `produto/${p.id}/`)].map((p, i) => ({
    url: `${SITE_URL}/${p}`,
    changeFrequency: "monthly",
    priority: i === 0 ? 1 : 0.7,
  }));
}
