/** Normalização de português do dia a dia: sem acento, minúsculas, abreviações expandidas. */
const ABREV: Record<string, string> = {
  vc: "voce", vcs: "voces", pq: "porque", q: "que", oq: "o que", tb: "tambem", tbm: "tambem",
  qto: "quanto", qnto: "quanto", qt: "quanto", td: "tudo", blz: "beleza", obg: "obrigado",
  obgd: "obrigado", obgda: "obrigada", vlw: "valeu", zap: "whatsapp", wpp: "whatsapp", whats: "whatsapp",
  msg: "mensagem", end: "endereco", namo: "namorada", mozao: "namorada", mae: "mae", mainha: "mae",
  presentinho: "presente", aneis: "anel", colares: "colar", brincos: "brinco", pulseiras: "pulseira",
  relogios: "relogio", aliancas: "alianca", argolas: "argola", correntes: "corrente", braceletes: "bracelete",
  rs: "reais", conto: "reais", pila: "reais",
};

export function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/r\$/g, " r$ ")
    .replace(/[^a-z0-9$\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((t) => ABREV[t] ?? t)
    .join(" ");
}

export const palavras = (t: string) => t.split(" ").filter(Boolean);

export function distancia(a: string, b: string, limite = 1): number {
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  let ant = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const at = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      menor = Math.min(menor, at[j]);
    }
    if (menor > limite) return limite + 1;
    ant = at;
  }
  return ant[b.length];
}

/** Verdadeiro se algum termo aparece (frase exata ou palavra com tolerância a 1 erro em palavras longas). */
export function contem(texto: string, termos: string[]) {
  const ps = palavras(texto);
  return termos.some((termo) => {
    if (termo.includes(" ")) return ` ${texto} `.includes(` ${termo} `);
    return ps.some((p) => p === termo || (termo.length >= 6 && p.length >= 6 && distancia(p, termo) <= 1));
  });
}
