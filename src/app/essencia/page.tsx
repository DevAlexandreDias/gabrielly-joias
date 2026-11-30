import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Botao, Foto, Monograma } from "@/components/ui/base";
import { demo, loja } from "@/config/loja";

export const metadata: Metadata = {
  title: "Nossa essência",
  description: "Há detalhes que se tornam memórias. O olhar da Gabrielly Joias Premium sobre joias, presentes e escolhas com significado.",
};

const atraso = (s: number) => ({ "--atraso": `${s}s` }) as CSSProperties;

const principios = [
  { n: "01", t: "A joia como linguagem", d: "Uma peça pode dizer “eu lembrei de você” sem nenhuma palavra. Por isso, cada escolha começa pela pessoa — e não pela vitrine." },
  { n: "02", t: "O tempo da escolha", d: "Escolher bem pede calma: olhar o brilho, o tom, o tamanho, imaginar a peça no dia a dia. A experiência digital existe para preparar essa conversa." },
  { n: "03", t: "Brilho com intenção", d: "Delicada, clássica ou marcante: a peça certa é a que combina com a essência de quem usa e com o momento que se quer celebrar." },
];

export default function Essencia() {
  return (
    <>
      <section data-hero-escuro className="escuro relative overflow-hidden pb-20 pt-36 md:pb-28 md:pt-48">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-20 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgb(197_164_119/0.14),transparent_65%)]" />
        <div className="container-gj relative">
          <p className="rotulo entra mb-8" style={atraso(0.05)}>
            Nossa essência
          </p>
          <h1 className="font-display font-light leading-[0.95] tracking-[-0.02em] text-[clamp(2.8rem,1rem+6.6vw,7.4rem)]">
            <span className="linha-mascara">
              <span className="entra-linha block" style={atraso(0.15)}>Há detalhes que</span>
            </span>
            <span className="linha-mascara">
              <span className="entra-linha block" style={atraso(0.27)}>
                se tornam <span className="italico text-champagne">memórias.</span>
              </span>
            </span>
          </h1>
          <div className="mt-16 grid gap-6 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Foto id="maosAneis" sizes="(min-width: 768px) 40vw, 100vw" prioridade className="entra-fade aspect-[4/5] w-full" />
              <span className="selo-demo">Foto ilustrativa</span>
            </div>
            <div className="flex flex-col justify-end gap-6 md:col-span-6 md:col-start-7">
              <p className="entra text-lead text-marfim/85" style={atraso(0.5)}>
                Um anel que marca um sim. Um colar escolhido para a mãe. Um brinco que acompanha a primeira formatura. As joias atravessam o tempo porque guardam histórias — e cada história merece a peça certa.
              </p>
              <p className="entra text-nevoa" style={atraso(0.6)}>
                No {loja.endereco.local}, em {loja.endereco.bairro}, a {loja.nome} reúne joias, folheados, acessórios e relógios para esses momentos.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-principios" className="secao">
        <div className="container-gj">
          <h2 id="titulo-principios" className="mb-14 max-w-3xl font-display text-titulo font-light" data-titulo>
            O que guia <span className="italico">cada escolha.</span>
          </h2>
          <ol className="grid gap-px overflow-hidden bg-onix/10 md:grid-cols-3">
            {principios.map((p) => (
              <li key={p.n} className="bg-marfim p-7 md:p-9" data-revelar>
                <p className="font-sans text-xs font-semibold tracking-[0.2em] text-bronze">{p.n}</p>
                <h3 className="mt-6 font-display text-[2rem] leading-tight">{p.t}</h3>
                <p className="texto-suave mt-4 leading-relaxed">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="titulo-historia" className="bg-linho py-20 md:py-28">
        <div className="container-gj grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="relative grid grid-cols-2 gap-4 lg:col-span-6">
            <Foto id="colarMao" sizes="(min-width: 1024px) 25vw, 50vw" revelar className="aspect-[3/4] w-full" />
            <Foto id="bracoDrapeado" sizes="(min-width: 1024px) 25vw, 50vw" revelar className="mt-16 aspect-[3/4] w-full" />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Monograma className="h-14 w-14 text-onix" />
            <h2 id="titulo-historia" className="mt-8 font-display text-subtitulo font-light" data-titulo>
              A história da <span className="italico">Gabrielly.</span>
            </h2>
            {demo.ativo ? (
              <div className="mt-6 border border-dashed border-bronze/50 bg-marfim/60 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bronze">Espaço reservado</p>
                <p className="texto-suave mt-3 leading-relaxed">
                  Aqui entra a história oficial da loja — fundação, trajetória e quem está por trás do atendimento — com textos e fotos enviados pela própria Gabrielly Joias Premium. Nada foi inventado neste protótipo.
                </p>
              </div>
            ) : null}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Botao href="/colecoes/">Explorar a coleção</Botao>
              <Botao href="/contato/" variante="contorno">
                Visitar a loja
              </Botao>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
