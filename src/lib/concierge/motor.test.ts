/**
 * Testes do Gabrielly Concierge — rodar com `npm test`.
 * Simulam conversas reais, com abreviações, sem acento e com erros de digitação.
 */
import { describe, expect, it } from "vitest";
import { porId, produtos } from "@/data/catalogo";
import { interpretarOrcamento, recomendar } from "@/lib/recomendacao";
import { msgConsultor, msgProduto, msgSelecao } from "@/lib/whatsapp";
import { estadoInicial, iniciarComProduto, responder, type Estado, type Resposta } from "./motor";

/** Conversa: envia várias mensagens em sequência, carregando o estado. */
function conversa(...mensagens: string[]) {
  let estado: Estado = estadoInicial();
  const respostas: Resposta[] = [];
  for (const m of mensagens) {
    const r = responder(m, estado);
    respostas.push(r);
    estado = r.estado;
  }
  return { respostas, ultima: respostas[respostas.length - 1], estado };
}
const textoDe = (r: Resposta) => r.texto.join(" ");
const whats = (r: Resposta) => r.acoes?.find((a) => a.tipo === "whatsapp") as { href: string } | undefined;
const decod = (href: string) => decodeURIComponent(href.split("text=")[1] ?? "");

describe("1. Intenção de presente", () => {
  it("reconhece 'presente para minha namorada' e pergunta o estilo dela", () => {
    const { ultima } = conversa("Quero comprar um presente para minha namorada.");
    expect(ultima.intencao).toBe("presente");
    expect(textoDe(ultima)).toContain("Que escolha especial!");
    expect(textoDe(ultima)).toContain("estilo dela");
    expect(ultima.estado.pref.destinatario).toBe("parceira");
    expect(ultima.opcoes?.map((o) => o.rotulo)).toEqual(["Delicado", "Clássico", "Marcante"]);
  });
  it("sem destinatário, pergunta para quem é", () => {
    const { ultima } = conversa("queria um presentinho");
    expect(ultima.estado.etapa).toBe("destinatario");
  });
  it("entende escrita informal: 'presente pra minha mae, algo delicado'", () => {
    const { ultima } = conversa("presente pra minha mae, algo delicado");
    expect(ultima.estado.pref).toMatchObject({ destinatario: "mae", estilo: "delicado" });
    expect(ultima.estado.etapa).toBe("orcamento");
  });
});

describe("2. Categorias e busca", () => {
  it.each([
    ["Explorar anéis", "aneis"],
    ["vcs tem alianca?", "aneis"],
    ["quero um colar", "colares"],
    ["tem argola?", "brincos"],
    ["pulseira dourada", "pulseiras"],
    ["relogio feminino", "relogios"],
  ])("%s → %s", (frase, categoria) => {
    const { ultima } = conversa(frase);
    expect(ultima.estado.pref.categoria).toBe(categoria);
    expect(ultima.produtos?.length).toBeGreaterThan(0);
    for (const p of ultima.produtos!) expect(porId(p.id)!.categoria).toBe(categoria);
  });
  it("'Ver colares e brincos' mostra as duas categorias", () => {
    const { ultima } = conversa("Ver colares e brincos");
    const cats = new Set(ultima.produtos!.map((p) => porId(p.id)!.categoria));
    expect(cats).toEqual(new Set(["colares", "brincos"]));
  });
  it("'joia prateada' e 'joia delicada' viram preferências", () => {
    expect(conversa("joia prateada").estado.pref.tom).toBe("prateado");
    expect(conversa("joia delicada").estado.pref.estilo).toBe("delicado");
  });
  it("encontra uma peça pelo nome", () => {
    const { ultima } = conversa("me fala do anel aurora");
    expect(ultima.intencao).toBe("produto");
    expect(ultima.produtos?.[0].id).toBe("anel-solitario-aurora");
  });
});

describe("3. Orçamento", () => {
  it.each([
    ["Até R$ 150", "ate-150"],
    ["R$ 150 a R$ 300", "150-300"],
    ["R$ 300 a R$ 600", "300-600"],
    ["Acima de R$ 600", "acima-600"],
    ["uns 200 reais", "150-300"],
    ["ate 500", "300-600"],
    ["entre 100 e 200", "150-300"],
    ["mais de 1.000", "acima-600"],
    ["1 mil", "acima-600"],
    ["Prefiro não informar", "sem-preferencia"],
    ["algo baratinho", "ate-150"],
  ])("%s → %s", (texto, faixa) => {
    expect(interpretarOrcamento(texto)).toBe(faixa);
  });
});

