"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Pause, Play, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import { Foto } from "@/components/ui/base";
import type { FotoId } from "@/data/fotos";
import type { Acabamento, ControleAnel, Pedra } from "./cenaAnel";

export type ViewerHandle = { progressoScroll: (p: number) => void };

type Props = {
  tema?: "escuro" | "claro";
  acabamento?: Acabamento;
  pedra?: Pedra;
  className?: string;
  controles?: boolean;
  fotoAlternativa: FotoId;
  rotulo: string;
};

/**
 * Visualizador 3D do anel demonstrativo (modelo procedural em Three.js).
 * Carrega só quando chega perto da tela; sem WebGL, mostra uma FOTOGRAFIA
 * identificada como tal (nunca uma imagem fingindo ser 3D).
 */
export const JewelryViewer3D = forwardRef<ViewerHandle, Props>(function JewelryViewer3D(
  { tema = "escuro", acabamento = "dourado", pedra = "cristal", className = "", controles = true, fotoAlternativa, rotulo },
  ref,
) {
  const host = useRef<HTMLDivElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const cena = useRef<ControleAnel | null>(null);
  const [estado, setEstado] = useState<"aguardando" | "carregando" | "pronto" | "indisponivel">("aguardando");
  const [ativo, setAtivo] = useState(false); // vira true uma única vez, quando o visualizador chega perto da tela
  const [girando, setGirando] = useState(true);

  useImperativeHandle(ref, () => ({ progressoScroll: (p) => cena.current?.progressoScroll(p) }), []);

  // carrega quando o visualizador se aproxima da tela
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setAtivo(true);
          setEstado((s) => (s === "aguardando" ? "carregando" : s));
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!ativo || !host.current) return;
    let cancelado = false;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const toque = window.matchMedia("(pointer: coarse)").matches;
    const teste = document.createElement("canvas");
    if (!(teste.getContext("webgl2") || teste.getContext("webgl"))) {
      setEstado("indisponivel");
      return;
    }
    if (reduzido) setGirando(false);
    (async () => {
      await new Promise<void>((ok) =>
        "requestIdleCallback" in window ? window.requestIdleCallback(() => ok(), { timeout: 900 }) : setTimeout(ok, 200),
      );
      if (cancelado || !host.current) return;
      const { criarCenaAnel } = await import("./cenaAnel");
      if (cancelado || !host.current) return;
      try {
        cena.current = await criarCenaAnel({
          host: host.current,
          tema,
          acabamento,
          pedra,
          reduzido,
          toque,
          aoPronto: () => !cancelado && setEstado("pronto"),
        });
        if (cancelado) cena.current.destruir();
      } catch {
        if (!cancelado) setEstado("indisponivel");
      }
    })();
    return () => {
      cancelado = true;
      cena.current?.destruir();
      cena.current = null;
    };
    // a cena é criada uma vez; o acabamento muda pelo controle abaixo, sem recriar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo, tema, pedra]);

  useEffect(() => {
    cena.current?.acabamento(acabamento);
  }, [acabamento, estado]);

  const botao =
    tema === "escuro"
      ? "border-marfim/25 text-marfim hover:border-champagne hover:text-champagne"
      : "border-tinta/20 text-tinta hover:border-tinta";

  return (
    <div ref={caixa} className={`relative ${className}`} data-viewer data-estado={estado === "pronto" ? "pronto" : "carregando"}>
      <div
        ref={host}
        role="img"
        aria-label={`${rotulo}. Modelo 3D ilustrativo: arraste para girar ou use os botões de controle.`}
        className="absolute inset-0"
      />

      {(estado === "aguardando" || estado === "carregando") && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span className={`h-24 w-24 rounded-full border ${tema === "escuro" ? "border-champagne/40" : "border-bronze/40"} motion-safe:animate-[brilho_1.8s_ease-in-out_infinite]`} />
        </div>
      )}

      {estado === "indisponivel" && (
        <div className="absolute inset-0">
          <Foto id={fotoAlternativa} sizes="(min-width: 1024px) 50vw, 100vw" className="h-full w-full" />
          <p className="absolute inset-x-0 bottom-0 bg-onix/70 p-3 text-center text-xs text-marfim backdrop-blur">
            Visualização 3D indisponível neste dispositivo. Exibindo fotografia demonstrativa.
          </p>
        </div>
      )}

      {controles && estado === "pronto" && (
        <div className="absolute inset-x-0 bottom-4 z-10 flex flex-wrap items-center justify-center gap-2 px-3 entra">
          <span className={`mr-1 hidden text-[0.6875rem] font-semibold uppercase tracking-[0.18em] sm:inline ${tema === "escuro" ? "text-nevoa" : "text-tinta-suave"}`}>
            Arraste para girar
          </span>
          {[
            { r: "Girar para a esquerda", i: <Undo2 className="h-4 w-4" />, f: () => cena.current?.girar(-45) },
            { r: "Girar para a direita", i: <RotateCw className="h-4 w-4" />, f: () => cena.current?.girar(45) },
            { r: "Voltar à posição inicial", i: <RotateCcw className="h-4 w-4" />, f: () => cena.current?.resetar() },
          ].map((b) => (
            <button key={b.r} type="button" onClick={b.f} aria-label={b.r} title={b.r} className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur transition ${botao}`}>
              <span aria-hidden="true">{b.i}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              cena.current?.autoGiro(!girando);
              setGirando(!girando);
            }}
            aria-pressed={girando}
            aria-label={girando ? "Pausar rotação automática" : "Retomar rotação automática"}
            title={girando ? "Pausar rotação" : "Retomar rotação"}
            className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur transition ${botao}`}
          >
            {girando ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      )}
    </div>
  );
});
