"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Box, ChevronLeft, ChevronRight, Maximize2, MessageCircleQuestion, X, ZoomIn, ZoomOut } from "lucide-react";
import { useLoja } from "@/components/estado/LojaProvider";
import { useConcierge } from "@/components/concierge/ConciergeProvider";
import { JewelryViewer3D } from "@/components/three/JewelryViewer3D";
import { Foto, IconeWhatsapp } from "@/components/ui/base";
import { BotaoFavorito, ProdutoCartao, SeletorTom } from "./ProdutoCartao";
import { estilos, nomeCategoria, nomeFaixa, nomeOcasiao, semelhantes, tons, type Produto, type Tom } from "@/data/catalogo";
import { fotos } from "@/data/fotos";
import { linkProduto } from "@/lib/whatsapp";

/* ---------------- Ampliação em tela cheia ---------------- */
function Ampliacao({ produto, inicial, aoFechar }: { produto: Produto; inicial: number; aoFechar: () => void }) {
  const [i, setI] = useState(inicial);
  const [zoom, setZoom] = useState(false);
  const [origem, setOrigem] = useState("50% 50%");
  const painel = useRef<HTMLDivElement>(null);
  const total = produto.fotos.length;
  const ir = useCallback((d: number) => {
    setZoom(false);
    setI((v) => (v + d + total) % total);
  }, [total]);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    painel.current?.querySelector<HTMLElement>("[data-fechar]")?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
      if (e.key === "ArrowRight") ir(1);
      if (e.key === "ArrowLeft") ir(-1);
      if (e.key === "Tab" && painel.current) {
        const f = Array.from(painel.current.querySelectorAll<HTMLElement>("button"));
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      html.style.overflow = antes;
      document.removeEventListener("keydown", tecla);
      anterior?.focus?.();
    };
  }, [aoFechar, ir]);

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigem(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div ref={painel} role="dialog" aria-modal="true" aria-label={`Fotos ampliadas de ${produto.nome}`} className="fixed inset-0 z-[95] flex flex-col bg-onix text-marfim">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm" aria-live="polite">
          {produto.nome} · foto {i + 1} de {total}
        </p>
        <div className="flex gap-1">
          <button type="button" onClick={() => setZoom((z) => !z)} aria-pressed={zoom} aria-label={zoom ? "Diminuir zoom" : "Aumentar zoom"} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-marfim/10">
            {zoom ? <ZoomOut className="h-5 w-5" aria-hidden="true" /> : <ZoomIn className="h-5 w-5" aria-hidden="true" />}
          </button>
          <button data-fechar type="button" onClick={aoFechar} aria-label="Fechar fotos ampliadas" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-marfim/10">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        className={`relative flex-1 overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        onPointerMove={zoom ? mover : undefined}
        onClick={(e) => {
          mover(e as unknown as PointerEvent<HTMLDivElement>);
          setZoom((z) => !z);
        }}
      >
        <Foto
          id={produto.fotos[i]}
          sizes="100vw"
          className="!absolute inset-0 h-full w-full !bg-transparent"
          imgClassName="!object-contain transition-transform duration-300"
          imgStyle={{ transformOrigin: origem, transform: `scale(${zoom ? 2.2 : 1})` }}
          max={2200}
        />
      </div>
      {total > 1 && (
        <div className="flex items-center justify-center gap-4 py-4">
          <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className="flex h-12 w-12 items-center justify-center rounded-full border border-marfim/25 hover:border-marfim">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => ir(1)} aria-label="Próxima foto" className="flex h-12 w-12 items-center justify-center rounded-full border border-marfim/25 hover:border-marfim">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
      <p className="px-4 pb-4 text-center text-[0.6875rem] text-nevoa">Foto ilustrativa · {fotos[produto.fotos[i]].credito} / Unsplash</p>
    </div>
  );
}

