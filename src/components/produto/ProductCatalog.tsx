"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Heart, Search, X } from "lucide-react";
import { useLoja } from "@/components/estado/LojaProvider";
import { useConcierge } from "@/components/concierge/ConciergeProvider";
import { ProdutoCartao, VisualizacaoRapida } from "./ProdutoCartao";
import { categorias, nomeCategoria, nomeOcasiao, ocasioes, produtos, type Categoria, type Ocasiao, type Produto } from "@/data/catalogo";
import { normalizar, palavras } from "@/lib/concierge/texto";

type Ordem = "destaques" | "nome" | "faixa-asc" | "faixa-desc";
const ORDENS: { id: Ordem; nome: string }[] = [
  { id: "destaques", nome: "Destaques" },
  { id: "nome", nome: "Nome (A–Z)" },
  { id: "faixa-asc", nome: "Menor faixa" },
  { id: "faixa-desc", nome: "Maior faixa" },
];
const ORDEM_FAIXA = ["ate-150", "150-300", "300-600", "acima-600"];

/** texto pesquisável de cada peça, já normalizado (sem acento, plural → singular) */
const indice = new Map(
  produtos.map((p) => [p.id, normalizar([p.nome, p.tipo, p.codigo, p.descricao, nomeCategoria(p.categoria), ...p.ocasioes.map(nomeOcasiao), ...p.estilos].join(" "))]),
);

export function buscar(lista: Produto[], termo: string) {
  const q = palavras(normalizar(termo));
  if (!q.length) return lista;
  return lista.filter((p) => q.every((w) => indice.get(p.id)!.includes(w)));
}

