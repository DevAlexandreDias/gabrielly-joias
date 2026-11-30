import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LojaProvider } from "@/components/estado/LojaProvider";
import { ConciergeProvider } from "@/components/concierge/ConciergeProvider";
import { ConciergeChat } from "@/components/concierge/ConciergeChat";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { MotionInit } from "@/components/layout/MotionInit";
import { loja } from "@/config/loja";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://devalexandredias.github.io/gabrielly-joias";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL.endsWith("/") ? SITE_URL : `${SITE_URL}/`),
  title: {
    default: "Gabrielly Joias Premium · The Art of Brilliance",
    template: "%s · Gabrielly Joias Premium",
  },
  description:
    "Joias, folheados, acessórios e relógios no Shopping Pirâmide, em Tambaú, João Pessoa. Protótipo demonstrativo com catálogo interativo, anel em 3D e assistente virtual.",
  keywords: ["joias João Pessoa", "joalheria Tambaú", "Shopping Pirâmide", "anéis", "colares", "brincos", "relógios", "presentes"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: loja.nome,
    title: "Gabrielly Joias Premium · Elegância que permanece.",
    description: "Peças para expressar sua essência e celebrar o que realmente importa.",
  },
  robots: { index: false, follow: false }, // protótipo: não indexar até a aprovação da loja
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#11100F", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "JewelryStore",
  name: loja.nome,
  url: SITE_URL,
  telephone: "+55 83 99934-2086",
  address: {
    "@type": "PostalAddress",
    streetAddress: `${loja.endereco.rua}, ${loja.endereco.complemento}, ${loja.endereco.local}`,
    addressLocality: loja.endereco.cidade,
    addressRegion: loja.endereco.uf,
    addressCountry: "BR",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" id="topo">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#conteudo" className="fixed left-4 top-3 z-[95] -translate-y-24 bg-onix px-5 py-3 text-sm font-semibold text-marfim transition-transform focus:translate-y-0">
          Pular para o conteúdo
        </a>
        <LojaProvider>
          <ConciergeProvider>
            <Navbar />
            <main id="conteudo" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
            <CartDrawer />
            <ConciergeChat />
            <MotionInit />
          </ConciergeProvider>
        </LojaProvider>
      </body>
    </html>
  );
}