describe("4. Estado da conversa e fluxos completos", () => {
  it("FLUXO 1 — presente: destinatário → estilo → orçamento → até 3 sugestões compatíveis", () => {
    const { respostas, ultima } = conversa("Quero comprar um presente para minha namorada.", "Delicado", "R$ 150 a R$ 300");
    expect(textoDe(respostas[1])).toContain("Você tem alguma faixa de orçamento em mente?");
    expect(ultima.intencao).toBe("recomendacao");
    expect(ultima.produtos!.length).toBeGreaterThan(0);
    expect(ultima.produtos!.length).toBeLessThanOrEqual(3);
    for (const { id } of ultima.produtos!) {
      const p = porId(id)!;
      expect(p.faixa).toBe("150-300");
      expect(p.estilos).toContain("delicado");
    }
    expect(ultima.estado.pref).toMatchObject({ destinatario: "parceira", estilo: "delicado", faixa: "150-300" });
  });

  it("FLUXO 2 — busca por categoria com refinamento (tom e estilo) mantendo a categoria", () => {
    const { ultima } = conversa("Explorar anéis", "Prefiro dourado", "Algo marcante");
    expect(ultima.estado.pref).toMatchObject({ categoria: "aneis", tom: "dourado", estilo: "marcante" });
    for (const { id } of ultima.produtos!) expect(porId(id)!.categoria).toBe("aneis");
    expect(ultima.produtos![0].id).toBe("anel-noturno");
  });

  it("FLUXO 3 — por orçamento: faixa → categoria → sugestões", () => {
    const { respostas, ultima } = conversa("Procurar por orçamento", "Até R$ 150", "Brincos");
    expect(respostas[0].estado.etapa).toBe("orcamento");
    expect(respostas[1].estado.etapa).toBe("categoria");
    for (const { id } of ultima.produtos!) {
      expect(porId(id)!.categoria).toBe("brincos");
      expect(porId(id)!.faixa).toBe("ate-150");
    }
  });

  it("FLUXO 4 — loja: endereço → horário, sem perder o presente em andamento", () => {
    const { respostas, ultima } = conversa("quero um presente pra minha amiga", "Onde fica a loja?", "Qual o horário?", "Continuar escolhendo");
    expect(textoDe(respostas[1])).toContain("Shopping Pirâmide, na Avenida Antônio Lira, 300");
    expect(textoDe(respostas[1])).toContain("loja 209");
    expect(respostas[1].acoes?.some((a) => a.tipo === "externo" && a.href.includes("google.com/maps"))).toBe(true);
    expect(textoDe(respostas[2])).toBe("Posso ajudar com a localização, mas recomendo confirmar o horário de atendimento diretamente com a equipe.");
    expect(ultima.estado.pref.destinatario).toBe("amiga");
    expect(ultima.estado.etapa).toBe("estilo");
  });

  it("FLUXO 5 — consultor: mensagem do WhatsApp resume categoria, presente, estilo e orçamento", () => {
    const { ultima } = conversa("quero um colar de presente pra minha namorada", "Delicado", "R$ 150 a R$ 300", "Falar com um atendente");
    const href = whats(ultima)!.href;
    expect(href.startsWith("https://wa.me/5583999342086?text=")).toBe(true);
    const msg = decod(href);
    expect(msg).toContain("Estava explorando a demonstração digital da Gabrielly Joias Premium");
    expect(msg).toContain("colares para presente");
    expect(msg).toContain("estilo delicado");
    expect(msg).toContain("R$ 150 a R$ 300");
  });

  it("'mostrar outras opções' não repete as mesmas peças", () => {
    const a = conversa("Explorar anéis");
    const b = responder("Mostrar outras opções", a.estado);
    const primeiras = a.ultima.produtos!.map((p) => p.id);
    expect(b.produtos!.some((p) => !primeiras.includes(p.id))).toBe(true);
  });

  it("contexto de produto: 'é disponível?' consulta a peça certa", () => {
    const inicio = iniciarComProduto("colar-gota");
    const r = responder("Está disponível?", inicio.estado);
    expect(textoDe(r)).toContain("Este catálogo é demonstrativo.");
    expect(decod(whats(r)!.href)).toContain("Colar Gota");
    expect(decod(whats(r)!.href)).toContain("GJ-CO03");
  });
});

describe("5. Recomendação por regras transparentes", () => {
  it("toda sugestão traz um motivo legível", () => {
    for (const r of recomendar({ destinatario: "mae", ocasiao: "dia-das-maes", estilo: "classico" })) expect(r.motivos.length).toBeGreaterThan(0);
  });
  it("respeita a categoria pedida", () => {
    for (const r of recomendar({ categoria: "relogios" })) expect(r.produto.categoria).toBe("relogios");
  });
  it("sem combinação possível, explica e oferece consultor", () => {
    const { ultima } = conversa("Procurar por orçamento", "Até R$ 150", "Relógios");
    expect(["sem-resultado", "recomendacao"]).toContain(ultima.intencao);
    if (ultima.intencao === "sem-resultado") expect(whats(ultima)).toBeDefined();
  });
});

describe("6. Mensagens não reconhecidas", () => {
  it("responde com educação e varia o texto a cada tentativa", () => {
    const { respostas } = conversa("qual a capital da australia", "asdfgh", "hmmm???");
    const textos = respostas.map(textoDe);
    for (const r of respostas) expect(r.intencao).toBe("nao-entendi");
    expect(new Set(textos).size).toBe(3);
    expect(whats(respostas[2])).toBeDefined();
  });
  it("dentro de uma etapa, repete a pergunta com as opções", () => {
    const { ultima } = conversa("presente para minha namorada", "banana");
    expect(ultima.intencao).toBe("nao-entendi");
    expect(ultima.opcoes?.map((o) => o.rotulo)).toContain("Delicado");
  });
});

