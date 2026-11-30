"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, RotateCcw } from "lucide-react";
import { useLoja } from "@/components/estado/LojaProvider";
import { Foto, IconeWhatsapp } from "@/components/ui/base";
import { categorias, destinatarios, estilos, faixas, nomeCategoria, ocasioes, type Categoria, type Destinatario, type Estilo, type Faixa, type Ocasiao } from "@/data/catalogo";
import { recomendar, type Preferencias } from "@/lib/recomendacao";
import { linkConsultor, linkProduto } from "@/lib/whatsapp";

type Passo = {
  chave: "destinatario" | "ocasiao" | "estilo" | "faixa" | "categoria";
  pergunta: string;
  ajuda?: string;
  opcoes: { id: string; nome: string; detalhe?: string }[];
};

const SEM = "sem-preferencia";
const PASSOS: Passo[] = [
  { chave: "destinatario", pergunta: "Para quem é o presente?", opcoes: destinatarios },
  { chave: "ocasiao", pergunta: "Qual é a ocasião?", opcoes: ocasioes },
  {
    chave: "estilo",
    pergunta: "Qual estilo combina com essa pessoa?",
    opcoes: [...estilos.map((e) => ({ id: e.id, nome: e.nome, detalhe: e.descricao[0].toUpperCase() + e.descricao.slice(1) })), { id: SEM, nome: "Não sei dizer", detalhe: "Mostrar opções variadas" }],
  },
  {
    chave: "faixa",
    pergunta: "Você tem uma faixa de orçamento em mente?",
    ajuda: "As faixas representam a sua preferência, e não preços da Gabrielly Joias Premium.",
    opcoes: [...faixas.map((f) => ({ id: f.id, nome: f.nome })), { id: SEM, nome: "Prefiro não informar" }],
  },
  {
    chave: "categoria",
    pergunta: "Prefere algum tipo de peça?",
    opcoes: [...categorias.filter((c) => c.id !== "presentes").map((c) => ({ id: c.id, nome: c.nome })), { id: SEM, nome: "Sem preferência", detalhe: "Considerar todas" }],
  },
];

type Respostas = Partial<Record<Passo["chave"], string>>;

function paraPreferencias(r: Respostas): Preferencias {
  return {
    destinatario: r.destinatario as Destinatario | undefined,
    ocasiao: r.ocasiao as Ocasiao | undefined,
    estilo: r.estilo && r.estilo !== SEM ? (r.estilo as Estilo) : undefined,
    faixa: (r.faixa as Faixa | typeof SEM | undefined) ?? undefined,
    categoria: r.categoria && r.categoria !== SEM ? (r.categoria as Categoria) : undefined,
  };
}

