"use client";

/**
 * Estado da conversa da Gabrielly Concierge — vive no layout, então a conversa
 * continua ao navegar entre páginas (ex.: abrir uma peça sugerida e voltar).
 * Nada é salvo em servidor nem no navegador.
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import {
  estadoInicial,
  iniciarComProduto,
  OPCOES_INICIAIS,
  provedorLocal,
  SAUDACAO,
  type Acao,
  type Estado,
  type Opcao,
  type ProvedorConcierge,
} from "@/lib/concierge/motor";

export type MensagemChat = {
  id: number;
  autor: "concierge" | "cliente";
  texto: string[];
  produtos?: { id: string; motivo?: string }[];
  opcoes?: Opcao[];
  acoes?: Acao[];
};

type Ctx = {
  aberto: boolean;
  abrir: (produtoId?: string) => void;
  fechar: () => void;
  mensagens: MensagemChat[];
  processando: boolean;
  enviar: (texto: string) => Promise<void>;
  reiniciar: () => void;
  estado: Estado;
};

const ConciergeCtx = createContext<Ctx | null>(null);
const boasVindas = (): MensagemChat => ({ id: 0, autor: "concierge", texto: [SAUDACAO], opcoes: OPCOES_INICIAIS });

export function ConciergeProvider({ children, provedor = provedorLocal }: { children: ReactNode; provedor?: ProvedorConcierge }) {
  const [aberto, setAberto] = useState(false);
  const [mensagens, setMensagens] = useState<MensagemChat[]>([boasVindas()]);
  const [estado, setEstado] = useState<Estado>(estadoInicial());
  const [processando, setProcessando] = useState(false);
  const id = useRef(1);

  const abrir = useCallback((produtoId?: string) => {
    if (produtoId) {
      const r = iniciarComProduto(produtoId);
      setEstado((e) => ({ ...e, ...r.estado, pref: e.pref, sugeridos: e.sugeridos }));
      setMensagens((m) => [...m, { id: id.current++, autor: "concierge", texto: r.texto, opcoes: r.opcoes }]);
    }
    setAberto(true);
  }, []);

  const enviar = useCallback(
    async (texto: string) => {
      const limpo = texto.trim().slice(0, 300);
      if (!limpo || processando) return;
      setMensagens((m) => [...m, { id: id.current++, autor: "cliente", texto: [limpo] }]);
      setProcessando(true);
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        // indicador curto de processamento (sem simular digitação humana longa)
        const [r] = await Promise.all([provedor.responder(limpo, estado), new Promise((ok) => setTimeout(ok, reduzido ? 0 : 420))]);
        setEstado(r.estado);
        setMensagens((m) => [
          ...m,
          { id: id.current++, autor: "concierge", texto: r.texto, produtos: r.produtos, opcoes: r.opcoes, acoes: r.acoes },
        ]);
      } catch {
        setMensagens((m) => [...m, { id: id.current++, autor: "concierge", texto: ["Não consegui responder agora. Você pode falar com um consultor pelo WhatsApp."] }]);
      } finally {
        setProcessando(false);
      }
    },
    [estado, processando, provedor],
  );

  const reiniciar = useCallback(() => {
    setEstado(estadoInicial());
    setMensagens([{ ...boasVindas(), id: id.current++ }]);
  }, []);

  const valor = useMemo(
    () => ({ aberto, abrir, fechar: () => setAberto(false), mensagens, processando, enviar, reiniciar, estado }),
    [aberto, abrir, mensagens, processando, enviar, reiniciar, estado],
  );
  return <ConciergeCtx.Provider value={valor}>{children}</ConciergeCtx.Provider>;
}

export function useConcierge() {
  const c = useContext(ConciergeCtx);
  if (!c) throw new Error("useConcierge precisa do ConciergeProvider");
  return c;
}
