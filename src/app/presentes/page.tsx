import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoPagina } from "@/components/ui/base";
import { GiftFinder } from "@/components/presentes/GiftFinder";

export const metadata: Metadata = {
  title: "Encontre o presente ideal",
  description: "Cinco perguntas rápidas e até três sugestões de joias, cada uma com o motivo da escolha. Experiência demonstrativa.",
};

export default function Presentes() {
  return (
    <>
      <CabecalhoPagina
        rotulo="Encontre o presente ideal"
        titulo={
          <>
            Um presente que <span className="italico">diz o que você sente.</span>
          </>
        }
        texto="Responda cinco perguntas. Mostramos até três peças demonstrativas, explicamos por que cada uma combina e você continua com um consultor quando quiser."
      />
      <Suspense fallback={<div className="container-gj min-h-[50vh]" aria-busy="true" />}>
        <GiftFinder />
      </Suspense>
    </>
  );
}
