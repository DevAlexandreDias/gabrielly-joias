/**
 * GABRIELLY CONCIERGE — ChatIntentEngine (local e determinístico)
 * ------------------------------------------------------------
 * - Não usa LLM nem API paga: regras de intenção + estado da conversa + catálogo local.
 * - Nunca inventa preço, estoque, promoção, prazo, garantia, material ou política:
 *   esses assuntos são sempre encaminhados para a equipe.
 * - Não pede nem guarda dados pessoais.
 * Para trocar por um LLM no futuro, implemente `ProvedorConcierge` (docs/concierge-api.md).
 */
import { linkWhatsapp, loja, mapa } from "@/config/loja";
import {
  categorias,
  destinatarios,
  estilos as listaEstilos,
  faixas,
  ocasioes as listaOcasioes,
  porId,
  produtos,
  semelhantes,
  type Categoria,
  type Destinatario,
  type Estilo,
  type Ocasiao,
  type Produto,
  type Tom,
} from "@/data/catalogo";
import { interpretarOrcamento, recomendar, type Preferencias } from "@/lib/recomendacao";
import { linkConsultor, linkProduto } from "@/lib/whatsapp";
import { contem, normalizar } from "./texto";

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------
export type Fluxo = "livre" | "presente" | "orcamento" | "categoria" | "loja" | "produto";
export type Etapa = "destinatario" | "estilo" | "orcamento" | "categoria";

export type Estado = {
  fluxo: Fluxo;
  etapa?: Etapa;
  pref: Preferencias;
  sugeridos: string[]; // ids já mostrados (para "outras opções" e para o consultor)
  produtoFoco?: string;
  naoEntendidas: number;
};

export type Opcao = { rotulo: string };
export type Acao =
  | { tipo: "link"; rotulo: string; href: string }
  | { tipo: "externo"; rotulo: string; href: string }
  | { tipo: "whatsapp"; rotulo: string; href: string }
  | { tipo: "abrir-selecao"; rotulo: string };

export type Resposta = {
  intencao: string;
  texto: string[];
  produtos?: { id: string; motivo?: string }[];
  opcoes?: Opcao[];
  acoes?: Acao[];
  estado: Estado;
};

export interface ProvedorConcierge {
  responder(mensagem: string, estado: Estado): Promise<Resposta>;
}

export const estadoInicial = (): Estado => ({ fluxo: "livre", pref: {}, sugeridos: [], naoEntendidas: 0 });

export const SAUDACAO =
  "Olá! Seja bem-vindo à Gabrielly Joias Premium. Sou sua assistente virtual demonstrativa. Posso ajudar você a explorar joias, encontrar um presente especial ou entrar em contato com nossa equipe. Como posso ajudar?";

export const OPCOES_INICIAIS: Opcao[] = [
  { rotulo: "Quero escolher um presente" },
  { rotulo: "Explorar anéis" },
  { rotulo: "Ver colares e brincos" },
  { rotulo: "Procurar por orçamento" },
  { rotulo: "Onde fica a loja?" },
  { rotulo: "Falar com um atendente" },
];

