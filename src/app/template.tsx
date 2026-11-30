"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";

/**
 * Transição entre páginas: um véu ônix com fio champagne se recolhe enquanto o conteúdo assenta.
 * (template.tsx é remontado a cada navegação no App Router.)
 * Também leva o foco ao título da nova página — leitores de tela anunciam a troca.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const veu = useRef<HTMLDivElement>(null);
  const conteudo = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const w = window as Window & { __gjNavegou?: boolean };
    const primeiraCarga = !w.__gjNavegou;
    w.__gjNavegou = true;
    if (!primeiraCarga) {
      const h1 = conteudo.current?.querySelector<HTMLElement>("h1");
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        h1.style.outline = "none";
        h1.focus({ preventScroll: true });
      }
    }
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      if (primeiraCarga) {
        gsap.set(veu.current, { autoAlpha: 0 });
        return;
      }
      gsap
        .timeline()
        .fromTo(veu.current, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "expo.inOut" })
        .set(veu.current, { autoAlpha: 0 })
        .fromTo(conteudo.current, { y: 34, autoAlpha: 0.001 }, { y: 0, autoAlpha: 1, duration: 1.1, clearProps: "transform,opacity,visibility" }, 0.22);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(veu.current, { autoAlpha: 0 });
    });
    return () => mm.revert();
  });

  return (
    <>
      <div ref={veu} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[75] bg-onix">
        <div className="fio-dourado absolute inset-x-0 bottom-0" />
      </div>
      <div ref={conteudo}>{children}</div>
    </>
  );
}
