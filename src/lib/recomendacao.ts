/**
 * Regras TRANSPARENTES de recomendação (usadas pelo "Encontre o presente ideal" e pelo Concierge).
 * Cada critério soma pontos e gera uma justificativa legível. Sem aleatoriedade.
 */
import {
  produtos as catalogo,
  estilos as listaEstilos,
  type Categoria,
  type Destinatario,
  type Estilo,
  type Faixa,
  type Ocasiao,
  type Produto,
  type Tom,
  nomeCategoria,
  nomeFaixa,
  nomeOcasiao,
} from "@/data/catalogo";

export type Preferencias = {
  destinatario?: Destinatario;
  ocasiao?: Ocasiao;
  estilo?: Estilo;
  faixa?: Faixa | "sem-preferencia";
  categoria?: Categoria;
  tom?: Tom;
};

export type Recomendacao = { produto: Produto; pontos: number; motivos: string[] };

const NOME_DEST: Record<Destinatario, string> = {
  parceira: "presentear a namorada ou esposa",
  parceiro: "presentear o namorado ou marido",
  mae: "presentear a mãe",
  amiga: "presentear uma amiga",
  "para-mim": "uso pessoal",
};

const ORDEM_FAIXA: Faixa[] = ["ate-150", "150-300", "300-600", "acima-600"];

export function recomendar(pref: Preferencias, limite = 3, lista: Produto[] = catalogo): Recomendacao[] {
  const resultado = lista.map((produto) => {
    let pontos = 0;
    const motivos: string[] = [];

    if (pref.categoria) {
      if (produto.categoria === pref.categoria) {
        pontos += 5;
        motivos.push(`É da categoria ${nomeCategoria(pref.categoria).toLowerCase()}`);
      } else pontos -= 6; // categoria pedida é quase obrigatória
    }
    if (pref.faixa && pref.faixa !== "sem-preferencia") {
      const dist = Math.abs(ORDEM_FAIXA.indexOf(produto.faixa) - ORDEM_FAIXA.indexOf(pref.faixa));
      if (dist === 0) {
        pontos += 3;
        motivos.push(`Está na faixa ilustrativa escolhida (${nomeFaixa(pref.faixa)})`);
      } else pontos -= dist * 3;
    }
    if (pref.estilo && produto.estilos.includes(pref.estilo)) {
      pontos += 3;
      const e = listaEstilos.find((x) => x.id === pref.estilo)!;
      motivos.push(`Tem estilo ${e.nome.toLowerCase()}: ${e.descricao}`);
    }
    if (pref.ocasiao && produto.ocasioes.includes(pref.ocasiao)) {
      pontos += 2;
      motivos.push(`Combina com a ocasião: ${nomeOcasiao(pref.ocasiao).toLowerCase()}`);
    }
    if (pref.destinatario && produto.destinatarios.includes(pref.destinatario)) {
      pontos += 2;
      motivos.push(`Pensada para ${NOME_DEST[pref.destinatario]}`);
    }
    if (pref.tom) {
      if (produto.acabamentos.includes(pref.tom)) {
        pontos += 2;
        motivos.push("Disponível no tom que você prefere (ilustrativo)");
      } else pontos -= 2;
    }
    return { produto, pontos, motivos };
  });

  let validos = resultado.filter((r) => r.pontos > 0 && r.motivos.length > 0);
  // categoria pedida é obrigatória
  if (pref.categoria) validos = validos.filter((r) => r.produto.categoria === pref.categoria);
  // faixa pedida: só a faixa exata; se não houver nada nela, as faixas vizinhas, com aviso
  if (pref.faixa && pref.faixa !== "sem-preferencia") {
    const alvo = ORDEM_FAIXA.indexOf(pref.faixa);
    const exatos = validos.filter((r) => r.produto.faixa === pref.faixa);
    validos = exatos.length
      ? exatos
      : validos
          .filter((r) => Math.abs(ORDEM_FAIXA.indexOf(r.produto.faixa) - alvo) === 1)
          .map((r) => ({ ...r, motivos: [`Fica na faixa vizinha à escolhida (${nomeFaixa(r.produto.faixa)})`, ...r.motivos] }));
  }
  return validos
    .sort((a, b) => b.pontos - a.pontos || Number(!!b.produto.destaque) - Number(!!a.produto.destaque))
    .slice(0, limite);
}

/** Interpreta orçamento escrito livremente: "até 200", "uns 400 reais", "entre 150 e 300", "mais de 600". */
export function interpretarOrcamento(texto: string): Faixa | "sem-preferencia" | undefined {
  const t = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/r\$\s?/g, "")
    .replace(/(\d)\.(\d{3})/g, "$1$2")
    .replace(/(\d+)\s*mil\b/g, (_, n) => String(Number(n) * 1000));
  if (/prefiro nao|nao (quero|sei) (informar|dizer)|sem (limite|orcamento|preferencia)|tanto faz|qualquer valor/.test(t))
    return "sem-preferencia";
  if (/ate 150\b/.test(t)) return "ate-150";
  if (/150 a 300|150 e 300/.test(t)) return "150-300";
  if (/300 a 600|300 e 600/.test(t)) return "300-600";
  if (/acima de 600|mais de 600/.test(t)) return "acima-600";
  const nums = (t.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => Number(n.replace(",", "."))).filter((n) => n >= 20 && n < 100000);
  if (!nums.length) {
    if (/barat|economic|simples/.test(t)) return "ate-150";
    if (/sem economizar|o melhor|especial|caro/.test(t)) return "acima-600";
    return undefined;
  }
  const maior = Math.max(...nums);
  const menor = Math.min(...nums);
  // o teto declarado é o que importa ("entre 100 e 200" → até 200); "acima de X" usa o piso
  const valor = /acima|mais de|a partir|pelo menos|minimo/.test(t) ? menor + 1 : maior;
  if (valor <= 150) return "ate-150";
  if (valor <= 300) return "150-300";
  if (valor <= 600) return "300-600";
  return "acima-600";
}
