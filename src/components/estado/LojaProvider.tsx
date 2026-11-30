"use client";

/**
 * Favoritos e "Minha seleção" (carrinho demonstrativo).
 * Ficam salvos SÓ neste navegador (localStorage), apenas com ids de produtos,
 * quantidade e acabamento — nenhum dado pessoal. Nada é enviado a servidores.
 * Preparado para trocar por um carrinho real: mantenha a mesma API do contexto.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { porId, type Produto, type Tom } from "@/data/catalogo";

export type ItemSelecao = { id: string; quantidade: number; tom?: Tom };

type Ctx = {
  favoritos: string[];
  alternarFavorito: (id: string) => void;
  ehFavorito: (id: string) => boolean;
  itens: ItemSelecao[];
  itensDetalhados: { produto: Produto; quantidade: number; tom?: Tom }[];
  adicionar: (id: string, tom?: Tom) => void;
  remover: (id: string, tom?: Tom) => void;
  alterarQuantidade: (id: string, quantidade: number, tom?: Tom) => void;
  limpar: () => void;
  totalItens: number;
  gavetaAberta: boolean;
  abrirGaveta: () => void;
  fecharGaveta: () => void;
  aviso: string;
};

const LojaCtx = createContext<Ctx | null>(null);
const CHAVE_FAV = "gj:favoritos";
const CHAVE_SEL = "gj:selecao";

function ler<T>(chave: string, padrao: T): T {
  try {
    const v = localStorage.getItem(chave);
    return v ? (JSON.parse(v) as T) : padrao;
  } catch {
    return padrao;
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* navegação privada ou armazenamento cheio: segue só na memória */
  }
}

export function LojaProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [itens, setItens] = useState<ItemSelecao[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [gavetaAberta, setGaveta] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    setFavoritos(ler<string[]>(CHAVE_FAV, []).filter((id) => porId(id)));
    setItens(ler<ItemSelecao[]>(CHAVE_SEL, []).filter((i) => porId(i.id) && i.quantidade > 0));
    setCarregado(true);
  }, []);
  useEffect(() => {
    if (carregado) gravar(CHAVE_FAV, favoritos);
  }, [favoritos, carregado]);
  useEffect(() => {
    if (carregado) gravar(CHAVE_SEL, itens);
  }, [itens, carregado]);

  const anunciar = useCallback((t: string) => {
    setAviso("");
    requestAnimationFrame(() => setAviso(t));
  }, []);

  const alternarFavorito = useCallback(
    (id: string) => {
      setFavoritos((f) => {
        const tem = f.includes(id);
        anunciar(`${porId(id)?.nome} ${tem ? "removido dos" : "adicionado aos"} favoritos`);
        return tem ? f.filter((x) => x !== id) : [...f, id];
      });
    },
    [anunciar],
  );

  const mesmo = (a: ItemSelecao, id: string, tom?: Tom) => a.id === id && (a.tom ?? null) === (tom ?? null);

  const adicionar = useCallback(
    (id: string, tom?: Tom) => {
      setItens((lista) =>
        lista.some((i) => mesmo(i, id, tom))
          ? lista.map((i) => (mesmo(i, id, tom) ? { ...i, quantidade: Math.min(9, i.quantidade + 1) } : i))
          : [...lista, { id, tom, quantidade: 1 }],
      );
      anunciar(`${porId(id)?.nome} adicionado à sua seleção`);
      setGaveta(true);
    },
    [anunciar],
  );
  const remover = useCallback(
    (id: string, tom?: Tom) => {
      setItens((lista) => lista.filter((i) => !mesmo(i, id, tom)));
      anunciar(`${porId(id)?.nome} removido da seleção`);
    },
    [anunciar],
  );
  const alterarQuantidade = useCallback((id: string, quantidade: number, tom?: Tom) => {
    setItens((lista) =>
      quantidade <= 0
        ? lista.filter((i) => !mesmo(i, id, tom))
        : lista.map((i) => (mesmo(i, id, tom) ? { ...i, quantidade: Math.min(9, quantidade) } : i)),
    );
  }, []);

  const valor = useMemo<Ctx>(
    () => ({
      favoritos,
      alternarFavorito,
      ehFavorito: (id) => favoritos.includes(id),
      itens,
      itensDetalhados: itens.map((i) => ({ produto: porId(i.id)!, quantidade: i.quantidade, tom: i.tom })).filter((i) => i.produto),
      adicionar,
      remover,
      alterarQuantidade,
      limpar: () => setItens([]),
      totalItens: itens.reduce((s, i) => s + i.quantidade, 0),
      gavetaAberta,
      abrirGaveta: () => setGaveta(true),
      fecharGaveta: () => setGaveta(false),
      aviso,
    }),
    [favoritos, itens, gavetaAberta, aviso, alternarFavorito, adicionar, remover, alterarQuantidade],
  );

  return (
    <LojaCtx.Provider value={valor}>
      {children}
      <p className="sr-only" aria-live="polite">
        {aviso}
      </p>
    </LojaCtx.Provider>
  );
}

export function useLoja() {
  const c = useContext(LojaCtx);
  if (!c) throw new Error("useLoja precisa do LojaProvider");
  return c;
}
