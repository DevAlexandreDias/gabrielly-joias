import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Foto } from "@/components/ui/base";
import { categorias, produtos } from "@/data/catalogo";

/** Vitrine editorial das coleções: grade assimétrica, a fotografia é a protagonista. */
const layout = [
  { li: "lg:col-span-7", foto: "aspect-[4/5] lg:aspect-[7/6]" },
  { li: "lg:col-span-5 lg:mt-24", foto: "aspect-[4/5]" },
  { li: "lg:col-span-5 lg:-mt-24", foto: "aspect-[4/5]" },
  { li: "lg:col-span-7", foto: "aspect-[4/5] lg:aspect-[7/6]" },
  { li: "lg:col-span-6", foto: "aspect-[4/5] lg:aspect-[6/5]" },
  { li: "lg:col-span-6 lg:mt-16", foto: "aspect-[4/5] lg:aspect-[6/5]" },
];

export function CollectionShowcase() {
  return (
    <section aria-labelledby="titulo-colecoes" className="secao">
      <div className="container-gj">
        <div className="mb-14 grid gap-6 md:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="rotulo mb-6" data-revelar>
              Coleções
            </p>
            <h2 id="titulo-colecoes" className="font-display text-titulo font-light" data-titulo>
              Escolha pelo gesto, <span className="italico">não pela vitrine.</span>
            </h2>
          </div>
          <p className="texto-suave text-lead lg:col-span-4 lg:col-start-9" data-revelar>
            Anéis, colares, brincos, pulseiras, relógios e presentes — organizados para você encontrar a peça que combina com o momento.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-20">
          {categorias.map((c, i) => {
            const qtd = produtos.filter((p) => p.categoria === c.id).length;
            return (
              <li key={c.id} className={layout[i].li}>
                <Link href={`/colecoes/?categoria=${c.id}`} className="group block">
                  <div className={`relative overflow-hidden ${layout[i].foto}`}>
                    <Foto
                      id={c.foto}
                      sizes="(min-width: 1024px) 58vw, (min-width: 640px) 50vw, 100vw"
                      className="absolute inset-0 h-full w-full"
                      imgClassName="transition-transform duration-[1.8s] ease-[var(--ease-joia)] group-hover:scale-[1.05]"
                      revelar
                      parallax={5}
                    />
                    <span className="selo-demo">Foto ilustrativa</span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-3 border-t border-onix/15 pt-4 sm:mt-5 sm:gap-6 sm:pt-5">
                    <div>
                      <h3 className="font-display text-[clamp(1.55rem,1.2rem+1.6vw,2.8rem)] font-light leading-none">
                        <span className="hidden align-top font-sans text-[0.4em] font-semibold tracking-[0.2em] text-bronze sm:inline">0{i + 1} </span>
                        {c.nome}
                      </h3>
                      <p className="texto-suave mt-2 text-sm sm:text-base">{c.frase}</p>
                    </div>
                    <span className="mt-1 flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-tinta-suave">
                      <span className="sr-only sm:not-sr-only">
                        {qtd} {qtd === 1 ? "peça" : "peças"}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-onix/20 transition group-hover:border-onix group-hover:bg-onix group-hover:text-marfim">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
