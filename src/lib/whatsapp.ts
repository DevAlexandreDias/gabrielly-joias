/**
 * WhatsAppHandoff — monta mensagens contextualizadas para wa.me.
 * Só abre a conversa com o texto pronto: nada é enviado automaticamente
 * e não existe integração com a API do WhatsApp Business.
 */
import { linkWhatsapp, loja } from "@/config/loja";
import {
  destinatarios,
  estilos,
  nomeCategoria,
  nomeFaixa,
  nomeOcasiao,
  tons,
  type Produto,
  type Tom,
} from "@/data/catalogo";
import type { Preferencias } from "./recomendacao";

const ABERTURA = `Olá! Estava explorando a demonstração digital da ${loja.nome}`;

export function msgProduto(p: Produto, tom?: Tom) {
  const acabamento = tom ? `, acabamento ${tons[tom].nome.toLowerCase()}` : "";
  return `${ABERTURA} e gostaria de consultar a disponibilidade da peça "${p.nome}" (código ${p.codigo}${acabamento}). Sei que o catálogo do site é demonstrativo.`;
}

export function msgSelecao(itens: { produto: Produto; quantidade: number; tom?: Tom }[]) {
  const linhas = itens.map(
    (i) => `• ${i.quantidade}x ${i.produto.nome} (código ${i.produto.codigo}${i.tom ? `, ${tons[i.tom].nome.toLowerCase()}` : ""})`,
  );
  return [
    `${ABERTURA} e montei uma seleção. Gostaria de solicitar um orçamento e saber a disponibilidade de peças semelhantes:`,
    ...linhas,
    "Sei que os itens e valores do site são demonstrativos.",
  ].join("\n");
}

/** Mensagem do Concierge a partir do contexto da conversa. */
export function msgConsultor(pref: Preferencias, produtosVistos: Produto[] = []) {
  const partes: string[] = [];
  const cat = pref.categoria ? nomeCategoria(pref.categoria).toLowerCase() : "joias";
  const presente = pref.destinatario && pref.destinatario !== "para-mim";
  partes.push(`gostaria de consultar opções de ${cat}${presente ? " para presente" : ""}`);
  if (pref.destinatario && presente)
    partes.push(`para ${destinatarios.find((d) => d.id === pref.destinatario)!.nome.toLowerCase()}`);
  if (pref.ocasiao) partes.push(`ocasião: ${nomeOcasiao(pref.ocasiao).toLowerCase()}`);
  let texto = `${ABERTURA} e ${partes.join(", ")}.`;
  const prefs: string[] = [];
  if (pref.estilo) prefs.push(`um estilo ${estilos.find((e) => e.id === pref.estilo)!.nome.toLowerCase()}`);
  if (pref.tom) prefs.push(`tom ${tons[pref.tom].nome.toLowerCase()}`);
  if (pref.faixa && pref.faixa !== "sem-preferencia") prefs.push(`uma faixa de orçamento de ${nomeFaixa(pref.faixa)}`);
  if (prefs.length) texto += ` Minha preferência é ${prefs.join(", ").replace(/, ([^,]*)$/, " e $1")}.`;
  if (produtosVistos.length)
    texto += ` Gostei de peças como: ${produtosVistos.slice(0, 3).map((p) => `${p.nome} (${p.codigo})`).join(", ")}.`;
  return texto;
}

export const linkProduto = (p: Produto, tom?: Tom) => linkWhatsapp(msgProduto(p, tom));
export const linkSelecao = (itens: Parameters<typeof msgSelecao>[0]) => linkWhatsapp(msgSelecao(itens));
export const linkConsultor = (pref: Preferencias, vistos: Produto[] = []) => linkWhatsapp(msgConsultor(pref, vistos));
export { linkWhatsapp };