/* ---------------- Galeria com zoom + 3D ---------------- */
function Galeria({ produto: p, tom }: { produto: Produto; tom: Tom }) {
  const tem3d = !!p.modelo3d;
  const [vista, setVista] = useState<number | "3d">(0);
  const [lupa, setLupa] = useState<{ x: number; y: number } | null>(null);
  const [ampliada, setAmpliada] = useState<number | null>(null);
  const fecharAmpliada = useCallback(() => setAmpliada(null), []);

  // link direto para o visualizador (ex.: vindo da Concierge)
  useEffect(() => {
    const abrir3d = () => {
      if (tem3d && window.location.hash === "#visualizador-3d") {
        setVista("3d");
        setTimeout(() => document.getElementById("visualizador-3d")?.scrollIntoView({ block: "center" }), 120);
      }
    };
    abrir3d();
    window.addEventListener("hashchange", abrir3d);
    return () => window.removeEventListener("hashchange", abrir3d);
  }, [tem3d]);

  const idx = vista === "3d" ? 0 : vista;
  return (
    <div className="lg:sticky lg:top-24">
      <div id="visualizador-3d" className="relative scroll-mt-28">
        {vista === "3d" && p.modelo3d ? (
          <div className="relative aspect-[4/5] bg-porcelana">
            <JewelryViewer3D
              tema="claro"
              acabamento={tom}
              pedra={p.modelo3d.pedra}
              fotoAlternativa={p.fotos[0]}
              rotulo={`${p.nome} em 3D (modelo ilustrativo), acabamento ${tons[tom].nome}.`}
              className="h-full w-full"
            />
            <span className="selo-demo">Modelo 3D ilustrativo</span>
          </div>
        ) : (
          <div
            className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden"
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              setLupa({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onPointerLeave={() => setLupa(null)}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              setAmpliada(idx);
            }}
          >
            <Foto
              id={p.fotos[idx]}
              sizes="(min-width: 1024px) 55vw, 100vw"
              prioridade
              className="absolute inset-0 h-full w-full"
              imgClassName="transition-transform duration-500 ease-out"
              imgStyle={lupa ? { transform: "scale(1.9)", transformOrigin: `${lupa.x}% ${lupa.y}%` } : undefined}
              max={2200}
            />
            <span className="selo-demo">Foto ilustrativa</span>
            <button
              type="button"
              onClick={() => setAmpliada(idx)}
              className="absolute bottom-3 right-3 flex h-11 items-center gap-2 rounded-full bg-marfim/90 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-onix backdrop-blur hover:bg-marfim"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" /> Ampliar
            </button>
          </div>
        )}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Escolher imagem">
        {p.fotos.map((f, i) => (
          <button key={f} type="button" onClick={() => setVista(i)} aria-pressed={vista === i} aria-label={`Foto ${i + 1}`} className={`relative h-20 w-16 shrink-0 overflow-hidden ring-offset-2 ring-offset-marfim transition ${vista === i ? "ring-2 ring-onix" : "opacity-70 hover:opacity-100"}`}>
            <Foto id={f} sizes="64px" max={400} className="h-full w-full" />
          </button>
        ))}
        {tem3d && (
          <button
            type="button"
            onClick={() => setVista("3d")}
            aria-pressed={vista === "3d"}
            className={`flex h-20 w-16 shrink-0 flex-col items-center justify-center gap-1 bg-onix text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-champagne ring-offset-2 ring-offset-marfim transition ${vista === "3d" ? "ring-2 ring-onix" : "opacity-80 hover:opacity-100"}`}
          >
            <Box className="h-5 w-5" aria-hidden="true" />
            3D
            <span className="sr-only"> — ver modelo ilustrativo em 3D</span>
          </button>
        )}
      </div>
      {ampliada !== null && <Ampliacao produto={p} inicial={ampliada} aoFechar={fecharAmpliada} />}
    </div>
  );
}

