import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { demo } from "@/config/loja";
import { fontes, fotos, type FotoId } from "@/data/fotos";

/* ---------------- Fotografia responsiva ---------------- */
export function Foto({
  id,
  sizes,
  className = "",
  imgClassName = "",
  prioridade = false,
  selo = false,
  revelar = false,
  parallax,
  foco,
  max,
  imgStyle,
}: {
  id: FotoId;
  sizes: string;
  className?: string;
  imgClassName?: string;
  prioridade?: boolean;
  selo?: boolean;
  revelar?: boolean;
  parallax?: number;
  foco?: string;
  max?: number;
  imgStyle?: CSSProperties;
}) {
  const f = fotos[id];
  const { src, srcSet } = fontes(f, max);
  return (
    <div className={`foto ${className}`} data-revelar-foto={revelar ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={f.alt}
        width={1200}
        height={Math.round(1200 / f.proporcao)}
        loading={prioridade ? "eager" : "lazy"}
        fetchPriority={prioridade ? "high" : "auto"}
        decoding="async"
        style={{ objectPosition: foco ?? f.foco, ...imgStyle }}
        className={imgClassName}
        data-parallax={parallax}
      />
      {selo && demo.ativo && <span className="selo-demo">Demonstrativo</span>}
    </div>
  );
}

/* ---------------- Botão-link ---------------- */
type Variante = "escuro" | "claro" | "contorno" | "contorno-claro";
export function Botao({
  href,
  children,
  variante = "escuro",
  className = "",
  icone,
  externo,
  onClick,
}: {
  href: string;
  children: ReactNode;
  variante?: Variante;
  className?: string;
  icone?: ReactNode | null;
  externo?: boolean;
  onClick?: () => void;
}) {
  const ext = externo ?? /^https?:\/\//.test(href);
  const seta = icone === null ? null : (icone ?? (ext ? <ArrowUpRight className="seta h-4 w-4" aria-hidden="true" /> : <ArrowRight className="seta h-4 w-4" aria-hidden="true" />));
  const cls = `btn btn-${variante} ${className}`;
  if (ext)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} onClick={onClick}>
        <span>{children}</span>
        {seta}
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
    );
  return (
    <Link href={href} className={cls} onClick={onClick}>
      <span>{children}</span>
      {seta}
    </Link>
  );
}

export function IconeWhatsapp({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.6 2 2.17 6.43 2.17 11.87c0 1.74.46 3.44 1.32 4.94L2.08 22l5.32-1.4a9.86 9.86 0 0 0 4.64 1.18h.01c5.44 0 9.87-4.43 9.87-9.87a9.8 9.8 0 0 0-2.87-7Zm-7.01 15.2h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.16.83.84-3.08-.2-.32a8.17 8.17 0 0 1-1.25-4.34c0-4.52 3.68-8.2 8.21-8.2a8.16 8.16 0 0 1 8.2 8.21c0 4.53-3.68 8.23-8.15 8.23Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

/* ---------------- Marca (conceitual — substituir pelo logo oficial) ---------------- */
export function Monograma({ className = "h-10 w-10" }: { className?: string }) {
  // "G" desenhado em traço fino dentro de um círculo, com ponto de brilho
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeOpacity="0.45" />
      <path
        d="M32.5 16.2A11 11 0 1 0 35 24h-9.5"
        stroke="#C5A477"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M35 24v7.5" stroke="#C5A477" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M37.5 9.5l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="#C5A477" />
    </svg>
  );
}

export function Logo({ className = "", compacto = false, rotulo = "Gabrielly Joias Premium" }: { className?: string; compacto?: boolean; rotulo?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Monograma className="h-10 w-10 shrink-0" />
      {!compacto && (
        <span className="flex flex-col leading-none" aria-hidden="true">
          <span className="font-display text-[1.65rem] italic tracking-[-0.01em]">Gabrielly</span>
          <span className="mt-1 text-[0.5625rem] font-semibold tracking-[0.38em] opacity-75">JOIAS PREMIUM</span>
        </span>
      )}
      <span className="sr-only">{rotulo}</span>
    </span>
  );
}

/* ---------------- Cabeçalho de página interna ---------------- */
export function CabecalhoPagina({ rotulo, titulo, texto, escuro = false, children }: { rotulo: string; titulo: ReactNode; texto?: string; escuro?: boolean; children?: ReactNode }) {
  return (
    <section className={`relative overflow-hidden pb-12 pt-36 md:pb-16 md:pt-44 ${escuro ? "escuro" : ""}`}>
      <div className="container-gj relative grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="rotulo entra mb-7" style={{ "--atraso": "0.05s" } as CSSProperties}>
            {rotulo}
          </p>
          <h1 className="entra font-display text-titulo font-light" style={{ "--atraso": "0.15s" } as CSSProperties}>
            {titulo}
          </h1>
        </div>
        {texto && (
          <p className="entra text-lead texto-suave self-end lg:col-span-4" style={{ "--atraso": "0.35s" } as CSSProperties}>
            {texto}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
