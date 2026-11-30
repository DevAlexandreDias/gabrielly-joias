"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { JewelryViewer3D, type ViewerHandle } from "@/components/three/JewelryViewer3D";
import { Botao } from "@/components/ui/base";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { loja } from "@/config/loja";

const atraso = (s: number) => ({ "--atraso": `${s}s` }) as CSSProperties;

/**
 * Hero editorial escuro: anel 3D procedural (Three.js) + título.
 * Ao rolar, o anel recua e sobe suavemente — a página "abre" para a coleção.
 */
export function EditorialHero() {
  const secao = useRef<HTMLElement>(null);
  const viewer = useRef<ViewerHandle>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        ScrollTrigger.create({
          trigger: secao.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (s) => viewer.current?.progressoScroll(s.progress),
        });
        gsap.to("[data-hero-texto]", {
          yPercent: -18,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: secao.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: secao },
  );

  return (
    <section ref={secao} data-hero-escuro aria-labelledby="titulo-hero" className="escuro relative isolate min-h-[100svh] overflow-hidden">
      {/* brilho ambiente */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-[20%] top-[8%] -z-10 h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgb(197_164_119/0.16),transparent_62%)]" />

      <div className="absolute inset-x-0 top-0 h-[54svh] min-h-[340px] pt-16 sm:h-[58svh] sm:pt-20 lg:inset-y-0 lg:pt-0 lg:left-auto lg:h-full lg:w-[54%] lg:[mask-image:linear-gradient(to_right,transparent,#000_26%)]">
        <JewelryViewer3D
          ref={viewer}
          tema="escuro"
          acabamento="dourado"
          pedra="cristal"
          controles={false}
          fotoAlternativa="solitarioEscuro"
          rotulo="Anel solitário demonstrativo em 3D. Arraste para girar."
          className="h-full w-full"
        />
        {/* transição suave do anel para o texto no celular */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-onix to-transparent lg:hidden" />
      </div>

      <div className="container-gj relative z-10 flex min-h-[100svh] flex-col justify-end pb-14 pt-[max(54svh,340px)] sm:pt-[58svh] lg:pointer-events-none lg:justify-center lg:pb-24 lg:pt-28">
        <div data-hero-texto className="max-w-[40rem] lg:pointer-events-auto">
          <p className="rotulo entra mb-6" style={atraso(0.1)}>
            {loja.endereco.local} · {loja.endereco.bairro}
          </p>
          <h1 id="titulo-hero" className="font-display font-light leading-[0.92] tracking-[-0.02em] text-[clamp(2.9rem,1rem+6vw,7.2rem)]">
            <span className="linha-mascara">
              <span className="entra-linha block" style={atraso(0.2)}>
                Elegância
              </span>
            </span>
            <span className="linha-mascara">
              <span className="entra-linha block" style={atraso(0.32)}>
                que <span className="italico text-champagne">permanece.</span>
              </span>
            </span>
          </h1>
          <p className="entra mt-7 max-w-md text-lead text-marfim/80" style={atraso(0.55)}>
            Peças para expressar sua essência e celebrar o que realmente importa.
          </p>
          <div className="entra mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8" style={atraso(0.7)}>
            <Botao href="/colecoes/" variante="claro">
              Explorar a coleção
            </Botao>
            <Link href="/presentes/" className="link-fio-fixo text-[0.8125rem] font-semibold uppercase tracking-[0.16em] text-marfim">
              Encontre o presente ideal
            </Link>
          </div>
        </div>
      </div>

      <p className="entra-fade pointer-events-none absolute bottom-6 left-[var(--spacing-margem)] z-10 hidden items-center gap-3 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-nevoa lg:flex" style={atraso(1.4)}>
        Anel demonstrativo em 3D · arraste para girar
        <ArrowDown className="h-4 w-4 motion-safe:animate-bounce" aria-hidden="true" />
      </p>
    </section>
  );
}
