/**
 * CATÁLOGO DEMONSTRATIVO — produtos FICTÍCIOS para a apresentação.
 * ------------------------------------------------------------
 * Não representam peças, preços, materiais, garantias ou disponibilidade
 * reais da Gabrielly Joias Premium. "Acabamento" e "faixa" são ilustrativos.
 * Para usar o catálogo real, substitua este arquivo (mesmo formato).
 */
import type { FotoId } from "./fotos";

export type Categoria = "aneis" | "colares" | "brincos" | "pulseiras" | "relogios" | "presentes";
export type Estilo = "delicado" | "classico" | "marcante";
export type Tom = "dourado" | "prateado" | "rose";
export type Ocasiao = "aniversario" | "namoro" | "casamento" | "dia-das-maes" | "formatura" | "dia-a-dia" | "festa";
export type Destinatario = "parceira" | "parceiro" | "mae" | "amiga" | "para-mim";
export type Faixa = "ate-150" | "150-300" | "300-600" | "acima-600";

export type Produto = {
  id: string;
  codigo: string;
  nome: string;
  categoria: Categoria;
  /** sinônimos usados na busca e no Concierge (ex.: "aliança") */
  tipo: string;
  descricao: string;
  detalhes: string[];
  fotos: FotoId[];
  acabamentos: Tom[];
  estilos: Estilo[];
  ocasioes: Ocasiao[];
  destinatarios: Destinatario[];
  faixa: Faixa;
  modelo3d?: { pedra: "cristal" | "azul" };
  destaque?: boolean;
  demonstrativo: true;
};

export const categorias: { id: Categoria; nome: string; singular: string; foto: FotoId; frase: string }[] = [
  { id: "aneis", nome: "Anéis", singular: "anel", foto: "solitarioEscuro", frase: "Pequenas esculturas para as mãos." },
  { id: "colares", nome: "Colares", singular: "colar", foto: "colarUsado", frase: "Luz que repousa perto do coração." },
  { id: "brincos", nome: "Brincos", singular: "brinco", foto: "brincoOrelha", frase: "O detalhe que emoldura o olhar." },
  { id: "pulseiras", nome: "Pulseiras", singular: "pulseira", foto: "bracoEscuro", frase: "Movimento com brilho próprio." },
  { id: "relogios", nome: "Relógios", singular: "relógio", foto: "relogioMao", frase: "O tempo, com elegância." },
  { id: "presentes", nome: "Presentes", singular: "presente", foto: "estojo", frase: "Para dizer o que as palavras não alcançam." },
];

export const ocasioes: { id: Ocasiao; nome: string }[] = [
  { id: "aniversario", nome: "Aniversário" },
  { id: "namoro", nome: "Namoro" },
  { id: "casamento", nome: "Noivado e casamento" },
  { id: "dia-das-maes", nome: "Dia das Mães" },
  { id: "formatura", nome: "Formatura" },
  { id: "festa", nome: "Festa" },
  { id: "dia-a-dia", nome: "Dia a dia" },
];

export const estilos: { id: Estilo; nome: string; descricao: string }[] = [
  { id: "delicado", nome: "Delicado", descricao: "linhas finas e brilho sutil" },
  { id: "classico", nome: "Clássico", descricao: "formas atemporais" },
  { id: "marcante", nome: "Marcante", descricao: "presença e volume" },
];

export const tons: Record<Tom, { nome: string; cor: string }> = {
  dourado: { nome: "Dourado champagne", cor: "#D2AE78" },
  prateado: { nome: "Prateado", cor: "#C9CBCF" },
  rose: { nome: "Rosé", cor: "#D9A08B" },
};

/** Faixas de PREFERÊNCIA do visitante — não são preços oficiais. */
export const faixas: { id: Faixa; nome: string; min: number; max: number }[] = [
  { id: "ate-150", nome: "Até R$ 150", min: 0, max: 150 },
  { id: "150-300", nome: "R$ 150 a R$ 300", min: 150, max: 300 },
  { id: "300-600", nome: "R$ 300 a R$ 600", min: 300, max: 600 },
  { id: "acima-600", nome: "Acima de R$ 600", min: 600, max: Infinity },
];

export const destinatarios: { id: Destinatario; nome: string }[] = [
  { id: "parceira", nome: "Namorada ou esposa" },
  { id: "parceiro", nome: "Namorado ou marido" },
  { id: "mae", nome: "Mãe" },
  { id: "amiga", nome: "Amiga ou irmã" },
  { id: "para-mim", nome: "Para mim" },
];

const p = (x: Omit<Produto, "demonstrativo">): Produto => ({ ...x, demonstrativo: true });