/** Filtros do catálogo — refletidos na URL (compartilhável; o "voltar" do navegador funciona). */
export function ProductFilters({
  busca,
  setBusca,
  categoria,
  ocasiao,
  ordem,
  soFavoritos,
  atualizar,
  campoRef,
  totalFavoritos,
}: {
  busca: string;
  setBusca: (v: string) => void;
  categoria: Categoria | null;
  ocasiao: Ocasiao | null;
  ordem: Ordem;
  soFavoritos: boolean;
  atualizar: (m: Record<string, string | null>) => void;
  campoRef: React.RefObject<HTMLInputElement | null>;
  totalFavoritos: number;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <div className="relative flex-1">
          <label htmlFor="busca-catalogo" className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em]">
            Buscar
          </label>
          <Search className="pointer-events-none absolute bottom-3.5 left-4 h-4 w-4 text-tinta-suave" aria-hidden="true" />
          <input
            ref={campoRef}
            id="busca-catalogo"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Anel, colar delicado, argola, GJ-AN01…"
            autoComplete="off"
            enterKeyHint="search"
            className="campo h-12 pl-11 pr-11"
          />
          {busca && (
            <button type="button" onClick={() => setBusca("")} aria-label="Limpar busca" className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full hover:bg-onix/5">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 md:flex md:w-auto">
          <div>
            <label htmlFor="filtro-ocasiao" className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em]">
              Ocasião
            </label>
            <select id="filtro-ocasiao" value={ocasiao ?? ""} onChange={(e) => atualizar({ ocasiao: e.target.value || null })} className="campo h-12 md:w-52">
              <option value="">Todas</option>
              {ocasioes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filtro-ordem" className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em]">
              Ordenar
            </label>
            <select id="filtro-ordem" value={ordem} onChange={(e) => atualizar({ ordem: e.target.value === "destaques" ? null : e.target.value })} className="campo h-12 md:w-48">
              {ORDENS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="-mx-[var(--spacing-margem)] overflow-x-auto px-[var(--spacing-margem)] pb-1 [scrollbar-width:none]">
        <ul className="flex w-max gap-2" aria-label="Categorias">
          <li>
            <button type="button" className="chip" aria-pressed={!categoria && !soFavoritos} onClick={() => atualizar({ categoria: null, favoritos: null })}>
              Todas
            </button>
          </li>
          {categorias.map((c) => (
            <li key={c.id}>
              <button type="button" className="chip" aria-pressed={categoria === c.id} onClick={() => atualizar({ categoria: categoria === c.id ? null : c.id })}>
                {c.nome}
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="chip" aria-pressed={soFavoritos} onClick={() => atualizar({ favoritos: soFavoritos ? null : "1" })}>
              <Heart className={`h-3.5 w-3.5 ${soFavoritos ? "fill-current" : ""}`} aria-hidden="true" />
              Favoritos ({totalFavoritos})
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}

export function ProductCatalog() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { favoritos } = useLoja();
  const { abrir } = useConcierge();
  const campo = useRef<HTMLInputElement>(null);
  const [rapida, setRapida] = useState<Produto | null>(null);
  const fecharRapida = useCallback(() => setRapida(null), []);

  const categoria = (categorias.some((c) => c.id === params.get("categoria")) ? params.get("categoria") : null) as Categoria | null;
  const ocasiao = (ocasioes.some((o) => o.id === params.get("ocasiao")) ? params.get("ocasiao") : null) as Ocasiao | null;
  const ordem = (ORDENS.some((o) => o.id === params.get("ordem")) ? params.get("ordem") : "destaques") as Ordem;
  const soFavoritos = params.get("favoritos") === "1";
  const [busca, setBuscaLocal] = useState(params.get("q") ?? "");

  const atualizar = useCallback(
    (mudancas: Record<string, string | null>) => {
      const n = new URLSearchParams(params.toString());
      n.delete("busca");
      for (const [k, v] of Object.entries(mudancas)) {
        if (v) n.set(k, v);
        else n.delete(k);
      }
      const qs = n.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  // a busca atualiza a URL com um pequeno atraso (não a cada tecla)
  useEffect(() => {
    const atual = params.get("q") ?? "";
    if (busca === atual) return;
    const t = setTimeout(() => atualizar({ q: busca.trim() || null }), 350);
    return () => clearTimeout(t);
  }, [busca, params, atualizar]);

  // vindo do ícone de busca do menu: foca o campo
  useEffect(() => {
    if (params.get("busca") === "1") {
      campo.current?.focus();
      campo.current?.scrollIntoView({ block: "center" });
    }
  }, [params]);

  const resultado = useMemo(() => {
    let lista = produtos;
    if (soFavoritos) lista = lista.filter((p) => favoritos.includes(p.id));
    if (categoria) lista = lista.filter((p) => p.categoria === categoria);
    if (ocasiao) lista = lista.filter((p) => p.ocasioes.includes(ocasiao));
    lista = buscar(lista, busca);
    const ord = [...lista];
    if (ordem === "nome") ord.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    else if (ordem === "faixa-asc") ord.sort((a, b) => ORDEM_FAIXA.indexOf(a.faixa) - ORDEM_FAIXA.indexOf(b.faixa));
    else if (ordem === "faixa-desc") ord.sort((a, b) => ORDEM_FAIXA.indexOf(b.faixa) - ORDEM_FAIXA.indexOf(a.faixa));
    else ord.sort((a, b) => Number(!!b.destaque) - Number(!!a.destaque));
    return ord;
  }, [soFavoritos, favoritos, categoria, ocasiao, busca, ordem]);

  const ativos = [
    categoria && { chave: "categoria", rotulo: nomeCategoria(categoria) },
    ocasiao && { chave: "ocasiao", rotulo: nomeOcasiao(ocasiao) },
    soFavoritos && { chave: "favoritos", rotulo: "Favoritos" },
    busca.trim() && { chave: "q", rotulo: `“${busca.trim()}”` },
  ].filter(Boolean) as { chave: string; rotulo: string }[];

  const limpar = () => {
    setBuscaLocal("");
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="container-gj pb-24">
      <div className="border-y border-onix/10 py-6">
        <ProductFilters
          busca={busca}
          setBusca={setBuscaLocal}
          categoria={categoria}
          ocasiao={ocasiao}
          ordem={ordem}
          soFavoritos={soFavoritos}
          atualizar={atualizar}
          campoRef={campo}
          totalFavoritos={favoritos.length}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 py-6">
        <p className="mr-2 text-sm" role="status" aria-live="polite">
          <strong className="font-semibold">{resultado.length}</strong> {resultado.length === 1 ? "peça encontrada" : "peças encontradas"}
        </p>
        {ativos.map((a) => (
          <button
            key={a.chave}
            type="button"
            onClick={() => (a.chave === "q" ? setBuscaLocal("") : atualizar({ [a.chave]: null }))}
            className="chip bg-onix text-marfim"
            aria-label={`Remover filtro ${a.rotulo}`}
          >
            {a.rotulo} <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ))}
        {ativos.length > 1 && (
          <button type="button" onClick={limpar} className="link-fio text-xs font-semibold uppercase tracking-[0.16em]">
            Limpar filtros
          </button>
        )}
      </div>

      {resultado.length === 0 ? (
        <div className="mx-auto max-w-lg py-20 text-center">
          {soFavoritos && favoritos.length === 0 ? (
            <>
              <p className="font-display text-3xl italic">Você ainda não tem favoritos.</p>
              <p className="texto-suave mt-4">Toque no coração de uma peça para guardá-la aqui. Os favoritos ficam salvos apenas neste navegador.</p>
            </>
          ) : (
            <>
              <p className="font-display text-3xl italic">Nenhuma peça encontrada.</p>
              <p className="texto-suave mt-4">Tente outra palavra (por exemplo, “colar” ou “argola”) ou remova alguns filtros.</p>
            </>
          )}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={limpar} className="btn btn-escuro">
              Ver todas as peças
            </button>
            <button type="button" onClick={() => abrir()} className="btn btn-contorno">
              Pedir ajuda à Concierge
            </button>
          </div>
        </div>
      ) : (
        <>
        <h2 className="sr-only">Peças</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-16">
          {resultado.map((p) => (
            <li key={p.id}>
              <ProdutoCartao produto={p} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" aoVisualizar={setRapida} />
            </li>
          ))}
        </ul>
        </>
      )}

      <div className="mt-20 grid gap-6 border-t border-onix/10 pt-10 md:grid-cols-[1fr_auto] md:items-center">
        <p className="texto-suave max-w-2xl text-sm">
          Catálogo demonstrativo: as peças, nomes, códigos e faixas de valor são ilustrativos. Para saber o que está disponível na loja, consulte a equipe.
        </p>
        <Link href="/presentes/" className="btn btn-contorno justify-self-start">
          Encontre o presente ideal
        </Link>
      </div>
      <VisualizacaoRapida produto={rapida} aoFechar={fecharRapida} />
    </div>
  );
}
