import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/produto/ProductDetail";
import { porId, produtos } from "@/data/catalogo";

export const dynamicParams = false;
export function generateStaticParams() {
  return produtos.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = porId((await params).id);
  if (!p) return {};
  return { title: p.nome, description: `${p.descricao} Peça demonstrativa — consulte a disponibilidade com a equipe.` };
}

export default async function PaginaProduto({ params }: { params: Promise<{ id: string }> }) {
  const p = porId((await params).id);
  if (!p) notFound();
  return <ProductDetail produto={p} />;
}