export const produtos: Produto[] = [
  p({
    id: "anel-solitario-aurora",
    codigo: "GJ-AN01",
    nome: "Anel Solitário Aurora",
    categoria: "aneis",
    tipo: "anel solitário",
    descricao: "Uma pedra translúcida suspensa por garras finas, sobre um aro de linhas limpas. A peça-símbolo da coleção.",
    detalhes: ["Pedra central translúcida (ilustrativa)", "Aro liso de perfil arredondado", "Garras finas que deixam a luz atravessar"],
    fotos: ["solitarioEscuro", "anelEstojo", "maosAneis"],
    acabamentos: ["dourado", "prateado", "rose"],
    estilos: ["classico", "delicado"],
    ocasioes: ["casamento", "namoro", "aniversario"],
    destinatarios: ["parceira", "para-mim"],
    faixa: "acima-600",
    modelo3d: { pedra: "cristal" },
    destaque: true,
  }),
  p({
    id: "alianca-essencia",
    codigo: "GJ-AN02",
    nome: "Aliança Essência",
    categoria: "aneis",
    tipo: "aliança",
    descricao: "Aro liso e polido, de perfil confortável. Para quem acredita que o essencial dispensa excessos.",
    detalhes: ["Aro liso polido", "Perfil interno confortável", "Gravação sob consulta com a equipe"],
    fotos: ["aliancaMadeira", "aneisLinho"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["classico"],
    ocasioes: ["casamento", "namoro"],
    destinatarios: ["parceira", "parceiro", "para-mim"],
    faixa: "300-600",
  }),
  p({
    id: "anel-contorno",
    codigo: "GJ-AN03",
    nome: "Anel Contorno",
    categoria: "aneis",
    tipo: "anel vazado",
    descricao: "Um desenho vazado que acompanha o dedo com leveza. Discreto de longe, surpreendente de perto.",
    detalhes: ["Desenho vazado", "Linha fina e contínua", "Combina com outros anéis"],
    fotos: ["anelContorno", "maosTrico"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["delicado"],
    ocasioes: ["dia-a-dia", "aniversario", "formatura"],
    destinatarios: ["amiga", "para-mim", "parceira"],
    faixa: "150-300",
  }),
  p({
    id: "anel-petala-rose",
    codigo: "GJ-AN04",
    nome: "Anel Pétala Rosé",
    categoria: "aneis",
    tipo: "anel com pedras",
    descricao: "Pequenas pedras claras em composição floral, sobre tom rosé. Romântico sem perder a sofisticação.",
    detalhes: ["Composição floral de pedras claras (ilustrativas)", "Acabamento rosé", "Delicado para uso diário"],
    fotos: ["anelRose", "aneisLencol"],
    acabamentos: ["rose", "dourado"],
    estilos: ["delicado", "classico"],
    ocasioes: ["namoro", "aniversario", "dia-das-maes"],
    destinatarios: ["parceira", "mae", "amiga"],
    faixa: "300-600",
    modelo3d: { pedra: "cristal" },
  }),
  p({
    id: "anel-noturno",
    codigo: "GJ-AN05",
    nome: "Anel Noturno",
    categoria: "aneis",
    tipo: "anel com pedra azul",
    descricao: "Uma pedra de azul profundo emoldurada por brilhos. Para noites que merecem ser lembradas.",
    detalhes: ["Pedra central azul (ilustrativa)", "Moldura de pequenos brilhos", "Presença marcante"],
    fotos: ["anelAzul", "maoPingente"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["marcante"],
    ocasioes: ["festa", "formatura", "aniversario"],
    destinatarios: ["para-mim", "parceira"],
    faixa: "acima-600",
    modelo3d: { pedra: "azul" },
    destaque: true,
  }),
  p({
    id: "colar-ponto-de-luz",
    codigo: "GJ-CO01",
    nome: "Colar Ponto de Luz",
    categoria: "colares",
    tipo: "colar delicado com pingente",
    descricao: "Corrente finíssima com um pequeno pingente que acompanha cada movimento. Um clássico do dia a dia.",
    detalhes: ["Corrente fina", "Pingente pequeno", "Fecho delicado"],
    fotos: ["colarMao", "colarUsado"],
    acabamentos: ["dourado", "prateado", "rose"],
    estilos: ["delicado"],
    ocasioes: ["aniversario", "namoro", "dia-das-maes", "dia-a-dia"],
    destinatarios: ["parceira", "mae", "amiga", "para-mim"],
    faixa: "150-300",
    destaque: true,
  }),
  p({
    id: "colar-elo-oval",
    codigo: "GJ-CO02",
    nome: "Colar Elo Oval",
    categoria: "colares",
    tipo: "colar com pingente oval",
    descricao: "Um pingente oval de linhas esculturais. Moderno, geométrico e surpreendentemente leve.",
    detalhes: ["Pingente oval vazado", "Corrente de elos médios", "Desenho escultural"],
    fotos: ["colarOval", "maosEscuro"],
    acabamentos: ["dourado"],
    estilos: ["marcante", "classico"],
    ocasioes: ["festa", "aniversario", "formatura"],
    destinatarios: ["para-mim", "amiga", "parceira"],
    faixa: "300-600",
  }),
  p({
    id: "colar-gota",
    codigo: "GJ-CO03",
    nome: "Colar Gota",
    categoria: "colares",
    tipo: "colar com pingente em gota",
    descricao: "O pingente em gota desenha uma linha vertical elegante no colo. Feito para ser lembrado.",
    detalhes: ["Pingente em formato de gota", "Corrente média", "Ótimo para decotes em V"],
    fotos: ["colarGota", "maoPingente"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["classico"],
    ocasioes: ["dia-das-maes", "casamento", "festa"],
    destinatarios: ["mae", "parceira", "para-mim"],
    faixa: "300-600",
  }),
  p({
    id: "corrente-escultural",
    codigo: "GJ-CO04",
    nome: "Corrente Escultural",
    categoria: "colares",
    tipo: "corrente grossa",
    descricao: "Elos amplos e polidos com presença de joia contemporânea. Usada sozinha, já diz tudo.",
    detalhes: ["Elos largos polidos", "Fecho reforçado", "Pode ser usada sobreposta"],
    fotos: ["correnteEscura", "correnteDetalhe"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["marcante"],
    ocasioes: ["festa", "formatura", "dia-a-dia"],
    destinatarios: ["para-mim", "parceiro", "amiga"],
    faixa: "300-600",
  }),
  p({
    id: "brinco-gota-escultural",
    codigo: "GJ-BR01",
    nome: "Brinco Gota Escultural",
    categoria: "brincos",
    tipo: "brinco gota",
    descricao: "Volumes arredondados que refletem a luz como metal líquido. Contemporâneo e marcante.",
    detalhes: ["Formato de gota volumosa", "Superfície polida", "Fecho de pressão"],
    fotos: ["brincoGota", "brincoOrelha"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["marcante", "classico"],
    ocasioes: ["festa", "aniversario", "formatura"],
    destinatarios: ["para-mim", "amiga", "parceira"],
    faixa: "150-300",
    destaque: true,
  }),
  p({
    id: "argola-torcida",
    codigo: "GJ-BR02",
    nome: "Argola Torcida",
    categoria: "brincos",
    tipo: "argola",
    descricao: "A argola clássica reinterpretada com uma torção suave que multiplica os reflexos.",
    detalhes: ["Argola média", "Textura torcida", "Leve para uso prolongado"],
    fotos: ["argolaTorcida", "brincoPena"],
    acabamentos: ["dourado"],
    estilos: ["classico", "marcante"],
    ocasioes: ["dia-a-dia", "aniversario", "festa"],
    destinatarios: ["amiga", "mae", "para-mim"],
    faixa: "150-300",
  }),
  p({
    id: "argola-dupla-prata",
    codigo: "GJ-BR03",
    nome: "Argola Dupla Prata",
    categoria: "brincos",
    tipo: "argola prateada",
    descricao: "Duas linhas paralelas em tom prateado. Minimalista, versátil e fácil de combinar.",
    detalhes: ["Tom prateado", "Desenho em linha dupla", "Para todos os dias"],
    fotos: ["argolaPrata"],
    acabamentos: ["prateado"],
    estilos: ["classico", "delicado"],
    ocasioes: ["dia-a-dia", "formatura"],
    destinatarios: ["amiga", "para-mim"],
    faixa: "ate-150",
  }),
  p({
    id: "brinco-flor-rose",
    codigo: "GJ-BR04",
    nome: "Brinco Flor Rosé",
    categoria: "brincos",
    tipo: "brinco delicado",
    descricao: "Pequena flor em tom rosé que balança com leveza. Um presente que fala com delicadeza.",
    detalhes: ["Detalhe floral", "Tom rosé", "Fecho de gancho"],
    fotos: ["brincoFlor", "brincoEstojo"],
    acabamentos: ["rose", "dourado"],
    estilos: ["delicado"],
    ocasioes: ["aniversario", "dia-das-maes", "namoro"],
    destinatarios: ["mae", "amiga", "parceira"],
    faixa: "ate-150",
  }),
  p({
    id: "pulseira-elo-fino",
    codigo: "GJ-PU01",
    nome: "Pulseira Elo Fino",
    categoria: "pulseiras",
    tipo: "pulseira delicada",
    descricao: "Elos finos que desenham uma linha de luz no pulso. Para usar sozinha ou em composição.",
    detalhes: ["Corrente de elos finos", "Fecho delicado", "Combina com relógios"],
    fotos: ["pulseiraPulso", "bracoDrapeado"],
    acabamentos: ["dourado", "prateado", "rose"],
    estilos: ["delicado"],
    ocasioes: ["dia-a-dia", "aniversario", "namoro"],
    destinatarios: ["parceira", "amiga", "mae", "para-mim"],
    faixa: "150-300",
  }),
  p({
    id: "pulseira-elos-marcantes",
    codigo: "GJ-PU02",
    nome: "Pulseira Elos Marcantes",
    categoria: "pulseiras",
    tipo: "pulseira grossa",
    descricao: "Elos amplos e polidos que dão personalidade a qualquer produção. Atitude em forma de joia.",
    detalhes: ["Elos largos", "Brilho intenso", "Fecho reforçado"],
    fotos: ["pulseiraElos", "bracoEscuro"],
    acabamentos: ["dourado", "prateado"],
    estilos: ["marcante"],
    ocasioes: ["festa", "formatura"],
    destinatarios: ["para-mim", "parceiro", "amiga"],
    faixa: "300-600",
  }),
  p({
    id: "bracelete-seda",
    codigo: "GJ-PU03",
    nome: "Bracelete Seda",
    categoria: "pulseiras",
    tipo: "bracelete",
    descricao: "Um aro rígido de superfície acetinada, com detalhe de pedras em tom âmbar. Clássico e escultural.",
    detalhes: ["Aro rígido", "Detalhe de pedras em tom âmbar (ilustrativas)", "Abertura lateral"],
    fotos: ["braceleteSeda", "braceletePedras"],
    acabamentos: ["dourado"],
    estilos: ["classico", "marcante"],
    ocasioes: ["casamento", "festa", "dia-das-maes"],
    destinatarios: ["mae", "parceira", "para-mim"],
    faixa: "300-600",
  }),
  p({
    id: "relogio-minimal-champagne",
    codigo: "GJ-RE01",
    nome: "Relógio Minimal Champagne",
    categoria: "relogios",
    tipo: "relógio",
    descricao: "Mostrador branco limpo, ponteiros finos e caixa em tom rosé. Para quem trata o tempo com delicadeza.",
    detalhes: ["Mostrador branco minimalista", "Pulseira de couro (ilustrativa)", "Caixa em tom rosé"],
    fotos: ["relogioMao"],
    acabamentos: ["rose", "dourado"],
    estilos: ["classico", "delicado"],
    ocasioes: ["formatura", "aniversario", "dia-a-dia"],
    destinatarios: ["parceira", "parceiro", "mae", "para-mim"],
    faixa: "acima-600",
  }),
  p({
    id: "selecao-presente-dourada",
    codigo: "GJ-PR01",
    nome: "Seleção Presente Dourada",
    categoria: "presentes",
    tipo: "conjunto de presente",
    descricao: "Uma composição de argolas e anéis em estojo, pensada para presentear com tudo pronto.",
    detalhes: ["Composição de peças (ilustrativa)", "Estojo para presente", "Montagem sob consulta com a equipe"],
    fotos: ["estojo", "brincoEstojo"],
    acabamentos: ["dourado"],
    estilos: ["classico", "delicado"],
    ocasioes: ["aniversario", "dia-das-maes", "namoro", "formatura"],
    destinatarios: ["mae", "parceira", "amiga"],
    faixa: "300-600",
  }),
];

export const porId = (id: string) => produtos.find((x) => x.id === id);
export const nomeCategoria = (c: Categoria) => categorias.find((x) => x.id === c)!.nome;
export const nomeFaixa = (f: Faixa) => faixas.find((x) => x.id === f)!.nome;
export const nomeOcasiao = (o: Ocasiao) => ocasioes.find((x) => x.id === o)!.nome;

export function semelhantes(produto: Produto, n = 3) {
  return produtos
    .filter((x) => x.id !== produto.id)
    .map((x) => ({
      x,
      pontos:
        (x.categoria === produto.categoria ? 3 : 0) +
        x.estilos.filter((e) => produto.estilos.includes(e)).length * 2 +
        x.ocasioes.filter((o) => produto.ocasioes.includes(o)).length,
    }))
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, n)
    .map((r) => r.x);
}
