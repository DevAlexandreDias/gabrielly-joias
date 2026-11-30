import type { Metadata } from "next";
import { Suspense } from "react";
import { CabecalhoPagina } from "@/components/ui/base";
import { ProductCatalog } from "@/components/produto/ProductCatalog";

export const metadata: Metadata = {
  title: "Coleções",
  description: "Anéis, colares, brincos, pulseiras, relógios e presentes — catálogo demonstrativo da Gabrielly Joias Premium com busca, filtros e favoritos.",
};

export default function Colecoes() {
  return (
    <>
      <CabecalhoPagina
        rotulo="Coleções"
        titulo={
          <>
            Todas as <span className="italico">peças.</span>
          </>
        }
        texto="Busque pelo nome ou pelo tipo de peça, filtre por categoria e ocasião, guarde favoritos e monte sua seleção."
      />
      <Suspense fallback={<div className="container-gj min-h-[60vh]" aria-busy="true" />}>
        <ProductCatalog />
      </Suspense>
    </>
  );
}