// ---------------------------------------------------------------------------
// Vocabulário (termos já normalizados)
// ---------------------------------------------------------------------------
const T = {
  presente: ["presente", "presentear", "presenteando", "surpresa", "lembranca", "mimo", "dar de presente"],
  reiniciar: ["recomecar", "reiniciar", "comecar de novo", "nova conversa", "zerar", "do zero"],
  endereco: ["endereco", "onde fica", "onde voces ficam", "localizacao", "como chego", "como chegar", "mapa", "rota", "shopping", "piramide", "loja fisica", "visitar a loja", "fica onde"],
  horario: ["horario", "horarios", "abre", "fecha", "funciona", "funcionamento", "aberto", "aberta", "sabado", "domingo", "feriado", "que horas"],
  pagamento: ["pagamento", "pagar", "parcela", "parcelar", "parcelamento", "parcelado", "pix", "cartao", "credito", "debito", "boleto", "vezes sem juros", "a vista"],
  preco: ["preco", "precos", "valor", "valores", "quanto custa", "quanto e", "quanto sai", "quanto fica", "custa"],
  disponibilidade: ["disponivel", "disponibilidade", "tem na loja", "estoque", "pronta entrega", "ainda tem"],
  garantia: ["garantia", "certificado", "certificacao", "material", "materiais", "ouro", "prata", "18k", "18 quilates", "925", "banhado", "folheado", "verdadeiro", "verdadeira", "legitimo", "original", "escurece", "alergia", "hipoalergenico", "nickel", "niquel", "procedencia"],
  politicas: ["entrega", "entregam", "frete", "envio", "enviam", "correios", "prazo", "troca", "trocar", "devolucao", "devolver", "reembolso", "delivery"],
  promocao: ["promocao", "promocoes", "desconto", "descontos", "cupom", "oferta", "black friday", "liquidacao"],
  tamanho: ["tamanho", "aro", "numero do anel", "medida", "medir", "ajustar", "ajuste", "comprimento"],
  personalizacao: ["gravar", "gravacao", "personalizar", "personalizado", "personalizada", "nome gravado", "iniciais", "encomenda", "sob medida"],
  atendente: ["atendente", "humano", "pessoa", "consultor", "consultora", "vendedor", "vendedora", "falar com", "whatsapp", "telefone", "contato", "ligar"],
  selecao: ["carrinho", "sacola", "minha selecao", "selecao", "orcamento dos itens", "finalizar", "comprar agora"],
  favoritos: ["favorito", "favoritos", "salvei", "salvar", "coracao"],
  ajuda: ["ajuda", "o que voce faz", "o que voce sabe", "como funciona", "me ajuda", "opcoes", "menu"],
  ia: ["robo", "bot", "chatbot", "inteligencia artificial", "voce e humano", "voce e real", "chatgpt", "ia"],
  agradecimento: ["obrigado", "obrigada", "valeu", "agradeco", "perfeito", "otimo", "adorei", "amei", "show"],
  despedida: ["tchau", "ate mais", "ate logo", "falou", "bye", "boa noite e obrigad"],
  saudacao: ["oi", "ola", "oie", "bom dia", "boa tarde", "boa noite", "opa", "eai", "e ai", "hey", "hello"],
  outras: ["outras opcoes", "outras", "mais opcoes", "mostrar outras", "outra", "ver mais", "mais sugestoes", "nenhuma", "nao gostei"],
  semelhantes: ["semelhante", "semelhantes", "parecido", "parecida", "parecidas", "parecidos", "similar", "similares"],
  ver3d: ["3d", "tres d", "girar", "modelo 3d", "em 3d"],
  orcamentoFluxo: ["procurar por orcamento", "por orcamento", "meu orcamento", "faixa de preco", "faixa de valor", "quanto posso gastar"],
  tanto: ["tanto faz", "qualquer", "qualquer uma", "nao sei", "voce escolhe", "sem preferencia", "pode ser qualquer"],
  sim: ["sim", "quero", "pode", "pode ser", "claro", "isso", "bora", "vamos", "ok", "s"],
};

const CATEGORIAS: Record<Categoria, string[]> = {
  aneis: ["anel", "alianca", "solitario", "anelzinho", "aneis"],
  colares: ["colar", "corrente", "cordao", "gargantilha", "pingente", "choker", "colares"],
  brincos: ["brinco", "argola", "brinquinho", "ear cuff", "brincos"],
  pulseiras: ["pulseira", "bracelete", "pulseirinha", "braceletes"],
  relogios: ["relogio", "relogios"],
  presentes: ["kit", "conjunto", "estojo", "caixa de presente", "presentes"],
};

const ESTILOS: Record<Estilo, string[]> = {
  delicado: ["delicado", "delicada", "fino", "fina", "discreto", "discreta", "minimalista", "simples", "pequeno", "pequena", "sutil", "leve", "basico", "basica"],
  classico: ["classico", "classica", "elegante", "atemporal", "tradicional", "sofisticado", "sofisticada", "chique"],
  marcante: ["marcante", "grande", "chamativo", "chamativa", "ousado", "ousada", "statement", "moderno", "moderna", "diferente", "volumoso", "volumosa", "impactante", "grosso", "grossa"],
};

const TONS: Record<Tom, string[]> = {
  dourado: ["dourado", "dourada", "douradas", "dourados", "ouro", "gold", "amarelo"],
  prateado: ["prateado", "prateada", "prateados", "prata", "silver", "branco"],
  rose: ["rose", "rosado", "rosada", "rose gold", "ouro rose"],
};

const OCASIOES: Record<Ocasiao, string[]> = {
  aniversario: ["aniversario", "niver"],
  namoro: ["dia dos namorados", "namoro", "aniversario de namoro", "romantico", "romantica"],
  casamento: ["casamento", "noivado", "pedido de casamento", "pedir em casamento", "bodas", "noiva"],
  "dia-das-maes": ["dia das maes"],
  formatura: ["formatura", "formou", "graduacao", "conquista"],
  "dia-a-dia": ["dia a dia", "todo dia", "usar sempre", "trabalho", "rotina"],
  festa: ["festa", "evento", "casamento de amiga", "balada", "jantar", "reveillon", "natal"],
};

const DESTINATARIOS: Record<Destinatario, string[]> = {
  parceira: ["namorada", "esposa", "mulher", "noiva", "companheira", "minha amada", "namoradinha", "ela"],
  parceiro: ["namorado", "marido", "noivo", "companheiro", "homem", "ele"],
  mae: ["mae", "minha mae", "sogra", "avo", "vovo"],
  amiga: ["amiga", "irma", "prima", "tia", "colega", "filha", "afilhada", "madrinha"],
  "para-mim": ["para mim", "pra mim", "eu mesma", "eu mesmo", "me dar", "me presentear", "minha propria", "autopresente", "uso pessoal"],
};

