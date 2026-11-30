"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, MOTION_OK, MOTION_REDUZIDO } from "@/lib/gsap";

const CORES: Record<string, string> = {
  marfim: "#F6F2EB",
  onix: "#11100F",
  linho: "#ECE6DC",
  porcelana: "#FFFFFF",
};

/**
 * Animações de scroll compartilhadas por todas as páginas, declaradas por atributos:
 *  data-revelar         → surge suavemente (opacidade + deslocamento curto)
 *  data-titulo          → título revelado linha a linha (máscara)
 *  data-revelar-foto    → fotografia revelada por máscara de baixo para cima
 *  data-parallax="6"    → parallax muito sutil na imagem
 *  data-fundo="areia"   → o fundo da página transiciona ao entrar na seção
 *  data-linha-luz       → linha de luz que se desenha conforme o scroll
 * Tudo respeita prefers-reduced-motion.
 */
export function MotionInit() {
  const pathname = usePathname();
  const escopo = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const raiz = document.getElementById("conteudo");
      if (!raiz) return;
      const $ = <T extends Element = HTMLElement>(sel: string) =>
        Array.from(raiz.querySelectorAll<T & Element>(sel)) as T[];

      gsap.set(document.body, { backgroundColor: CORES.marfim });
      const mm = gsap.matchMedia();
      const splits: SplitText[] = [];

      mm.add(MOTION_OK, () => {
        $<HTMLElement>("[data-revelar]").forEach((el) => {
          // só opacidade (não "visibility"): o conteúdo continua acessível a leitores de tela
          gsap.from(el, {
            opacity: 0,
            y: Number(el.dataset.revelar) || 36,
            duration: 1.3,
            delay: Number(el.dataset.atraso) || 0,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        $<HTMLElement>("[data-titulo]").forEach((el) => {
          const split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "linha",
            aria: "none", // só linhas: o texto continua íntegro para leitores de tela
          });
          splits.push(split);
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 1.25,
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          });
        });

        $<HTMLElement>("[data-revelar-foto]").forEach((el) => {
          const img = el.querySelector("img");
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
          tl.fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" },
          );
          if (img && !img.dataset.parallax)
            tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 2, ease: "expo.out" }, 0.1);
        });

        $<HTMLImageElement>("img[data-parallax]").forEach((img) => {
          const forca = Number(img.dataset.parallax) || 6;
          const escala = 1 + (forca * 2.4) / 100; // margem suficiente para o deslocamento nunca mostrar borda
          gsap.fromTo(
            img,
            { yPercent: -forca, scale: escala },
            {
              yPercent: forca,
              scale: escala,
              ease: "none",
              scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        $<SVGPathElement>("[data-linha-luz]").forEach((path) => {
          const comprimento = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: comprimento, strokeDashoffset: comprimento },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: path.closest("[data-linha-gatilho]") ?? path,
                start: "top 75%",
                end: "bottom 60%",
                scrub: 0.8,
              },
            },
          );
        });
      });

      mm.add(MOTION_REDUZIDO, () => {
        $<SVGPathElement>("[data-linha-luz]").forEach((p) => gsap.set(p, { strokeDashoffset: 0 }));
      });

      // transição suave do fundo da página entre seções
      $<HTMLElement>("[data-fundo]").forEach((secao) => {
        const cor = CORES[secao.dataset.fundo || "marfim"] ?? CORES.marfim;
        ScrollTrigger.create({
          trigger: secao,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (self.isActive) gsap.to(document.body, { backgroundColor: cor, duration: 0.9, ease: "power2.out" });
          },
        });
      });

      // fotos e fontes mudam a altura da página: recalcula os gatilhos
      let t: ReturnType<typeof setTimeout>;
      const recalcular = () => {
        clearTimeout(t);
        t = setTimeout(() => ScrollTrigger.refresh(), 150);
      };
      raiz.addEventListener("load", recalcular, true);
      document.fonts?.ready.then(recalcular);

      return () => {
        raiz.removeEventListener("load", recalcular, true);
        clearTimeout(t);
        splits.forEach((s) => s.revert());
        mm.revert();
      };
    },
    { dependencies: [pathname], revertOnUpdate: true, scope: escopo },
  );

  return <div ref={escopo} hidden />;
}
