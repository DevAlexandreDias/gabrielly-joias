import Link from "next/link";
import { Botao } from "@/components/ui/base";

export default function NaoEncontrada() {
  return (
    <section className="escuro flex min-h-[86svh] items-center pt-24" data-hero-escuro>
      <div className="container-gj">
        <p className="rotulo mb-6">Página não encontrada</p>
        <h1 className="font-display text-titulo font-light">
          Esta peça saiu <span className="italico text-champagne">da vitrine.</span>
        </h1>
        <p className="mt-6 max-w-md text-lead text-marfim/80">O endereço pode ter mudado. Que tal continuar pela coleção?</p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Botao href="/colecoes/" variante="claro">
            Explorar a coleção
          </Botao>
          <Link href="/" className="link-fio-fixo text-[0.8125rem] font-semibold uppercase tracking-[0.16em]">
            Voltar ao início
          </Link>
        </div>
      </div>
    </section>
  );
}