/** Termos que identificam produtos pelo nome. */
const NOMES: { id: string; termos: string[] }[] = [
  { id: "anel-solitario-aurora", termos: ["aurora", "solitario aurora"] },
  { id: "alianca-essencia", termos: ["alianca essencia", "essencia"] },
  { id: "anel-contorno", termos: ["contorno", "anel contorno"] },
  { id: "anel-petala-rose", termos: ["petala", "petala rose"] },
  { id: "anel-noturno", termos: ["noturno", "anel noturno"] },
  { id: "colar-ponto-de-luz", termos: ["ponto de luz"] },
  { id: "colar-elo-oval", termos: ["elo oval"] },
  { id: "colar-gota", termos: ["colar gota"] },
  { id: "corrente-escultural", termos: ["corrente escultural"] },
  { id: "brinco-gota-escultural", termos: ["gota escultural", "brinco gota"] },
  { id: "argola-torcida", termos: ["argola torcida", "torcida"] },
  { id: "argola-dupla-prata", termos: ["argola dupla", "dupla prata"] },
  { id: "brinco-flor-rose", termos: ["flor rose", "brinco flor"] },
  { id: "pulseira-elo-fino", termos: ["elo fino"] },
  { id: "pulseira-elos-marcantes", termos: ["elos marcantes"] },
  { id: "bracelete-seda", termos: ["bracelete seda"] },
  { id: "relogio-minimal-champagne", termos: ["minimal champagne", "relogio minimal"] },
  { id: "selecao-presente-dourada", termos: ["selecao presente", "selecao dourada"] },
];

// ---------------------------------------------------------------------------
// Extração de informações da mensagem
// ---------------------------------------------------------------------------
function primeiro<K extends string>(texto: string, mapa: Record<K, string[]>): K | undefined {
  // prioriza a frase mais longa encontrada (ex.: "dia dos namorados" antes de "namoro")
  let melhor: { k: K; tam: number } | undefined;
  for (const [k, termos] of Object.entries(mapa) as [K, string[]][]) {
    for (const termo of termos) {
      if (contem(texto, [termo]) && (!melhor || termo.length > melhor.tam)) melhor = { k, tam: termo.length };
    }
  }
  return melhor?.k;
}

function categoriasCitadas(texto: string): Categoria[] {
  return (Object.keys(CATEGORIAS) as Categoria[]).filter((c) =>
    c === "presentes" ? contem(texto, ["kit", "conjunto", "estojo", "caixa de presente"]) : contem(texto, CATEGORIAS[c]),
  );
}

export function extrair(texto: string) {
  const cats = categoriasCitadas(texto);
  const produto = NOMES.find((n) => contem(texto, n.termos));
  const faixa = interpretarOrcamento(texto);
  return {
    categorias: cats,
    estilo: primeiro(texto, ESTILOS),
    tom: primeiro(texto, TONS),
    ocasiao: primeiro(texto, OCASIOES),
    destinatario: primeiro(texto, DESTINATARIOS),
    faixa,
    produto: produto ? porId(produto.id) : undefined,
  };
}

// ---------------------------------------------------------------------------
// Peças de resposta reutilizáveis
// ---------------------------------------------------------------------------
const opcoesEstilo: Opcao[] = listaEstilos.map((e) => ({ rotulo: e.nome }));
const opcoesFaixa: Opcao[] = [...faixas.map((f) => ({ rotulo: f.nome })), { rotulo: "Prefiro não informar" }];
const opcoesDest: Opcao[] = destinatarios.map((d) => ({ rotulo: d.nome }));
const opcoesCategoria: Opcao[] = [...categorias.filter((c) => c.id !== "presentes").map((c) => ({ rotulo: c.nome })), { rotulo: "Tanto faz" }];

const pronome = (d?: Destinatario) => (d === "parceiro" ? "dele" : d === "para-mim" ? "seu" : d ? "dela" : "da pessoa");

function acaoConsultor(estado: Estado): Acao {
  const vistos = estado.sugeridos.map(porId).filter(Boolean) as Produto[];
  const foco = estado.produtoFoco ? porId(estado.produtoFoco) : undefined;
  const lista = foco ? [foco, ...vistos.filter((v) => v.id !== foco.id)] : vistos;
  return { tipo: "whatsapp", rotulo: "Continuar com um consultor", href: linkConsultor(estado.pref, lista) };
}

function resp(intencao: string, estado: Estado, texto: string[], extra: Partial<Resposta> = {}): Resposta {
  return { intencao, estado, texto, ...extra };
}

