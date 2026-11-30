"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Maximize2, Minimize2, RotateCcw, Send, ShoppingBag, X } from "lucide-react";
import { useConcierge } from "./ConciergeProvider";
import { useLoja } from "@/components/estado/LojaProvider";
import { Foto, IconeWhatsapp, Monograma } from "@/components/ui/base";
import { demo } from "@/config/loja";
import { porId } from "@/data/catalogo";
import type { Acao } from "@/lib/concierge/motor";

/** Miniaturas clicáveis de produtos sugeridos (abrem a página da peça sem perder a conversa). */
export function ChatProductSuggestions({ itens, aoAbrir }: { itens: { id: string; motivo?: string }[]; aoAbrir: () => void }) {
  return (
    <ul className="mt-3 grid w-full gap-2" aria-label="Peças sugeridas">
      {itens.map(({ id, motivo }, i) => {
        const p = porId(id);
        if (!p) return null;
        return (
          <li key={id} className="surge" style={{ animationDelay: `${0.08 * i}s` }}>
            <Link
              href={`/produto/${p.id}/`}
              onClick={aoAbrir}
              className="group flex items-center gap-3 rounded-[10px] border border-onix/10 bg-porcelana p-2 pr-3 transition hover:border-champagne focus-visible:border-champagne"
            >
              <Foto id={p.fotos[0]} sizes="64px" max={400} className="h-16 w-14 shrink-0 rounded-[6px]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg leading-tight">{p.nome}</span>
                {motivo && <span className="line-clamp-2 block text-[0.75rem] leading-snug text-tinta-suave">{motivo}</span>}
                <span className="mt-0.5 block text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-bronze">Demonstrativo · {p.codigo}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-bronze transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function BotaoAcao({ acao, aoNavegar }: { acao: Acao; aoNavegar: () => void }) {
  const { abrirGaveta } = useLoja();
  const base = "inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-[0.75rem] font-semibold transition";
  if (acao.tipo === "abrir-selecao")
    return (
      <button type="button" onClick={() => { aoNavegar(); abrirGaveta(); }} className={`${base} bg-onix text-marfim hover:bg-carvao`}>
        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" /> {acao.rotulo}
      </button>
    );
  if (acao.tipo === "link")
    return (
      <Link href={acao.href} onClick={aoNavegar} className={`${base} bg-onix text-marfim hover:bg-carvao`}>
        {acao.rotulo}
      </Link>
    );
  const whats = acao.tipo === "whatsapp";
  return (
    <a href={acao.href} target="_blank" rel="noopener noreferrer" className={`${base} ${whats ? "bg-champagne text-onix hover:bg-[#d4b68d]" : "border border-onix/25 text-tinta hover:border-onix"}`}>
      {whats ? <IconeWhatsapp className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
      {acao.rotulo}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}

export function ConciergeChat() {
  const { aberto, abrir, fechar, mensagens, processando, enviar, reiniciar } = useConcierge();
  const [entrada, setEntrada] = useState("");
  const [ampliado, setAmpliado] = useState(false);
  const [celular, setCelular] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const lancador = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const f = () => setCelular(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  // foco, Esc e (no celular) trava do fundo
  useEffect(() => {
    if (!aberto) return;
    const t = setTimeout(() => campo.current?.focus({ preventScroll: true }), 80);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fechar();
        lancador.current?.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    const html = document.documentElement;
    const antes = html.style.overflow;
    if (celular) html.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", tecla);
      html.style.overflow = antes;
    };
  }, [aberto, celular, fechar]);

  // no celular, acompanha o teclado virtual (visualViewport) para o campo nunca ficar escondido
  useEffect(() => {
    if (!aberto || !celular || !window.visualViewport || !painel.current) return;
    const vv = window.visualViewport;
    const el = painel.current;
    const ajustar = () => {
      el.style.height = `${vv.height}px`;
    };
    ajustar();
    vv.addEventListener("resize", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      el.style.height = "";
    };
  }, [aberto, celular]);

  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduzido ? "auto" : "smooth" });
  }, [mensagens, processando, aberto]);

  const enviarTexto = (t: string) => {
    setEntrada("");
    void enviar(t).then(() => campo.current?.focus({ preventScroll: true }));
  };
  const aoEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviarTexto(entrada);
  };
  const aoNavegar = () => {
    if (celular) fechar();
  };
  const ultimaDoConcierge = [...mensagens].reverse().find((m) => m.autor === "concierge");

  return (
    <>
      <button
        ref={lancador}
        type="button"
        onClick={() => abrir()}
        aria-expanded={aberto}
        aria-controls={`${uid}-painel`}
        aria-label="Abrir a Gabrielly Concierge, assistente virtual demonstrativa"
        className={`fixed bottom-4 right-4 z-[60] flex h-14 items-center gap-3 rounded-full border border-champagne/40 bg-onix pl-2 pr-2 text-marfim shadow-[0_20px_50px_-18px_rgb(17_16_15/0.8)] transition-all duration-500 ease-[var(--ease-joia)] hover:-translate-y-0.5 hover:border-champagne sm:pr-5 lg:bottom-6 lg:right-6 ${
          aberto ? "pointer-events-none scale-90 opacity-0" : "opacity-100"
        }`}
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <Monograma className="h-10 w-10" />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-champagne">Concierge</span>
          <span className="block font-display text-lg italic">Posso ajudar?</span>
        </span>
      </button>

      {aberto && (
        <div
          ref={painel}
          id={`${uid}-painel`}
          role="dialog"
          aria-modal={celular}
          aria-labelledby={`${uid}-titulo`}
          className={`fixed z-[85] flex flex-col overflow-hidden bg-marfim text-tinta motion-safe:animate-[chat_0.45s_var(--ease-joia)] ${
            celular
              ? "inset-x-0 bottom-0 top-0"
              : `bottom-6 right-6 rounded-[14px] shadow-[0_40px_100px_-30px_rgb(17_16_15/0.65)] ring-1 ring-champagne/40 ${
                  ampliado ? "h-[min(46rem,calc(100svh-3rem))] w-[min(36rem,calc(100vw-3rem))]" : "h-[min(38rem,calc(100svh-3rem))] w-[25.5rem]"
                }`
          }`}
          style={{ transformOrigin: "bottom right" }}
        >
          {/* cabeçalho */}
          <div className="escuro flex items-center gap-3 px-4 py-3" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
            <Monograma className="h-11 w-11 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 id={`${uid}-titulo`} className="font-display text-[1.45rem] leading-none">
                Gabrielly <span className="italico text-champagne">Concierge</span>
              </h2>
              <p className="mt-1 truncate text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-nevoa">
                Demonstração {demo.desenvolvedora.split(" ")[0]} · respostas automáticas
              </p>
            </div>
            <button type="button" onClick={reiniciar} aria-label="Reiniciar conversa" title="Reiniciar conversa" className="flex h-10 w-10 items-center justify-center rounded-full text-marfim/80 hover:bg-marfim/10 hover:text-marfim">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            {!celular && (
              <button type="button" onClick={() => setAmpliado((v) => !v)} aria-label={ampliado ? "Reduzir janela" : "Ampliar janela"} title={ampliado ? "Reduzir" : "Ampliar"} className="flex h-10 w-10 items-center justify-center rounded-full text-marfim/80 hover:bg-marfim/10 hover:text-marfim">
                {ampliado ? <Minimize2 className="h-4 w-4" aria-hidden="true" /> : <Maximize2 className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                fechar();
                lancador.current?.focus();
              }}
              aria-label="Fechar Concierge"
              className="flex h-10 w-10 items-center justify-center rounded-full text-marfim/80 hover:bg-marfim/10 hover:text-marfim"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div aria-hidden="true" className="fio-dourado" />

          {/* conversa */}
          <div ref={lista} role="log" aria-live="polite" aria-relevant="additions" aria-busy={processando} aria-label="Conversa com a Gabrielly Concierge" className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5">
            {mensagens.map((m) => (
              <div key={m.id} className={`surge flex flex-col ${m.autor === "cliente" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] space-y-2 px-4 py-3 text-[0.9375rem] leading-relaxed ${
                    m.autor === "cliente" ? "rounded-[14px] rounded-br-[4px] bg-onix text-marfim" : "rounded-[14px] rounded-tl-[4px] border border-champagne/35 bg-porcelana"
                  }`}
                >
                  <span className="sr-only">{m.autor === "cliente" ? "Você:" : "Concierge:"}</span>
                  {m.texto.map((t, i) => (
                    <p key={i} className={i > 0 && m.autor === "concierge" ? "text-[0.8125rem] text-tinta-suave" : ""}>
                      {t}
                    </p>
                  ))}
                </div>
                {m.produtos && m.produtos.length > 0 && (
                  <div className="w-full max-w-[94%]">
                    <ChatProductSuggestions itens={m.produtos} aoAbrir={aoNavegar} />
                  </div>
                )}
                {m.acoes && m.acoes.length > 0 && (
                  <div className="mt-2.5 flex max-w-[94%] flex-wrap gap-2">
                    {m.acoes.map((a) => (
                      <BotaoAcao key={a.rotulo + ("href" in a ? a.href : "")} acao={a} aoNavegar={aoNavegar} />
                    ))}
                  </div>
                )}
                {m.opcoes && m.opcoes.length > 0 && m === ultimaDoConcierge && !processando && (
                  <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Sugestões de resposta">
                    {m.opcoes.map((o) => (
                      <button key={o.rotulo} type="button" onClick={() => enviarTexto(o.rotulo)} className="chip bg-marfim">
                        {o.rotulo}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {processando && (
              <div className="flex items-center gap-1.5 px-1" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full bg-champagne motion-safe:animate-bounce" style={{ animationDelay: `${i * 0.12}s` }} />
                ))}
              </div>
            )}
          </div>

          {/* campo */}
          <form onSubmit={aoEnviar} className="border-t border-onix/10 bg-marfim px-4 pt-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
            <div className="flex items-center gap-2">
              <label htmlFor={`${uid}-campo`} className="sr-only">
                Escreva sua mensagem
              </label>
              <input
                ref={campo}
                id={`${uid}-campo`}
                type="text"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                maxLength={300}
                autoComplete="off"
                enterKeyHint="send"
                placeholder="Ex.: colar delicado para minha mãe"
                className="h-12 min-w-0 flex-1 rounded-full border border-onix/20 bg-porcelana px-4 text-base placeholder:text-tinta-suave/70 focus:border-bronze focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne/50"
              />
              <button type="submit" disabled={!entrada.trim() || processando} aria-label="Enviar mensagem" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-onix text-champagne transition hover:bg-carvao disabled:opacity-35">
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-center text-[0.6875rem] leading-snug text-tinta-suave">
              Assistente demonstrativa, sem inteligência artificial. Não compartilhe dados pessoais. Nada é salvo.
            </p>
          </form>
        </div>
      )}
    </>
  );
}
