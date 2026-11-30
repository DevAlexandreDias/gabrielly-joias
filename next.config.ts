import type { NextConfig } from "next";

/**
 * Export estático: o site roda em qualquer hospedagem (GitHub Pages, Vercel, Netlify).
 * NEXT_PUBLIC_BASE_PATH = "/vialume" quando publicado em devalexandredias.github.io/vialume.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