function recomendarResposta(estado: Estado, introducao?: string): Resposta {
  const novos = { ...estado, etapa: undefined as Etapa | undefined };
  const evitar = new Set(estado.sugeridos);
  let recs = recomendar(estado.pref, 3, produtos.filter((p) => !evitar.has(p.id)));
  if (!recs.length) recs = recomendar(estado.pref, 3);
  if (!recs.length) {
    return resp(
      "sem-resultado",
      novos,
      [
        "Não encontrei no catálogo demonstrativo uma peça que combine com tudo o que você pediu.",
        "A equipe da Gabrielly pode sugerir opções reais da loja. Quer ajustar a busca ou falar com um consultor?",
      ],
      { opcoes: [{ rotulo: "Mudar orçamento" }, { rotulo: "Mudar estilo" }, { rotulo: "Recomeçar" }], acoes: [acaoConsultor(estado)] },
    );
  }
  novos.sugeridos = [...estado.sugeridos.filter((id) => !recs.some((r) => r.produto.id === id)), ...recs.map((r) => r.produto.id)];
  return resp(
    "recomendacao",
    novos,
    [
      introducao ?? `Com base no que você me contou, separei ${recs.length === 1 ? "uma sugestão" : `${recs.length} sugestões`} do catálogo demonstrativo:`,
      "São peças de demonstração: a equipe da Gabrielly confirma o que está disponível na loja.",
    ],
    {
      produtos: recs.map((r) => ({ id: r.produto.id, motivo: r.motivos[0] })),
      opcoes: [{ rotulo: "Mostrar outras opções" }, { rotulo: "Mudar orçamento" }, { rotulo: "Recomeçar" }],
      acoes: [acaoConsultor(novos)],
    },
  );
}

/** Próxima pergunta do fluxo guiado (ou a recomendação, quando já há informação suficiente). */
function avancar(estado: Estado, prefixo?: string): Resposta {
  const { pref } = estado;
  const comPrefixo = (t: string) => (prefixo ? `${prefixo} ${t}` : t);
  if (estado.fluxo === "presente") {
    if (!pref.destinatario)
      return resp("presente", { ...estado, etapa: "destinatario" }, [comPrefixo("Que ótimo! Para quem é o presente?")], { opcoes: opcoesDest });
    if (!pref.estilo)
      return resp("presente", { ...estado, etapa: "estilo" }, [
        comPrefixo(
          pref.destinatario === "para-mim"
            ? "Que bom presentear a si mesma! Você procura algo delicado, clássico ou marcante?"
            : `Que escolha especial! Posso ajudar a encontrar uma peça que combine com o estilo ${pronome(pref.destinatario)}. Você procura algo delicado, clássico ou marcante?`,
        ),
      ], { opcoes: opcoesEstilo });
    if (!pref.faixa)
      return resp("orcamento", { ...estado, etapa: "orcamento" }, [
        comPrefixo("Perfeito! Você tem alguma faixa de orçamento em mente?"),
        "As faixas representam a sua preferência, e não preços da Gabrielly.",
      ], { opcoes: opcoesFaixa });
    return recomendarResposta(estado);
  }
  if (estado.fluxo === "orcamento") {
    if (!pref.faixa)
      return resp("orcamento", { ...estado, etapa: "orcamento" }, [
        comPrefixo("Claro! Qual faixa de orçamento você prefere?"),
        "As faixas representam a sua preferência, e não preços da Gabrielly.",
      ], { opcoes: opcoesFaixa });
    if (!pref.categoria && estado.etapa !== "categoria")
      return resp("categoria", { ...estado, etapa: "categoria" }, [comPrefixo("Anotado. Que tipo de joia você procura?")], { opcoes: opcoesCategoria });
    return recomendarResposta(estado);
  }
  return recomendarResposta(estado);
}

