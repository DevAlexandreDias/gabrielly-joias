/**
 * FOTOGRAFIAS DEMONSTRATIVAS (Unsplash, licença gratuita).
 * Nenhuma retrata produtos reais da Gabrielly Joias Premium.
 * Foram descartadas fotos com logotipos de marcas e fotos publicadas por outras joalherias.
 * Para usar fotos próprias: coloque o arquivo em /public/fotos e troque `src` por "/fotos/arquivo.jpg".
 */
export type Foto = { src: string; alt: string; credito: string; link: string; foco?: string; proporcao: number };

const u = (id: string) => `https://images.unsplash.com/${id}`;
const f = (id: string, slug: string, credito: string, alt: string, proporcao: number, foco?: string): Foto => ({
  src: u(id),
  alt,
  credito,
  link: `https://unsplash.com/photos/${slug}`,
  proporcao,
  foco,
});

export const fotos = {
  // anéis
  solitarioEscuro: f("photo-1713950920412-97799efdf870", "wOfSP_0MO_g", "Andrey Soldatov", "Anel dourado com pedra clara lapidada sobre fundo escuro", 1.5, "50% 55%"),
  aliancaMadeira: f("photo-1589207212797-cfd546dea0fe", "qUgVvJHS9Dc", "Roman Derrick Okello", "Aliança dourada lisa sobre madeira, com luz lateral", 1.5),
  anelContorno: f("photo-1708222169835-6329be77bee6", "dTwb4yQ7Xmw", "Oscar Ramirez", "Anel dourado vazado de linhas suaves sobre base clara", 0.8),
  anelRose: f("photo-1611955167811-4711904bb9f8", "Pxexdj3Q09g", "Gary Yost", "Anel em tom rosé com pedras claras sobre tecido", 1.5),
  aneisLinho: f("photo-1626122780071-c09d403b8e32", "KTF4MPh6kos", "Jonathan Sanchez", "Anéis dourados espalhados sobre linho cinza", 1.5),
  aneisLencol: f("photo-1731586249471-82bb9b2f769a", "MHh17FqPPDg", "SARA (Unsplash)", "Anéis dourados empilhados sobre lençol branco", 1.5),
  anelAzul: f("photo-1561812350-932aed735105", "_OG-hxrBSUQ", "Kuromi Lu", "Anel dourado com pedra azul retangular cravejado de brilhos", 1.5),
  // colares
  colarUsado: f("photo-1620656798579-1984d9e87df7", "Z0GZrpwcc5Y", "Eric Fung", "Mulher usando colar delicado e anéis, com blusa preta", 1.5, "50% 40%"),
  colarMao: f("photo-1623321673989-830eff0fd59f", "Z0KoI2aysro", "Gabrielle Henderson", "Mão segurando corrente fina com pingente delicado", 0.67),
  colarOval: f("photo-1783541507490-edb026e2a961", "HiGJ04wtX4w", "Paul Lora", "Pingente oval dourado sobre superfície de areia", 1.5),
  colarGota: f("photo-1705326454924-f6777522b030", "QkZgJ7jWzIs", "Atul Mohan", "Colar com pingente em gota exposto em busto claro", 0.75),
  correnteEscura: f("photo-1773929345739-94db8a4ccd0c", "L-rNkUK2SZU", "Andrey Ilkevich", "Corrente dourada de elos marcantes sobre fundo preto", 1.5),
  correnteDetalhe: f("photo-1771734065116-61e16b353ded", "0ziihuUXMcs", "Andrey Ilkevich", "Detalhe dos elos de uma corrente dourada no escuro", 1.5),
  // brincos
  brincoGota: f("photo-1727990865600-91f8cb8b0168", "5S0IV03f0i8", "Diego Castañeda", "Par de brincos dourados em formato de gota sobre fundo claro", 1.5),
  brincoOrelha: f("photo-1671644730555-916aa8d8157f", "s9idT2PQUt4", "Ruan Richard Rodrigues", "Orelha com brinco dourado em gota, cabelo claro ao fundo", 1, "45% 50%"),
  argolaTorcida: f("photo-1617038260897-41a1f14a8ca0", "Ki7TPcA9204", "Nataliya Melnychuk", "Argolas douradas torcidas sobre pedra clara", 1.5),
  argolaPrata: f("photo-1615655114865-4cc1bda5901e", "leFR7Fj3J6I", "Miao Xiang", "Argolas em tom prateado sobre fundo claro", 1.5),
  brincoPena: f("photo-1723802205505-2f88b2227718", "mmvL8xG1l2E", "SARA (Unsplash)", "Brincos dourados torcidos sobre prato claro com pena", 1.5),
  brincoFlor: f("photo-1701777892740-88419a701472", "OExX5suedaA", "Aniket Sharma", "Brincos em tom rosé com detalhe floral sobre fundo branco", 1.5),
  // pulseiras e relógio
  pulseiraPulso: f("photo-1633810543462-77c4a3b13f07", "h_ssRPj8UZo", "Sama Hosseini", "Pulso com pulseira de elos finos dourados", 1.5),
  pulseiraElos: f("photo-1602173574767-37ac01994b2a", "oO0JAOJhquk", "Nataliya Melnychuk", "Pulseira dourada de elos largos sobre papel", 1.5),
  braceletePedras: f("photo-1689367436629-1d288f1e23b6", "O7YCeE_65TE", "Ruan Richard Rodrigues", "Bracelete dourado com pedras em tom âmbar sobre pedra", 1.5),
  braceleteSeda: f("photo-1655707063513-a08dad26440e", "qoGdi3R3ekQ", "Imam Kurniawan", "Bracelete dourado sobre seda branca", 1.5),
  relogioMao: f("photo-1524592094714-0f0654e20314", "xfNeB1stZ_0", "Jaelynn Castillo", "Mão segurando relógio de mostrador branco minimalista e caixa rosé", 1.5),
  // editoriais
  maosEscuro: f("photo-1673131158656-84601f4d00ea", "sZtK0ZNREWk", "Isaline Baslé", "Mãos sobre fundo preto com colar delicado e anéis", 1.5, "50% 45%"),
  bracoEscuro: f("photo-1721103428250-896d83207659", "tuxIYPnfHl4", "PRAHANT STUDIO", "Braço estendido com pulseiras finas sobre fundo preto", 1.5),
  bracoDrapeado: f("photo-1721103428161-7d25616f670a", "bxC7ywxrhcc", "PRAHANT STUDIO", "Braço com pulseira dourada diante de tecido preto drapeado", 1.5),
  maosAneis: f("photo-1777817117580-03b910d1cc7a", "ELddd1HpRwU", "Seljan Salim", "Mãos entrelaçadas com anéis dourados", 1.5),
  maosTrico: f("photo-1724816631990-f8394bf2abb0", "pwwYVa5qfuY", "Caesar Akbar", "Mãos com anéis sobre tricô cor creme", 1.5),
  maoPingente: f("photo-1532039956299-1614b86a6d2f", "wnTPrqKEysI", "Maël Renault", "Mão com anel sobre o peito, com pingente prateado", 1.5),
  // presentes
  estojo: f("photo-1708221269975-cc31682c7fc4", "RpZGLsz_0Vo", "Oscar Ramirez", "Estojo claro com argolas e anéis dourados", 0.8),
  anelEstojo: f("photo-1727726225026-7730bbcd5062", "dEJs6iZYNR0", "Micah & Sammie Chaffin", "Anel com pedra clara em estojo preto aberto", 0.8),
  brincoEstojo: f("photo-1761479258387-9542d09a5f47", "zpkuxXXlNh8", "Jay Openiano", "Brincos dourados pequenos em estojo redondo", 1.5),
} satisfies Record<string, Foto>;

export type FotoId = keyof typeof fotos;

const LARGURAS = [400, 640, 900, 1200, 1600, 2200];

/** src/srcSet otimizados — o Unsplash entrega WebP/AVIF automaticamente. */
export function fontes(foto: Foto, max = 2200) {
  if (!foto.src.startsWith("http")) {
    return { src: (process.env.NEXT_PUBLIC_BASE_PATH || "") + foto.src, srcSet: undefined };
  }
  const ws = LARGURAS.filter((w) => w <= max);
  const url = (w: number) => `${foto.src}?auto=format&fit=crop&q=74&w=${w}`;
  return { src: url(ws[Math.min(2, ws.length - 1)]), srcSet: ws.map((w) => `${url(w)} ${w}w`).join(", ") };
}
