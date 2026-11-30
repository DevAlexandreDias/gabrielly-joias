"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useLoja } from "@/components/estado/LojaProvider";
import { Foto, IconeWhatsapp } from "@/components/ui/base";
import { nomeFaixa, tons } from "@/data/catalogo";
import { linkSelecao } from "@/lib/whatsapp";

/**
 * "Minha seleção" — carrinho DEMONSTRATIVO.
 * Não processa compra nem pagamento: o fim do fluxo é "Solicitar orçamento" pelo WhatsApp.
 */
export function CartDrawer() {
  const { gavetaAberta, fecharGaveta, itensDetalhados, alterarQuantidade, remover, limpar, totalItens } = useLoja();
  const painel = useRef<HTMLDivElement>(null);
  const retorno = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!gavetaAberta) return;
    retorno.current = document.activeElement as HTMLElement;
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    setTimeout(() => painel.current?.querySelector<HTMLElement>("button, a")?.focus(), 50);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") fecharGaveta();
      if (e.key !== "Tab" || !painel.current) return;
      const f = Array.from(painel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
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
  }, [gavetaAberta, fecharGaveta]);

  if (!gavetaAberta) return null;

  return (
    <div className="fixed inset-0 z-[90]">
      <button type="button" aria-label="Fechar minha seleção" onClick={fecharGaveta} className="absolute inset-0 bg-onix/45 backdrop-blur-[2px] motion-safe:animate-[entra-fade_0.4s_ease]" tabIndex={-1} />
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-selecao"
        className="absolute inset-y-0 right-0 flex w-full max-w-[28rem] flex-col bg-marfim shadow-2xl motion-safe:animate-[gaveta_0.55s_var(--ease-joia)]"
      >
        <div className="flex items-center justify-between border-b border-onix/10 px-6 py-5">
          <div>
            <h2 id="titulo-selecao" className="font-display text-3xl">Minha seleção</h2>
            <p className="text-xs text-tinta-suave">{totalItens === 0 ? "Nenhuma peça ainda" : `${totalItens} ${totalItens === 1 ? "peça" : "peças"}`}</p>
          </div>
          <button type="button" onClick={fecharGaveta} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-onix/5">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {itensDetalhados.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="font-display text-2xl italic">Sua seleção está vazia.</p>
            <p className="texto-suave text-sm">Adicione peças do catálogo para montar uma seleção e pedir um orçamento à equipe.</p>
            <Link href="/colecoes/" onClick={fecharGaveta} className="btn btn-escuro">
              Explorar a coleção
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-onix/10 overflow-y-auto px-6">
              {itensDetalhados.map(({ produto: p, quantidade, tom }) => (
                <li key={p.id + (tom ?? "")} className="flex gap-4 py-5">
                  <Link href={`/produto/${p.id}/`} onClick={fecharGaveta} className="shrink-0">
                    <Foto id={p.fotos[0]} sizes="88px" className="h-24 w-20" max={400} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/produto/${p.id}/`} onClick={fecharGaveta} className="link-fio font-display text-xl leading-tight">
                      {p.nome}
                    </Link>
                    <p className="mt-1 text-xs text-tinta-suave">
                      {p.codigo}
                      {tom ? ` · ${tons[tom].nome}` : ""}
                    </p>
                    <p className="text-xs text-tinta-suave">Faixa ilustrativa: {nomeFaixa(p.faixa)}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-onix/20" role="group" aria-label={`Quantidade de ${p.nome}`}>
                        <button type="button" onClick={() => alterarQuantidade(p.id, quantidade - 1, tom)} aria-label="Diminuir quantidade" className="flex h-10 w-10 items-center justify-center">
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{quantidade}</span>
                        <button type="button" onClick={() => alterarQuantidade(p.id, quantidade + 1, tom)} disabled={quantidade >= 9} aria-label="Aumentar quantidade" className="flex h-10 w-10 items-center justify-center disabled:opacity-30">
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button type="button" onClick={() => remover(p.id, tom)} aria-label={`Remover ${p.nome}`} className="flex h-10 w-10 items-center justify-center rounded-full text-tinta-suave hover:bg-onix/5 hover:text-erro">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-4 border-t border-onix/10 bg-linho/60 px-6 py-5">
              <p className="text-xs leading-relaxed text-tinta-suave">
                Esta é uma <strong className="text-tinta">seleção demonstrativa</strong>: nenhuma compra ou pagamento é processado. Valores e disponibilidade são confirmados pela equipe da loja.
              </p>
              <a href={linkSelecao(itensDetalhados)} target="_blank" rel="noopener noreferrer" className="btn btn-escuro w-full">
                <IconeWhatsapp />
                <span>Solicitar orçamento</span>
                <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
              </a>
              <button type="button" onClick={limpar} className="link-fio mx-auto block text-xs font-semibold uppercase tracking-[0.16em] text-tinta-suave">
                Limpar seleção
              </button>
              <p className="text-[0.6875rem] text-tinta-suave">Sua seleção fica salva apenas neste navegador.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