// ---------------------------------------------------------------------------
// Respostas sobre a loja (sem inventar nada)
// ---------------------------------------------------------------------------
function respostaLoja(intencao: string, estado: Estado): Resposta | undefined {
  const continuar: Opcao[] = estado.fluxo === "presente" || estado.fluxo === "orcamento" ? [{ rotulo: "Continuar escolhendo" }] : [];
  const msg = (t: string) => linkWhatsapp(`Olá! Estava explorando a demonstração digital da ${loja.nome} e ${t}`);
  switch (intencao) {
    case "endereco":
      return resp("endereco", { ...estado }, [
        `Estamos localizados no ${loja.endereco.local}, na Avenida Antônio Lira, 300, em ${loja.endereco.bairro}, ${loja.endereco.cidade}. O cadastro público indica a ${loja.endereco.complemento.toLowerCase()}. Quer abrir a localização no mapa?`,
      ], {
        acoes: [
          { tipo: "externo", rotulo: "Abrir no mapa", href: mapa.abrir },
          { tipo: "externo", rotulo: "Traçar rota", href: mapa.rota },
        ],
        opcoes: [{ rotulo: "Qual o horário?" }, ...continuar],
      });
    case "horario":
      return resp("horario", estado, ["Posso ajudar com a localização, mas recomendo confirmar o horário de atendimento diretamente com a equipe."], {
        acoes: [{ tipo: "whatsapp", rotulo: "Confirmar horário com a equipe", href: msg("gostaria de confirmar o horário de atendimento da loja.") }],
        opcoes: [{ rotulo: "Onde fica a loja?" }, ...continuar],
      });
    case "pagamento":
      return resp("pagamento", estado, ["As formas de pagamento e condições de parcelamento devem ser confirmadas com a loja. Quer que eu prepare uma mensagem para o atendimento?"], {
        acoes: [{ tipo: "whatsapp", rotulo: "Preparar mensagem", href: msg("gostaria de saber as formas de pagamento e condições de parcelamento.") }],
        opcoes: continuar,
      });
    case "preco":
      return resp("preco", estado, [
        "Os valores reais dependem da peça e são informados pela equipe da Gabrielly. No site, os itens e faixas são apenas demonstrativos.",
        "Se quiser, posso sugerir peças dentro de uma faixa que você prefira.",
      ], {
        opcoes: [{ rotulo: "Procurar por orçamento" }, ...continuar],
        acoes: [acaoConsultor(estado)],
      });
    case "disponibilidade":
      return resp("disponibilidade", estado, ["Este catálogo é demonstrativo. A equipe da Gabrielly pode confirmar a disponibilidade da peça que você procura."], {
        acoes: [estado.produtoFoco && porId(estado.produtoFoco)
          ? { tipo: "whatsapp", rotulo: "Consultar disponibilidade", href: linkProduto(porId(estado.produtoFoco)!) }
          : acaoConsultor(estado)],
        opcoes: continuar,
      });
    case "garantia":
      return resp("garantia", estado, ["Essas características precisam ser verificadas para cada produto com a equipe da loja."], {
        acoes: [{ tipo: "whatsapp", rotulo: "Perguntar à equipe", href: msg("gostaria de informações sobre materiais e garantia das peças.") }],
        opcoes: continuar,
      });
    case "politicas":
      return resp("politicas", estado, ["Entregas, prazos, trocas e devoluções seguem as condições da loja. A equipe informa as condições atuais."], {
        acoes: [{ tipo: "whatsapp", rotulo: "Perguntar à equipe", href: msg("gostaria de saber as condições de entrega, troca e devolução.") }],
        opcoes: continuar,
      });
    case "promocao":
      return resp("promocao", estado, ["Não tenho informações sobre promoções. Condições especiais, quando houver, são informadas pela equipe da loja."], {
        acoes: [acaoConsultor(estado)],
        opcoes: continuar,
      });
    case "tamanho":
      return resp("tamanho", estado, ["Tamanho de aro, comprimento e ajustes são confirmados com a equipe, de preferência pessoalmente na loja."], {
        acoes: [{ tipo: "whatsapp", rotulo: "Tirar dúvida de tamanho", href: msg("tenho uma dúvida sobre tamanho e ajustes das peças.") }],
        opcoes: [{ rotulo: "Onde fica a loja?" }, ...continuar],
      });
    case "personalizacao":
      return resp("personalizacao", estado, ["Gravações e personalizações dependem da peça e precisam ser consultadas com a equipe da loja."], {
        acoes: [{ tipo: "whatsapp", rotulo: "Consultar personalização", href: msg("gostaria de saber sobre gravação ou personalização de peças.") }],
        opcoes: continuar,
      });
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Motor principal
// ---------------------------------------------------------------------------
function detectar(texto: string, estado: Estado) {
  const temEtapa = !!estado.etapa;
  const ordem: [string, string[]][] = [
    ["reiniciar", T.reiniciar],
    ["ia", T.ia],
    ["endereco", T.endereco],
    ["horario", T.horario],
    ["pagamento", T.pagamento],
    ["promocao", T.promocao],
    ["politicas", T.politicas],
    ["garantia", T.garantia],
    ["tamanho", T.tamanho],
    ["personalizacao", T.personalizacao],
    ["disponibilidade", T.disponibilidade],
    ["selecao", T.selecao],
    ["favoritos", T.favoritos],
    ["atendente", T.atendente],
    ["orcamentoFluxo", T.orcamentoFluxo],
    ["preco", T.preco],
    ["semelhantes", T.semelhantes],
    ["ver3d", T.ver3d],
    ["outras", T.outras],
    ["presente", T.presente],
    ["ajuda", T.ajuda],
    ["agradecimento", T.agradecimento],
    ["despedida", T.despedida],
    ["saudacao", T.saudacao],
  ];
  for (const [id, termos] of ordem) {
    // dentro de uma etapa, "outra"/"qualquer" etc. podem ser respostas; tratadas adiante
    if (temEtapa && (id === "saudacao" || id === "agradecimento")) continue;
    if (contem(texto, termos)) return id;
  }
  return undefined;
}

export function responder(mensagem: string, estadoAtual: Estado): Resposta {
  const bruto = mensagem.trim().slice(0, 400);
  const texto = normalizar(bruto);
  let estado: Estado = { ...estadoAtual, pref: { ...estadoAtual.pref } };
  if (!texto) return resp("vazio", estado, ["Pode escrever sua dúvida ou escolher uma das opções."], { opcoes: OPCOES_INICIAIS });

  const x = extrair(texto);
  const intencao = detectar(texto, estado);

  // "Continuar escolhendo" retoma o fluxo guiado
  if (contem(texto, ["continuar escolhendo"]) && (estado.fluxo === "presente" || estado.fluxo === "orcamento")) {
    estado.naoEntendidas = 0;
    return avancar(estado);
  }
  if (intencao === "reiniciar" || contem(texto, ["recomecar"])) {
    return resp("reiniciar", estadoInicial(), ["Vamos recomeçar. " + SAUDACAO.replace("Olá! Seja bem-vindo à Gabrielly Joias Premium. ", "")], { opcoes: OPCOES_INICIAIS });
  }

  // assuntos da loja: respondidos sem perder o contexto da conversa
  const loja_ = intencao ? respostaLoja(intencao, estado) : undefined;
  if (loja_ && !(intencao === "garantia" && (x.tom || x.estilo) && estado.etapa)) {
    loja_.estado = { ...loja_.estado, naoEntendidas: 0 };
    return loja_;
  }

  switch (intencao) {
    case "ia":
      return resp("ia", estado, [
        `Sou a Gabrielly Concierge, uma assistente virtual demonstrativa criada pela KODEX Technology.`,
        "Funciono com regras e com o catálogo de demonstração do site: não há uma inteligência artificial nem uma pessoa respondendo aqui. Para falar com a equipe, é só pedir um consultor.",
      ], { opcoes: OPCOES_INICIAIS.slice(0, 4), acoes: [acaoConsultor(estado)] });
    case "atendente":
      if (!x.categorias.length && !x.estilo && !x.faixa)
        return resp("atendente", estado, [
          "Claro! Preparei uma mensagem com o que conversamos para você continuar com um consultor no WhatsApp.",
          "Nada é enviado automaticamente: você revisa o texto antes de enviar.",
        ], { acoes: [acaoConsultor(estado)] });
      break;
    case "selecao":
      return resp("selecao", estado, [
        "Sua seleção fica no ícone de sacola, no topo do site. De lá você revisa as peças e solicita um orçamento pelo WhatsApp.",
        "É uma demonstração: nenhuma compra ou pagamento é processado.",
      ], { acoes: [{ tipo: "abrir-selecao", rotulo: "Abrir minha seleção" }] });
    case "favoritos":
      return resp("favoritos", estado, ["Toque no coração das peças para salvá-las. Seus favoritos ficam só neste navegador e aparecem na página de coleções."], {
        acoes: [{ tipo: "link", rotulo: "Ver meus favoritos", href: "/colecoes/?favoritos=1" }],
      });
    case "ajuda":
      return resp("ajuda", estado, [
        "Posso sugerir presentes com base em quem vai receber, no estilo e na faixa de orçamento, mostrar peças por categoria, explicar onde fica a loja e preparar uma mensagem para a equipe.",
      ], { opcoes: OPCOES_INICIAIS });
    case "agradecimento":
      return resp("agradecimento", estado, ["Imagina! Foi um prazer ajudar. Se quiser, posso mostrar mais peças ou preparar sua mensagem para a equipe."], {
        opcoes: [{ rotulo: "Mostrar outras opções" }, { rotulo: "Falar com um atendente" }],
      });
    case "despedida":
      return resp("despedida", estado, ["Até breve! Quando quiser, a Gabrielly Concierge estará por aqui."]);
  }

  // ----- preenche preferências com o que a mensagem trouxe -----
  const antes = JSON.stringify(estado.pref);
  if (x.categorias.length === 1 && x.categorias[0] !== "presentes") estado.pref.categoria = x.categorias[0];
  if (x.estilo) estado.pref.estilo = x.estilo;
  if (x.tom) estado.pref.tom = x.tom;
  if (x.ocasiao) estado.pref.ocasiao = x.ocasiao;
  if (x.destinatario) estado.pref.destinatario = x.destinatario;
  if (x.faixa && (estado.etapa === "orcamento" || x.faixa !== "sem-preferencia" || intencao === "orcamentoFluxo")) estado.pref.faixa = x.faixa;
  const preencheu = JSON.stringify(estado.pref) !== antes;

  // respostas "tanto faz" dentro de uma etapa
  if (estado.etapa && contem(texto, T.tanto)) {
    if (estado.etapa === "orcamento") estado.pref.faixa = "sem-preferencia";
    if (estado.etapa === "categoria") return recomendarResposta({ ...estado, etapa: undefined });
    if (estado.etapa === "estilo") estado.pref.estilo = undefined;
    estado.etapa = estado.etapa === "estilo" ? undefined : estado.etapa;
    estado.naoEntendidas = 0;
    if (!estado.pref.estilo && estado.fluxo === "presente") {
      return avancar({ ...estado, pref: { ...estado.pref, estilo: "classico" } }, "Sem problema, vou considerar peças clássicas, que agradam a muitos estilos.");
    }
    return avancar(estado);
  }

  // ----- produto citado pelo nome -----
  if (x.produto && !intencao) {
    const p = x.produto;
    estado = { ...estado, produtoFoco: p.id, fluxo: "produto", etapa: undefined, naoEntendidas: 0 };
    return resp("produto", estado, [`${p.nome} (${p.codigo}): ${p.descricao}`, "Peça demonstrativa: a equipe confirma a disponibilidade de opções semelhantes na loja."], {
      produtos: [{ id: p.id }],
      acoes: [
        { tipo: "link", rotulo: "Ver detalhes", href: `/produto/${p.id}/` },
        { tipo: "whatsapp", rotulo: "Consultar disponibilidade", href: linkProduto(p) },
      ],
      opcoes: [{ rotulo: "Ver peças semelhantes" }, ...(p.modelo3d ? [{ rotulo: "Ver em 3D" }] : [])],
    });
  }

  // ----- peças semelhantes / 3D (contexto de produto) -----
  if (intencao === "semelhantes") {
    const base = (estado.produtoFoco && porId(estado.produtoFoco)) || (estado.sugeridos.length ? porId(estado.sugeridos[estado.sugeridos.length - 1]) : undefined);
    if (base) {
      const lista = semelhantes(base, 3);
      estado = { ...estado, sugeridos: [...new Set([...estado.sugeridos, ...lista.map((l) => l.id)])], naoEntendidas: 0 };
      return resp("semelhantes", estado, [`Algumas peças do catálogo demonstrativo com espírito parecido ao ${base.nome}:`], {
        produtos: lista.map((l) => ({ id: l.id, motivo: l.categoria === base.categoria ? "Mesma categoria e estilo próximo" : "Estilo e ocasiões em comum" })),
        acoes: [acaoConsultor(estado)],
      });
    }
  }
  if (intencao === "ver3d") {
    const alvo = (estado.produtoFoco && porId(estado.produtoFoco)?.modelo3d && porId(estado.produtoFoco)) || porId("anel-solitario-aurora")!;
    return resp("ver3d", estado, [`O ${alvo.nome} tem um modelo 3D ilustrativo: dá para girar, trocar o acabamento e observar a pedra de vários ângulos.`], {
      acoes: [{ tipo: "link", rotulo: "Explorar em 3D", href: `/produto/${alvo.id}/#visualizador-3d` }],
    });
  }
  if (intencao === "outras") {
    estado.naoEntendidas = 0;
    return recomendarResposta({ ...estado, etapa: undefined }, "Aqui vão outras sugestões do catálogo demonstrativo:");
  }

  // ----- início de fluxos -----
  if (contem(texto, ["mudar orcamento"])) {
    estado = { ...estado, pref: { ...estado.pref, faixa: undefined }, fluxo: estado.fluxo === "livre" || estado.fluxo === "categoria" ? "orcamento" : estado.fluxo };
    return avancar(estado);
  }
  if (contem(texto, ["mudar estilo"])) {
    estado = { ...estado, pref: { ...estado.pref, estilo: undefined }, fluxo: "presente" };
    return avancar(estado);
  }
  if (intencao === "presente" || (x.destinatario && estado.fluxo !== "presente" && !x.categorias.length)) {
    estado = { ...estado, fluxo: "presente", naoEntendidas: 0, sugeridos: [] };
    return avancar(estado);
  }
  if (intencao === "orcamentoFluxo") {
    estado = { ...estado, fluxo: "orcamento", naoEntendidas: 0, sugeridos: [], pref: { ...estado.pref, faixa: x.faixa && x.faixa !== "sem-preferencia" ? x.faixa : undefined } };
    return avancar(estado);
  }

  // ----- dentro de uma etapa guiada -----
  if (estado.etapa) {
    const etapaOk =
      (estado.etapa === "destinatario" && estado.pref.destinatario) ||
      (estado.etapa === "estilo" && estado.pref.estilo) ||
      (estado.etapa === "orcamento" && estado.pref.faixa) ||
      (estado.etapa === "categoria" && estado.pref.categoria);
    if (etapaOk || preencheu) {
      estado.naoEntendidas = 0;
      if (estado.etapa === "categoria" && estado.pref.categoria) return recomendarResposta({ ...estado, etapa: undefined });
      return avancar({ ...estado, etapa: undefined });
    }
    estado.naoEntendidas += 1;
    const repete = avancar(estado);
    const recuperacao = [
      "Desculpe, não entendi bem. Pode escolher uma das opções abaixo?",
      "Ainda não consegui entender. Se preferir, toque em uma opção ou escreva de outro jeito.",
      "Sem problema! Se ficar mais fácil, um consultor pode te ajudar diretamente.",
    ][Math.min(estado.naoEntendidas - 1, 2)];
    return { ...repete, intencao: "nao-entendi", texto: [recuperacao, ...repete.texto.slice(-1)], acoes: estado.naoEntendidas >= 2 ? [acaoConsultor(estado)] : repete.acoes };
  }

  // ----- categoria ou preferências soltas: mostra peças -----
  if (x.categorias.length || preencheu) {
    const cats = x.categorias.filter((c) => c !== "presentes");
    estado = { ...estado, fluxo: estado.fluxo === "presente" || estado.fluxo === "orcamento" ? estado.fluxo : "categoria", naoEntendidas: 0 };
    if (cats.length > 1) {
      const lista = cats.flatMap((c) => recomendar({ ...estado.pref, categoria: c }, 2));
      estado.sugeridos = lista.map((r) => r.produto.id);
      estado.pref.categoria = undefined;
      return resp("categoria", estado, [`Separei algumas peças de ${cats.map((c) => categorias.find((k) => k.id === c)!.nome.toLowerCase()).join(" e ")} do catálogo demonstrativo:`], {
        produtos: lista.map((r) => ({ id: r.produto.id, motivo: r.motivos[0] })),
        opcoes: [{ rotulo: "Algo delicado" }, { rotulo: "Algo marcante" }, { rotulo: "Procurar por orçamento" }],
        acoes: [{ tipo: "link", rotulo: "Ver toda a coleção", href: "/colecoes/" }, acaoConsultor(estado)],
      });
    }
    if (estado.fluxo === "presente" || estado.fluxo === "orcamento") return avancar(estado, "Anotado!");
    const cat = estado.pref.categoria;
    const r = recomendarResposta(estado, cat ? `Estes são alguns ${categorias.find((k) => k.id === cat)!.nome.toLowerCase()} do catálogo demonstrativo que combinam com o que você procura:` : undefined);
    if (r.intencao === "recomendacao") {
      r.intencao = "categoria";
      r.opcoes = [
        ...(estado.pref.estilo ? [] : [{ rotulo: "Algo delicado" }, { rotulo: "Algo marcante" }]),
        ...(estado.pref.tom ? [] : [{ rotulo: "Prefiro dourado" }, { rotulo: "Prefiro prateado" }]),
        { rotulo: "Procurar por orçamento" },
      ].slice(0, 4);
      r.acoes = [
        ...(cat ? [{ tipo: "link" as const, rotulo: `Ver todos os ${categorias.find((k) => k.id === cat)!.nome.toLowerCase()}`, href: `/colecoes/?categoria=${cat}` }] : []),
        acaoConsultor(r.estado),
      ];
    }
    return r;
  }

  if (intencao === "saudacao") return resp("saudacao", estado, ["Olá! Que bom ter você aqui. Como posso ajudar?"], { opcoes: OPCOES_INICIAIS });
  if (intencao === "preco") return respostaLoja("preco", estado)!;

  // ----- não entendi (mensagens variadas, sem repetir) -----
  estado.naoEntendidas += 1;
  const n = estado.naoEntendidas;
  const textos = [
    ["Desculpe, não entendi muito bem. Posso ajudar a escolher um presente, mostrar joias por categoria ou informar onde fica a loja."],
    ["Ainda não consegui entender. Você pode escrever, por exemplo, “colar delicado para minha mãe” ou “anel até 300 reais”."],
    ["Parece que não estou conseguindo ajudar com isso. Um consultor da Gabrielly pode responder diretamente pelo WhatsApp."],
  ][Math.min(n - 1, 2)];
  return resp("nao-entendi", estado, textos, {
    opcoes: n >= 3 ? [{ rotulo: "Recomeçar" }] : OPCOES_INICIAIS.slice(0, 4),
    acoes: n >= 2 ? [acaoConsultor(estado)] : undefined,
  });
}

/** Começa a conversa a partir de uma página de produto (preserva o contexto da peça). */
export function iniciarComProduto(id: string): Resposta {
  const p = porId(id);
  const estado: Estado = { ...estadoInicial(), fluxo: "produto", produtoFoco: id };
  if (!p) return resp("saudacao", estado, [SAUDACAO], { opcoes: OPCOES_INICIAIS });
  return resp("produto", estado, [
    `Vamos falar sobre o ${p.nome} (${p.codigo})? Posso mostrar peças semelhantes, explicar como consultar a disponibilidade ou preparar uma mensagem para a equipe.`,
  ], {
    opcoes: [{ rotulo: "Ver peças semelhantes" }, { rotulo: "Está disponível?" }, ...(p.modelo3d ? [{ rotulo: "Ver em 3D" }] : []), { rotulo: "Falar com um atendente" }],
  });
}

/** Provedor atual: motor local, sem rede e sem custo. */
export const provedorLocal: ProvedorConcierge = {
  async responder(mensagem, estado) {
    return responder(mensagem, estado);
  },
};

// Opcões úteis para a interface
export { listaOcasioes };