/* ---------------- Página do produto ---------------- */
export function ProductDetail({ produto: p }: { produto: Produto }) {
  const { adicionar } = useLoja();
  const { abrir } = useConcierge();
  const [tom, setTom] = useState<Tom>(p.acabamentos[0]);
  const similares = semelhantes(p, 3);

  return (
    <>
      <div className="container-gj pt-28 md:pt-32">
        <nav aria-label="Você está em" className="mb-8 text-xs text-tinta-suave">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="link-fio">Início</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/colecoes/?categoria=${p.categoria}`} className="link-fio">{nomeCategoria(p.categoria)}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-tinta">{p.nome}</li>
          </ol>
        </nav>
        <div className="grid gap-10 pb-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Galeria produto={p} tom={tom} />
          </div>
          <div className="lg:col-span-5">
            <p className="rotulo mb-5">
              {nomeCategoria(p.categoria)} · {p.codigo}
            </p>
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display text-[clamp(2.4rem,1.8rem+2.4vw,4rem)] font-light leading-[0.98]">{p.nome}</h1>
              <BotaoFavorito produto={p} className="mt-2 shrink-0" />
            </div>
            <p className="mt-4 inline-flex rounded-full border border-bronze/40 px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-bronze">
              Peça demonstrativa
            </p>
            <p className="texto-suave mt-6 text-lead">{p.descricao}</p>

            <div className="mt-8 space-y-6 border-t border-onix/10 pt-7">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em]">
                  Acabamento ilustrativo: <span className="font-normal normal-case tracking-normal text-tinta-suave">{tons[tom].nome}</span>
                </p>
                <SeletorTom produto={p} valor={tom} aoMudar={setTom} />
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em]">Faixa ilustrativa</dt>
                  <dd className="texto-suave mt-1">{nomeFaixa(p.faixa)} · não é preço oficial</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em]">Estilo</dt>
                  <dd className="texto-suave mt-1">{p.estilos.map((e) => estilos.find((x) => x.id === e)!.nome).join(", ")}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em]">Combina com</dt>
                  <dd className="texto-suave mt-1">{p.ocasioes.map(nomeOcasiao).join(", ")}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <a href={linkProduto(p, tom)} target="_blank" rel="noopener noreferrer" className="btn btn-escuro w-full">
                <IconeWhatsapp />
                <span>Consultar disponibilidade</span>
                <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
              </a>
              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => adicionar(p.id, tom)} className="btn btn-contorno">
                  Adicionar à seleção
                </button>
                <button type="button" onClick={() => abrir(p.id)} className="btn btn-contorno">
                  <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                  <span>Perguntar à Concierge</span>
                </button>
              </div>
              <p className="text-xs leading-relaxed text-tinta-suave">
                O WhatsApp abre com uma mensagem pronta com o nome e o código da peça; você decide se envia. Nada é comprado ou cobrado por este site.
              </p>
            </div>

            <details className="group mt-8 border-t border-onix/10 py-5" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.16em]">
                Detalhes da peça
                <span aria-hidden="true" className="text-lg transition group-open:rotate-45">+</span>
              </summary>
              <ul className="texto-suave mt-4 list-disc space-y-1.5 pl-5 text-sm">
                {p.detalhes.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </details>
            <details className="group border-y border-onix/10 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.16em]">
                Confirmar com a loja
                <span aria-hidden="true" className="text-lg transition group-open:rotate-45">+</span>
              </summary>
              <p className="texto-suave mt-4 text-sm leading-relaxed">
                Material, banho, tamanho, preço, disponibilidade, garantia, formas de pagamento, entrega e trocas são informados pela equipe da Gabrielly Joias Premium. Este catálogo é demonstrativo e não substitui essas informações.
              </p>
            </details>
          </div>
        </div>
      </div>

      {similares.length > 0 && (
        <section aria-labelledby="titulo-similares" className="bg-linho py-20 md:py-28">
          <div className="container-gj">
            <h2 id="titulo-similares" className="mb-12 font-display text-subtitulo font-light">
              Você também pode <span className="italico">gostar.</span>
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8">
              {similares.map((s) => (
                <li key={s.id}>
                  <ProdutoCartao produto={s} sizes="(min-width: 768px) 33vw, 50vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