/** "Encontre o presente ideal": 5 perguntas → até 3 sugestões com justificativa (regras transparentes). */
export function GiftFinder() {
  const params = useSearchParams();
  const [passo, setPasso] = useState(0);
  const [resp, setResp] = useState<Respostas>({});
  const titulo = useRef<HTMLHeadingElement>(null);
  const { adicionar } = useLoja();
  const iniciou = useRef(false);

  // vindo da home com uma ocasião escolhida
  useEffect(() => {
    const o = params.get("ocasiao");
    if (o && ocasioes.some((x) => x.id === o)) setResp((r) => ({ ...r, ocasiao: o }));
  }, [params]);

  // foco no título de cada etapa (leitores de tela e teclado acompanham a troca)
  useEffect(() => {
    if (!iniciou.current) {
      iniciou.current = true;
      return;
    }
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.closest("section")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [passo]);

  const concluido = passo >= PASSOS.length;
  const atual = PASSOS[Math.min(passo, PASSOS.length - 1)];
  const pref = paraPreferencias(resp);
  const sugestoes = concluido ? recomendar(pref, 3) : [];

  const escolher = (id: string) => {
    setResp((r) => ({ ...r, [atual.chave]: id }));
    setTimeout(() => setPasso((p) => p + 1), 180);
  };
  const recomecar = () => {
    setResp({});
    setPasso(0);
  };
  const resumo = PASSOS.map((p) => ({ p, v: resp[p.chave] })).filter((x) => x.v);

  return (
    <section aria-labelledby="titulo-etapa" className="container-gj scroll-mt-24 pb-24">
      <div className="grid gap-10 lg:grid-cols-12">
        {/* progresso e respostas */}
        <aside className="lg:col-span-4" aria-label="Seu progresso">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase tracking-[0.16em]">{concluido ? "Pronto" : `Pergunta ${passo + 1} de ${PASSOS.length}`}</p>
            <div className="mt-3 flex gap-1.5" aria-hidden="true">
              {PASSOS.map((p, i) => (
                <span key={p.chave} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i < passo || concluido ? "bg-bronze" : i === passo ? "bg-onix" : "bg-onix/12"}`} />
              ))}
            </div>
            {resumo.length > 0 && (
              <ol className="mt-8 hidden space-y-3 lg:block">
                {resumo.map(({ p, v }) => (
                  <li key={p.chave} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                    <span>
                      <span className="texto-suave block text-xs">{p.pergunta}</span>
                      {p.opcoes.find((o) => o.id === v)?.nome}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>

        <div className="lg:col-span-8">
          {!concluido ? (
            <div key={passo} className="surge">
              <h2 id="titulo-etapa" ref={titulo} tabIndex={-1} className="font-display text-subtitulo font-light outline-none">
                {atual.pergunta}
              </h2>
              {atual.ajuda && <p className="texto-suave mt-3 text-sm">{atual.ajuda}</p>}
              <div role="radiogroup" aria-labelledby="titulo-etapa" className="mt-8 grid gap-3 sm:grid-cols-2">
                {atual.opcoes.map((o) => {
                  const marcado = resp[atual.chave] === o.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={marcado}
                      onClick={() => escolher(o.id)}
                      className={`group flex min-h-16 items-center justify-between gap-4 border px-5 py-4 text-left transition ${marcado ? "border-onix bg-onix text-marfim" : "border-onix/15 bg-porcelana hover:border-onix"}`}
                    >
                      <span>
                        <span className="block font-display text-[1.45rem] leading-tight">{o.nome}</span>
                        {o.detalhe && <span className={`mt-0.5 block text-sm ${marcado ? "text-marfim/75" : "texto-suave"}`}>{o.detalhe}</span>}
                      </span>
                      <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${marcado ? "border-champagne bg-champagne text-onix" : "border-onix/25"}`}>
                        {marcado && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-8 flex items-center gap-6">
                {passo > 0 && (
                  <button type="button" onClick={() => setPasso((p) => p - 1)} className="link-fio inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar
                  </button>
                )}
                {resp[atual.chave] && (
                  <button type="button" onClick={() => setPasso((p) => p + 1)} className="link-fio text-xs font-semibold uppercase tracking-[0.16em]">
                    Continuar
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="surge">
              <h2 id="titulo-etapa" ref={titulo} tabIndex={-1} className="font-display text-subtitulo font-light outline-none">
                {sugestoes.length ? (
                  <>
                    {sugestoes.length === 1 ? "Uma sugestão" : `${sugestoes.length} sugestões`} <span className="italico text-bronze">para esse momento.</span>
                  </>
                ) : (
                  "Não encontramos uma combinação exata."
                )}
              </h2>
              <p className="texto-suave mt-3 max-w-2xl">
                {sugestoes.length
                  ? "Escolhidas pelas regras abaixo, a partir das suas respostas. São peças demonstrativas: a equipe confirma o que há de semelhante na loja."
                  : "Nenhuma peça demonstrativa atende a todos os critérios. Você pode refazer com outras respostas ou pedir ajuda a um consultor com o que escolheu."}
              </p>

              {sugestoes.length > 0 && (
                <ol className="mt-10 space-y-6">
                  {sugestoes.map(({ produto: p, motivos }, i) => (
                    <li key={p.id} className="surge grid gap-5 border border-onix/12 bg-porcelana p-4 sm:grid-cols-[11rem_1fr] sm:p-5" style={{ animationDelay: `${i * 0.1}s` }}>
                      <Link href={`/produto/${p.id}/`} className="relative block">
                        <Foto id={p.fotos[0]} sizes="(min-width: 640px) 176px, 100vw" max={800} className="aspect-[4/3] w-full sm:aspect-[4/5]" />
                        <span className="selo-demo">Demonstrativo</span>
                      </Link>
                      <div className="flex flex-col">
                        <p className="text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-bronze">
                          Sugestão {i + 1} · {nomeCategoria(p.categoria)} · {p.codigo}
                        </p>
                        <h3 className="mt-1 font-display text-[1.9rem] leading-tight">{p.nome}</h3>
                        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em]">Por que esta peça</p>
                        <ul className="mt-2 space-y-1.5 text-sm">
                          {motivos.map((m) => (
                            <li key={m} className="flex gap-2">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                              <span>{m}.</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-5 flex flex-wrap gap-2">
                          <Link href={`/produto/${p.id}/`} className="btn btn-escuro !px-5 !py-3">
                            Ver a peça
                          </Link>
                          <a href={linkProduto(p)} target="_blank" rel="noopener noreferrer" className="btn btn-contorno !px-5 !py-3">
                            <IconeWhatsapp /> <span>Consultar</span>
                            <span className="sr-only"> disponibilidade de {p.nome} pelo WhatsApp (abre em nova aba)</span>
                          </a>
                          <button type="button" onClick={() => adicionar(p.id)} className="btn btn-contorno !px-5 !py-3">
                            Adicionar à seleção
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={linkConsultor(pref, sugestoes.map((s) => s.produto))} target="_blank" rel="noopener noreferrer" className="btn btn-escuro">
                  <IconeWhatsapp /> <span>Continuar com um consultor</span>
                  <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
                </a>
                <button type="button" onClick={recomecar} className="btn btn-contorno">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> <span>Refazer as perguntas</span>
                </button>
              </div>

              <details className="mt-12 border-y border-onix/10 py-5">
                <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.16em]">Como as sugestões são escolhidas</summary>
                <div className="texto-suave mt-4 space-y-2 text-sm leading-relaxed">
                  <p>Cada peça recebe pontos por critério, sem aleatoriedade e sem inteligência artificial:</p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Tipo de peça escolhido: +5 (peças de outros tipos ficam de fora).</li>
                    <li>Faixa de orçamento escolhida: +3 (só entram peças da faixa; se não houver, mostramos a faixa vizinha com aviso).</li>
                    <li>Estilo: +3 · Ocasião: +2 · Para quem: +2.</li>
                    <li>Empates: peças em destaque aparecem primeiro. No máximo três sugestões.</li>
                  </ul>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
