"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { MapPin, MessageCircle, Navigation } from "lucide-react";
import { JewelryViewer3D } from "@/components/three/JewelryViewer3D";
import { ProdutoCartao, VisualizacaoRapida } from "@/components/produto/ProdutoCartao";
import { useConcierge } from "@/components/concierge/ConciergeProvider";
import { Botao, Foto, IconeWhatsapp, Monograma } from "@/components/ui/base";
import { destinatarios, ocasioes, porId, produtos, tons, type Produto, type Tom } from "@/data/catalogo";
import { linkProduto, linkWhatsapp } from "@/lib/whatsapp";
import { loja, mapa } from "@/config/loja";

/* ---------------- Introdução ---------------- */
export function Introducao() {
  return (
    <section aria-labelledby="titulo-intro" className="secao relative overflow-hidden">
      <div className="container-gj grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 lg:col-start-2">
          <p className="rotulo mb-7" data-revelar>
            The Art of Brilliance
          </p>
          <h2 id="titulo-intro" className="font-display text-subtitulo font-light" data-titulo>
            Uma joia não precisa chamar atenção para ser lembrada. <span className="italico text-bronze">Basta ser a escolha certa.</span>
          </h2>
        </div>
        <div className="space-y-6 lg:col-span-4 lg:col-start-8" data-revelar>
          <p className="text-lead texto-suave">
            A Gabrielly Joias Premium reúne joias, folheados, acessórios e relógios no {loja.endereco.local}, em {loja.endereco.bairro}. Aqui, a coleção é apresentada para inspirar escolhas com significado.
          </p>
          <p className="texto-suave">
            Este site é uma demonstração: explore as peças ilustrativas, monte uma seleção e converse com a equipe para conhecer o que está disponível na loja.
          </p>
          <Link href="/essencia/" className="link-fio-fixo inline-block text-[0.8125rem] font-semibold uppercase tracking-[0.16em]">
            Conheça nossa essência
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Destaques editoriais ---------------- */
export function DestaquesEditoriais() {
  const [rapida, setRapida] = useState<Produto | null>(null);
  const fechar = useCallback(() => setRapida(null), []);
  const destaques = produtos.filter((p) => p.destaque);
  return (
    <section aria-labelledby="titulo-destaques" className="secao bg-linho">
      <div className="container-gj">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="rotulo mb-6" data-revelar>
              Destaques
            </p>
            <h2 id="titulo-destaques" className="font-display text-titulo font-light" data-titulo>
              Peças com <span className="italico">presença.</span>
            </h2>
          </div>
          <Botao href="/colecoes/" variante="contorno" className="self-start md:self-auto">
            Ver todas as peças
          </Botao>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
          {destaques.map((p, i) => (
            <li key={p.id} className={i % 2 ? "mt-10 lg:mt-24" : ""} data-revelar>
              <ProdutoCartao produto={p} sizes="(min-width: 1024px) 25vw, 50vw" aoVisualizar={setRapida} />
            </li>
          ))}
        </ul>
        <p className="mt-14 max-w-xl text-xs text-tinta-suave">
          Nomes, códigos e faixas de valor são ilustrativos. A disponibilidade real é confirmada pela equipe da loja.
        </p>
      </div>
      <VisualizacaoRapida produto={rapida} aoFechar={fechar} />
    </section>
  );
}

/* ---------------- Experiência de presente ---------------- */
export function ExperienciaPresente() {
  return (
    <section aria-labelledby="titulo-presente" className="escuro relative overflow-hidden">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[60svh] lg:min-h-[44rem]">
          <Foto id="estojo" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full" revelar parallax={6} />
          <span className="selo-demo">Foto ilustrativa</span>
        </div>
        <div className="container-gj flex flex-col justify-center py-20 lg:px-16 lg:py-28 xl:px-24">
          <p className="rotulo mb-7" data-revelar>
            Encontre o presente ideal
          </p>
          <h2 id="titulo-presente" className="font-display text-titulo font-light" data-titulo>
            O presente certo começa <span className="italico text-champagne">pela pessoa.</span>
          </h2>
          <p className="texto-suave mt-7 max-w-md text-lead" data-revelar>
            Cinco perguntas rápidas — para quem, a ocasião, o estilo, a faixa de orçamento e o tipo de peça. No fim, até três sugestões com o motivo de cada escolha.
          </p>
          <div className="mt-9" data-revelar>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-nevoa">Comece pela ocasião</p>
            <ul className="flex flex-wrap gap-2">
              {ocasioes.filter((o) => o.id !== "dia-a-dia").map((o) => (
                <li key={o.id}>
                  <Link href={`/presentes/?ocasiao=${o.id}`} className="chip border-marfim/25 text-marfim hover:border-champagne">
                    {o.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center" data-revelar>
            <Botao href="/presentes/" variante="claro">
              Começar
            </Botao>
            <span className="text-sm text-nevoa">Para {destinatarios.map((d) => d.nome.toLowerCase()).slice(0, 3).join(", ")} e mais.</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Produto 3D interativo ---------------- */
const pedras = [
  { id: "cristal" as const, nome: "Cristal incolor", produto: "anel-solitario-aurora" },
  { id: "azul" as const, nome: "Pedra azul", produto: "anel-noturno" },
];
export function Produto3D() {
  const [tom, setTom] = useState<Tom>("dourado");
  const [pedra, setPedra] = useState<"cristal" | "azul">("cristal");
  const produto = porId(pedras.find((p) => p.id === pedra)!.produto)!;
  const tomValido = produto.acabamentos.includes(tom) ? tom : produto.acabamentos[0];
  return (
    <section id="anel-3d" aria-labelledby="titulo-3d" className="secao overflow-hidden">
      <div className="container-gj grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="relative lg:col-span-7">
          <div className="relative aspect-square overflow-hidden rounded-[2px] bg-porcelana ring-1 ring-onix/5 sm:aspect-[5/4]">
            <JewelryViewer3D
              tema="claro"
              acabamento={tom}
              pedra={pedra}
              fotoAlternativa={pedra === "azul" ? "anelAzul" : "anelContorno"}
              rotulo={`${produto.nome} em 3D, acabamento ${tons[tom].nome}. Use os botões para girar.`}
              className="h-full w-full"
            />
          </div>
          <p className="mt-3 text-xs text-tinta-suave">Modelo 3D ilustrativo criado por código. As cores representam acabamentos, não materiais certificados.</p>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <p className="rotulo mb-6" data-revelar>
            Produto em 3D
          </p>
          <h2 id="titulo-3d" className="font-display text-subtitulo font-light" data-titulo>
            Veja cada ângulo <span className="italico text-bronze">antes de escolher.</span>
          </h2>
          <p className="texto-suave mt-6" data-revelar>
            Arraste para girar, use os controles e experimente acabamentos. Na página da peça, o mesmo visualizador fica ao lado das fotografias.
          </p>
          <fieldset className="mt-8">
            <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.16em]">Acabamento ilustrativo</legend>
            <div role="radiogroup" aria-label="Acabamento ilustrativo" className="flex flex-wrap gap-2">
              {(Object.keys(tons) as Tom[]).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={tomValido === t} disabled={!produto.acabamentos.includes(t)} onClick={() => setTom(t)} className="chip disabled:opacity-35">
                  <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full ring-1 ring-onix/20" style={{ background: tons[t].cor }} />
                  {tons[t].nome}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-6">
            <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.16em]">Pedra</legend>
            <div role="radiogroup" aria-label="Pedra" className="flex flex-wrap gap-2">
              {pedras.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={pedra === p.id} onClick={() => setPedra(p.id)} className="chip">
                  <span aria-hidden="true" className={`h-3.5 w-3.5 rotate-45 ring-1 ring-onix/20 ${p.id === "azul" ? "bg-[#3d5fa8]" : "bg-[linear-gradient(135deg,#fff,#dfe6ee)]"}`} />
                  {p.nome}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-9 border-t border-onix/10 pt-6">
            <p className="font-display text-2xl">{produto.nome}</p>
            <p className="text-xs text-tinta-suave">{produto.codigo} · peça demonstrativa</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Botao href={`/produto/${produto.id}/`} variante="escuro">
                Ver a peça
              </Botao>
              <a href={linkProduto(produto, tomValido)} target="_blank" rel="noopener noreferrer" className="btn btn-contorno">
                <IconeWhatsapp /> <span>Consultar</span>
                <span className="sr-only"> disponibilidade pelo WhatsApp (abre em nova aba)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Atendimento personalizado ---------------- */
export function AtendimentoPersonalizado() {
  const { abrir } = useConcierge();
  return (
    <section aria-labelledby="titulo-atendimento" className="secao bg-linho">
      <div className="container-gj grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="relative lg:col-span-5">
          <Foto id="maosEscuro" sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5] w-full" revelar parallax={5} />
          <span className="selo-demo">Foto ilustrativa</span>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="rotulo mb-6" data-revelar>
            Atendimento personalizado
          </p>
          <h2 id="titulo-atendimento" className="font-display text-titulo font-light" data-titulo>
            Uma conversa antes <span className="italico">da escolha.</span>
          </h2>
          <p className="texto-suave mt-6 max-w-lg text-lead" data-revelar>
            Comece com a Gabrielly Concierge, nossa assistente demonstrativa, e continue com uma pessoa da equipe quando quiser — com o contexto da conversa já resumido.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            <li data-revelar>
              <button type="button" onClick={() => abrir()} className="group flex h-full w-full flex-col items-start gap-5 border border-onix/12 bg-marfim p-6 text-left transition hover:border-bronze">
                <Monograma className="h-12 w-12 text-onix" />
                <span>
                  <span className="block font-display text-2xl">Gabrielly Concierge</span>
                  <span className="texto-suave mt-1 block text-sm">Sugestões por ocasião, estilo e faixa de orçamento. Respostas automáticas, sem IA.</span>
                </span>
                <span className="link-fio-fixo mt-auto text-xs font-semibold uppercase tracking-[0.16em]">Abrir a Concierge</span>
              </button>
            </li>
            <li data-revelar>
              <a
                href={linkWhatsapp(`Olá! Estava explorando a demonstração digital da ${loja.nome} e gostaria de um atendimento personalizado.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col items-start gap-5 border border-onix/12 bg-marfim p-6 transition hover:border-bronze"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-onix text-champagne">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-2xl">Falar com a equipe</span>
                  <span className="texto-suave mt-1 block text-sm">Pelo WhatsApp {loja.whatsappExibicao}. A mensagem abre pronta; você decide se envia.</span>
                </span>
                <span className="link-fio-fixo mt-auto text-xs font-semibold uppercase tracking-[0.16em]">
                  Abrir o WhatsApp<span className="sr-only"> (abre em nova aba)</span>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Visita à loja ---------------- */
export function VisitaLoja() {
  const e = loja.endereco;
  return (
    <section aria-labelledby="titulo-visita" className="secao relative overflow-hidden">
      <div className="container-gj">
        <div className="grid gap-12 border-y border-onix/12 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <p className="rotulo mb-6" data-revelar>
              Visite a loja
            </p>
            <h2 id="titulo-visita" className="font-display text-titulo font-light" data-titulo>
              {`${e.local}, `}
              <span className="italico text-bronze">{`${e.complemento.toLowerCase()}.`}</span>
            </h2>
          </div>
          <div className="space-y-6 lg:col-span-4 lg:col-start-9" data-revelar>
            <p className="flex gap-3 text-lead">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
              <span>
                {e.rua}
                <br />
                {e.bairro}, {e.cidade} — {e.uf}
              </span>
            </p>
            <p className="texto-suave text-sm">Horário de atendimento: confirme com a equipe antes da visita.</p>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Botao href={mapa.rota} variante="escuro" icone={<Navigation className="h-4 w-4" aria-hidden="true" />}>
                Traçar rota
              </Botao>
              <Botao href="/contato/" variante="contorno">
                Ver mapa e contato
              </Botao>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
