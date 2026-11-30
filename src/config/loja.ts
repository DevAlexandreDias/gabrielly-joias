/**
 * CONFIGURAÇÃO DA LOJA — edite aqui antes da publicação oficial.
 * ------------------------------------------------------------
 * Os dados abaixo vieram de cadastro/perfil público e PRECISAM ser confirmados
 * pela Gabrielly Joias Premium. Enquanto `dadosConfirmados` for false,
 * o site mostra o aviso de protótipo e não afirma nada além do cadastro.
 */
export const loja = {
  nome: "Gabrielly Joias Premium",
  segmento: "Joias, folheados, acessórios e relógios",
  dadosConfirmados: false,

  /** WhatsApp no formato internacional, só números (usado no link wa.me). */
  whatsapp: "5583999342086",
  whatsappExibicao: "(83) 99934-2086",

  endereco: {
    local: "Shopping Pirâmide",
    rua: "Av. Antônio Lira, 300",
    complemento: "Loja 209",
    bairro: "Tambaú",
    cidade: "João Pessoa",
    uf: "PB",
  },

  /** Preencher somente com horários confirmados. null = não exibir. */
  horarios: null as null | { dias: string; horas: string }[],
  /** Redes sociais confirmadas (ex.: "https://instagram.com/..."). */
  instagram: null as null | string,
  email: null as null | string,
} as const;

/** Modo de apresentação: avisos de protótipo, produtos marcados como demonstrativos. */
export const demo = {
  ativo: true,
  rotulo: "Protótipo demonstrativo",
  desenvolvedora: "KODEX Technology",
};

const consulta = encodeURIComponent(
  `${loja.endereco.local}, ${loja.endereco.rua}, ${loja.endereco.bairro}, ${loja.endereco.cidade} - ${loja.endereco.uf}`,
);
export const mapa = {
  rota: `https://www.google.com/maps/dir/?api=1&destination=${consulta}`,
  abrir: `https://www.google.com/maps/search/?api=1&query=${consulta}`,
  embed: `https://www.google.com/maps?q=${consulta}&z=16&output=embed`,
};

export const enderecoCompleto = `${loja.endereco.local}, ${loja.endereco.rua}, ${loja.endereco.complemento}, ${loja.endereco.bairro}, ${loja.endereco.cidade} — ${loja.endereco.uf}`;

/** Link wa.me: só abre a conversa com a mensagem pronta; nada é enviado automaticamente. */
export function linkWhatsapp(mensagem: string) {
  return `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}