describe("7. Reiniciar", () => {
  it("limpa preferências, etapa e sugestões", () => {
    const { ultima } = conversa("presente para minha mae", "Clássico", "Recomeçar");
    expect(ultima.intencao).toBe("reiniciar");
    expect(ultima.estado).toEqual(estadoInicial());
  });
});

describe("8. Não inventa informações comerciais", () => {
  const perguntas = [
    "quanto custa o anel aurora?",
    "parcela em quantas vezes?",
    "aceita pix?",
    "tem em estoque?",
    "é ouro 18k?",
    "é prata 925?",
    "tem garantia?",
    "faz entrega? qual o frete?",
    "posso trocar?",
    "tem promoção?",
    "tem desconto na black friday?",
    "qual o horário de funcionamento?",
    "vcs gravam nome na aliança?",
    "qual o tamanho do aro?",
  ];
  const respostas = perguntas.map((p) => responder(p, estadoInicial()));
  it.each(perguntas.map((p, i) => [p, respostas[i]] as const))("%s → encaminha para a equipe", (_p, r) => {
    expect(r.intencao).not.toBe("nao-entendi");
    expect(r.acoes?.some((a) => a.tipo === "whatsapp") || r.opcoes?.length).toBeTruthy();
  });
  it("nenhuma resposta afirma preço, estoque, promoção, prazo, garantia ou material", () => {
    const proibido = /(custa|por apenas|a partir de) R\$|R\$ ?\d+[,.]\d{2}|em estoque|pronta entrega|\d+ ?x sem juros|frete gr[aá]tis|\d+ ?% de desconto|garantia de \d|ouro 18|prata 925|entregamos em|prazo de \d/i;
    for (const r of respostas) expect(textoDe(r)).not.toMatch(proibido);
  });
  it("respostas exigidas pelo briefing, palavra por palavra", () => {
    const t = (m: string) => textoDe(responder(m, estadoInicial()));
    expect(t("Qual o endereço?")).toContain("Estamos localizados no Shopping Pirâmide, na Avenida Antônio Lira, 300, em Tambaú, João Pessoa. O cadastro público indica a loja 209. Quer abrir a localização no mapa?");
    expect(t("quais as formas de pagamento?")).toBe("As formas de pagamento e condições de parcelamento devem ser confirmadas com a loja. Quer que eu prepare uma mensagem para o atendimento?");
    expect(t("tem disponível?")).toBe("Este catálogo é demonstrativo. A equipe da Gabrielly pode confirmar a disponibilidade da peça que você procura.");
    expect(t("qual a garantia e o material?")).toBe("Essas características precisam ser verificadas para cada produto com a equipe da loja.");
  });
  it("assume que é um protótipo sem IA quando perguntado", () => {
    expect(textoDe(responder("vc é um robô?", estadoInicial()))).toMatch(/não há uma inteligência artificial/);
  });
});

describe("9. WhatsApp", () => {
  const p = porId("anel-solitario-aurora")!;
  it("consulta de produto inclui nome, código e deixa claro que é consulta de disponibilidade", () => {
    const m = msgProduto(p, "rose");
    expect(m).toContain("Anel Solitário Aurora");
    expect(m).toContain("GJ-AN01");
    expect(m).toContain("consultar a disponibilidade");
    expect(m).toContain("rosé");
  });
  it("seleção vira pedido de orçamento com quantidades e códigos", () => {
    const m = msgSelecao([{ produto: p, quantidade: 2 }, { produto: porId("colar-gota")!, quantidade: 1, tom: "prateado" }]);
    expect(m).toContain("solicitar um orçamento");
    expect(m).toContain("2x Anel Solitário Aurora (código GJ-AN01)");
    expect(m).toContain("1x Colar Gota (código GJ-CO03, prateado)");
  });
  it("mensagem do consultor do exemplo do briefing", () => {
    expect(msgConsultor({ categoria: "colares", destinatario: "parceira", estilo: "delicado", faixa: "150-300" })).toBe(
      "Olá! Estava explorando a demonstração digital da Gabrielly Joias Premium e gostaria de consultar opções de colares para presente, para namorada ou esposa. Minha preferência é um estilo delicado e uma faixa de orçamento de R$ 150 a R$ 300.",
    );
  });
});

describe("10. Catálogo", () => {
  it("tem pelo menos 12 produtos demonstrativos completos e com IDs únicos", () => {
    expect(produtos.length).toBeGreaterThanOrEqual(12);
    expect(new Set(produtos.map((p) => p.id)).size).toBe(produtos.length);
    expect(new Set(produtos.map((p) => p.codigo)).size).toBe(produtos.length);
    for (const p of produtos) {
      expect(p.demonstrativo).toBe(true);
      expect(p.fotos.length).toBeGreaterThan(0);
      expect(p.ocasioes.length).toBeGreaterThan(0);
      expect(p.estilos.length).toBeGreaterThan(0);
    }
  });
});
