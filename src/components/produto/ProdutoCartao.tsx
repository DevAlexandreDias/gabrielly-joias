"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Eye, Heart, X } from "lucide-react";
import { useLoja } from "@/components/estado/LojaProvider";
import { useConcierge } from "@/components/concierge/ConciergeProvider";
import { Foto, IconeWhatsapp } from "@/components/ui/base";
import { nomeCategoria, nomeFaixa, tons, type Produto, type Tom } from "@/data/catalogo";
import { linkProduto } from "@/lib/whatsapp";

export function BotaoFavorito({ produto, className = "", claro = false }: { produto: Produto; className?: string; claro?: boolean }) {
  const { ehFavorito, alternarFavorito } = useLoja();
  const fav = ehFavorito(produto.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        alternarFavorito(produto.id);
      }}
      aria-pressed={fav}
      aria-label={fav ? `Remover ${produto.nome} dos favoritos` : `Adicionar ${produto.nome} aos favoritos`}
      className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur transition ${claro ? "bg-marfim/85 text-onix hover:bg-marfim" : "border border-onix/20 hover:border-onix"} ${className}`}
    >
      <Heart className={`h-[1.1rem] w-[1.1rem] transition ${fav ? "fill-bronze text-bronze" : ""}`} aria-hidden="true" />
    </button>
  );
}

export function SeletorTom({ produto, valor, aoMudar }: { produto: Produto; valor: Tom; aoMudar: (t: Tom) => void }) {
  return (
    <div role="radiogroup" aria-label="Acabamento ilustrativo" className="flex flex-wrap gap-2">
      {produto.acabamentos.map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={valor === t}
          onClick={() => aoMudar(t)}
          className="chip"
        >
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full ring-1 ring-onix/20" style={{ background: tons[t].cor }} />
          {tons[t].nome}
        </button>
      ))}
    </div>
  );
}

/** Cartão editorial: a fotografia é a protagonista; a segunda foto surge no hover. */
export function ProdutoCartao({ produto: p, grande = false, sizes, aoVisualizar }: { produto: Produto; grande?: boolean; sizes: string; aoVisualizar?: (p: Produto) => void }) {
  return (
    <article className="group relative @container">
      <Link href={`/produto/${p.id}/`} className="block" tabIndex={-1} aria-hidden="true">
        <div className={`relative overflow-hidden ${grande ? "aspect-[4/5] lg:aspect-[4/4.6]" : "aspect-[4/5]"}`}>
          <Foto id={p.fotos[0]} sizes={sizes} className="absolute inset-0 h-full w-full" imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-joia)] group-hover:scale-[1.05]" />
          {p.fotos[1] && (
            <Foto id={p.fotos[1]} sizes={sizes} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
          )}
          <span className="selo-demo !bottom-2.5 !top-auto">Demonstrativo</span>
        </div>
      </Link>
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
        <BotaoFavorito produto={p} claro />
        {aoVisualizar && (
          <button
            type="button"
            onClick={() => aoVisualizar(p)}
            aria-label={`Visualização rápida de ${p.nome}`}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-marfim/85 text-onix opacity-100 backdrop-blur transition hover:bg-marfim lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
          >
            <Eye className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-1.5 @min-[17rem]:flex-row @min-[17rem]:items-start @min-[17rem]:justify-between @min-[17rem]:gap-4">
        <div className="min-w-0">
          <p className="text-[0.625rem] font-semibold uppercase tracking-[0.22em] text-bronze">{nomeCategoria(p.categoria)}</p>
          <h3 className={`mt-1 font-display leading-tight ${grande ? "text-[1.6rem] @min-[22rem]:text-3xl" : "text-[1.3rem] @min-[17rem]:text-[1.45rem]"}`}>
            <Link href={`/produto/${p.id}/`} className="link-fio">
              {p.nome}
            </Link>
          </h3>
        </div>
        <p className="shrink-0 text-xs text-tinta-suave @min-[17rem]:pt-5 @min-[17rem]:text-right">
          {nomeFaixa(p.faixa)}
          <span className="block text-[0.625rem] uppercase tracking-[0.14em]">ilustrativo</span>
        </p>
      </div>
    </article>
  );
}

/** Visualização rápida em diálogo acessível. */
export function VisualizacaoRapida({ produto: p, aoFechar }: { produto: Produto | null; aoFechar: () => void }) {
  const { adicionar } = useLoja();
  const { abrir } = useConcierge();
  const [tom, setTom] = useState<Tom>("dourado");
  const [foto, setFoto] = useState(0);
  const painel = useRef<HTMLDivElement>(null);
  const retorno = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!p) return;
    setTom(p.acabamentos[0]);
    setFoto(0);
    retorno.current = document.activeElement as HTMLElement;
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    setTimeout(() => painel.current?.querySelector<HTMLElement>("[data-fechar]")?.focus(), 30);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
      if (e.key !== "Tab" || !painel.current) return;
      const f = Array.from(painel.current.querySelectorAll<HTMLElement>("button, a[href]"));
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1]?.focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0]?.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      html.style.overflow = antes;
      document.removeEventListener("keydown", tecla);
      retorno.current?.focus?.();
    };
  }, [p, aoFechar]);

  if (!p) return null;
  return (
    <div className="fixed inset-0 z-[88] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" tabIndex={-1} aria-label="Fechar visualização rápida" onClick={aoFechar} className="absolute inset-0 bg-onix/55 backdrop-blur-[2px]" />
      <div ref={painel} role="dialog" aria-modal="true" aria-labelledby="titulo-rapida" className="relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto bg-marfim motion-safe:animate-[zoom-entra_0.45s_var(--ease-joia)] sm:grid-cols-2">
        <div className="relative">
          <Foto id={p.fotos[foto]} sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[4/4.2] w-full sm:h-full" />
          <span className="selo-demo">Demonstrativo</span>
          {p.fotos.length > 1 && (
            <div className="absolute bottom-3 left-3 flex gap-2">
              {p.fotos.map((f, i) => (
                <button key={f} type="button" onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1} de ${p.fotos.length}`} aria-pressed={foto === i} className={`h-2.5 w-8 rounded-full transition ${foto === i ? "bg-marfim" : "bg-marfim/45"}`} />
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-5 p-6 sm:p-9">
          <button data-fechar type="button" onClick={aoFechar} aria-label="Fechar" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-marfim/80 hover:bg-linho">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="rotulo">{nomeCategoria(p.categoria)} · {p.codigo}</p>
          <h2 id="titulo-rapida" className="font-display text-4xl leading-none">
            {p.nome}
          </h2>
          <p className="texto-suave leading-relaxed">{p.descricao}</p>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em]">Acabamento ilustrativo</p>
            <SeletorTom produto={p} valor={tom} aoMudar={setTom} />
          </div>
          <p className="text-sm text-tinta-suave">Faixa ilustrativa: {nomeFaixa(p.faixa)} · não é preço oficial.</p>
          <div className="mt-auto flex flex-col gap-2.5">
            <a href={linkProduto(p, tom)} target="_blank" rel="noopener noreferrer" className="btn btn-escuro">
              <IconeWhatsapp /> <span>Consultar disponibilidade</span>
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => { adicionar(p.id, tom); aoFechar(); }} className="btn btn-contorno">
                Adicionar à seleção
              </button>
              <Link href={`/produto/${p.id}/`} onClick={aoFechar} className="btn btn-contorno">
                Ver detalhes
              </Link>
            </div>
            <button type="button" onClick={() => { aoFechar(); abrir(p.id); }} className="link-fio mx-auto mt-1 text-xs font-semibold uppercase tracking-[0.16em]">
              Pedir ajuda à Concierge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
