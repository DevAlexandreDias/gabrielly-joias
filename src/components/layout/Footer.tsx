import Link from "next/link";
import { Botao, IconeWhatsapp, Logo } from "@/components/ui/base";
import { demo, linkWhatsapp, loja, mapa } from "@/config/loja";
import { categorias } from "@/data/catalogo";
import { fotos } from "@/data/fotos";
import { navegacao } from "@/config/navegacao";

export function Footer() {
  const e = loja.endereco;
  return (
    <footer className="escuro relative overflow-hidden pb-28 lg:pb-12">
      <div aria-hidden="true" className="fio-dourado absolute inset-x-0 top-0" />
      <div className="container-gj pt-20 md:pt-28">
        <div className="grid gap-10 border-b border-marfim/10 pb-16 md:grid-cols-[1.4fr_1fr] md:items-end">
          <p className="font-display text-subtitulo font-light">
            Alguns momentos merecem <span className="italico text-champagne">permanecer para sempre.</span>
          </p>
          <div className="md:justify-self-end">
            <Botao href={linkWhatsapp(`Olá! Estava explorando a demonstração digital da ${loja.nome} e gostaria de falar com a equipe.`)} variante="claro" icone={<IconeWhatsapp />}>
              Falar com a Gabrielly
            </Botao>
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              <Logo rotulo="Gabrielly Joias Premium, página inicial" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-nevoa">{loja.segmento}, no {e.local}, em {e.bairro}.</p>
          </div>
          <nav aria-label="Rodapé">
            <h2 className="mb-5 font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-champagne">Navegação</h2>
            <ul className="space-y-3 text-[0.9375rem]">
              {[{ href: "/", rotulo: "Início" }, ...navegacao].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link-fio text-marfim/85 hover:text-marfim">
                    {n.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="mb-5 font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-champagne">Coleções</h2>
            <ul className="space-y-3 text-[0.9375rem]">
              {categorias.map((c) => (
                <li key={c.id}>
                  <Link href={`/colecoes/?categoria=${c.id}`} className="link-fio text-marfim/85 hover:text-marfim">
                    {c.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <address className="space-y-4 not-italic">
            <h2 className="mb-5 font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.24em] text-champagne">Loja física</h2>
            <p className="text-[0.9375rem] leading-relaxed text-marfim/85">
              {e.local}
              <br />
              {e.rua} · {e.complemento}
              <br />
              {e.bairro}, {e.cidade} — {e.uf}
            </p>
            <p className="flex flex-col gap-2 text-[0.9375rem]">
              <a href={linkWhatsapp(`Olá! Estava explorando a demonstração digital da ${loja.nome} e gostaria de falar com a equipe.`)} target="_blank" rel="noopener noreferrer" className="link-fio inline-flex w-fit items-center gap-2 text-marfim">
                <IconeWhatsapp /> {loja.whatsappExibicao}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              <a href={mapa.rota} target="_blank" rel="noopener noreferrer" className="link-fio w-fit text-marfim/85">
                Traçar rota no Google Maps
              </a>
            </p>
            <p className="text-sm text-nevoa">{loja.horarios ? loja.horarios.map((h) => `${h.dias}: ${h.horas}`).join(" · ") : "Horário de atendimento: confirme com a equipe."}</p>
          </address>
        </div>

        <div className="space-y-3 border-t border-marfim/10 py-8 text-xs leading-relaxed text-nevoa">
          <p>© {new Date().getFullYear()} {loja.nome}. Todos os direitos reservados.</p>
          {demo.ativo && (
            <>
              <p>
                <strong className="font-semibold text-marfim/80">{demo.rotulo}</strong> desenvolvido pela {demo.desenvolvedora}. Produtos, nomes, códigos, acabamentos e faixas de valor são fictícios e servem apenas para demonstração. Disponibilidade, preços, materiais, garantias, pagamento, entrega e trocas devem ser confirmados com a loja. Telefone e endereço vêm de cadastro público e aguardam confirmação.
              </p>
              <p>Favoritos e seleção ficam salvos apenas neste navegador. As conversas com a Gabrielly Concierge não são enviadas nem armazenadas em servidores.</p>
              <p>
                Fotografias demonstrativas (Unsplash):{" "}
                {Object.values(fotos).map((f, i, arr) => (
                  <span key={f.link}>
                    <a href={f.link} target="_blank" rel="noopener noreferrer" className="underline decoration-marfim/20 underline-offset-2 hover:text-marfim">
                      {f.credito}
                    </a>
                    {i < arr.length - 1 ? ", " : "."}
                  </span>
                ))}
              </p>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
