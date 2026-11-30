import type { Metadata } from "next";
import { Clock, MapPin, Navigation } from "lucide-react";
import { Botao, CabecalhoPagina, IconeWhatsapp } from "@/components/ui/base";
import { MapaEmbed } from "@/components/contato/MapaEmbed";
import { FormContato } from "@/components/contato/FormContato";
import { linkWhatsapp, loja, mapa } from "@/config/loja";

export const metadata: Metadata = {
  title: "Contato",
  description: "Gabrielly Joias Premium no Shopping Pirâmide, Av. Antônio Lira, 300, loja 209, Tambaú, João Pessoa — PB. Mapa, rota e WhatsApp.",
};

export default function Contato() {
  const e = loja.endereco;
  return (
    <>
      <CabecalhoPagina
        rotulo="Contato"
        titulo={
          <>
            Venha conhecer <span className="italico">de perto.</span>
          </>
        }
        texto="Fale com a equipe pelo WhatsApp, trace a rota até o Shopping Pirâmide ou deixe sua mensagem pronta pelo formulário."
      />
      <section className="container-gj grid gap-10 pb-20 lg:grid-cols-12 lg:gap-14" aria-label="Endereço e mapa">
        <div className="space-y-8 lg:col-span-5">
          <address className="space-y-6 not-italic">
            <p className="flex gap-4">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
              <span className="text-lead">
                <strong className="font-semibold">{e.local}</strong>
                <br />
                {e.rua} · {e.complemento}
                <br />
                {e.bairro}, {e.cidade} — {e.uf}
              </span>
            </p>
            <p className="flex gap-4">
              <IconeWhatsapp className="mt-1 h-5 w-5 shrink-0 text-bronze" />
              <span>
                <a href={linkWhatsapp(`Olá! Estava explorando a demonstração digital da ${loja.nome} e gostaria de falar com a equipe.`)} target="_blank" rel="noopener noreferrer" className="link-fio-fixo text-lead">
                  {loja.whatsappExibicao}
                  <span className="sr-only"> no WhatsApp (abre em nova aba)</span>
                </a>
                <span className="texto-suave mt-1 block text-sm">Número de cadastro público — a confirmar pela loja.</span>
              </span>
            </p>
            <p className="flex gap-4">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-bronze" aria-hidden="true" />
              <span className="texto-suave">
                {loja.horarios ? loja.horarios.map((h) => `${h.dias}: ${h.horas}`).join(" · ") : "Horário de atendimento: confirme com a equipe antes da visita."}
              </span>
            </p>
          </address>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Botao href={mapa.rota} icone={<Navigation className="h-4 w-4" aria-hidden="true" />}>
              Traçar rota
            </Botao>
            <Botao href={mapa.abrir} variante="contorno">
              Abrir no Google Maps
            </Botao>
          </div>
        </div>
        <div className="lg:col-span-7">
          <MapaEmbed className="aspect-[4/3] w-full lg:aspect-[16/11]" />
        </div>
      </section>

      <section aria-labelledby="titulo-form" className="bg-linho py-20 md:py-28">
        <div className="container-gj grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="rotulo mb-6">Mensagem</p>
            <h2 id="titulo-form" className="font-display text-subtitulo font-light">
              Escreva com calma. <span className="italico">Envie quando quiser.</span>
            </h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <FormContato />
          </div>
        </div>
      </section>
    </>
  );
}
