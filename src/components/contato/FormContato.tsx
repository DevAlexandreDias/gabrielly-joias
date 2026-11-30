"use client";

import { useId, useState, type FormEvent } from "react";
import { IconeWhatsapp } from "@/components/ui/base";
import { linkWhatsapp, loja } from "@/config/loja";

const ASSUNTOS = ["Dúvida sobre uma peça", "Ajuda para escolher um presente", "Visita à loja", "Outro assunto"];

/**
 * Formulário simples: monta a mensagem e ABRE o WhatsApp com ela pronta.
 * Nada é enviado automaticamente nem armazenado — quem envia é a própria pessoa.
 */
export function FormContato() {
  const id = useId();
  const [nome, setNome] = useState("");
  const [assunto, setAssunto] = useState(ASSUNTOS[0]);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [aberto, setAberto] = useState(false);

  const validar = (v: string) => (v.trim().length < 10 ? "Escreva sua mensagem com pelo menos 10 caracteres." : "");

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const problema = validar(mensagem);
    setErro(problema);
    if (problema) {
      document.getElementById(`${id}-mensagem`)?.focus();
      return;
    }
    const texto = [
      `Olá! Estava explorando a demonstração digital da ${loja.nome}.`,
      nome.trim() ? `Meu nome é ${nome.trim()}.` : "",
      `Assunto: ${assunto}.`,
      mensagem.trim(),
    ]
      .filter(Boolean)
      .join("\n");
    window.open(linkWhatsapp(texto), "_blank", "noopener,noreferrer");
    setAberto(true);
  };

  return (
    <form onSubmit={enviar} noValidate className="space-y-6" aria-describedby={`${id}-aviso`}>
      <div>
        <label htmlFor={`${id}-nome`} className="mb-2 block text-sm font-semibold">
          Seu nome <span className="font-normal text-tinta-suave">(opcional)</span>
        </label>
        <input id={`${id}-nome`} type="text" autoComplete="given-name" maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} className="campo h-12" />
      </div>
      <div>
        <label htmlFor={`${id}-assunto`} className="mb-2 block text-sm font-semibold">
          Assunto
        </label>
        <select id={`${id}-assunto`} value={assunto} onChange={(e) => setAssunto(e.target.value)} className="campo h-12">
          {ASSUNTOS.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-mensagem`} className="mb-2 block text-sm font-semibold">
          Mensagem
        </label>
        <textarea
          id={`${id}-mensagem`}
          rows={5}
          maxLength={800}
          value={mensagem}
          onChange={(e) => {
            setMensagem(e.target.value);
            if (erro) setErro(validar(e.target.value));
          }}
          onBlur={() => mensagem && setErro(validar(mensagem))}
          aria-invalid={!!erro}
          aria-describedby={erro ? `${id}-erro` : `${id}-dica`}
          placeholder="Ex.: Vi o Colar Ponto de Luz no site e gostaria de saber se há algo parecido na loja."
          className="campo min-h-36 resize-y py-3"
        />
        {erro ? (
          <p id={`${id}-erro`} className="mt-2 text-sm font-medium text-erro" role="alert">
            {erro}
          </p>
        ) : (
          <p id={`${id}-dica`} className="mt-2 text-xs text-tinta-suave">
            {mensagem.length}/800 · Não inclua dados sensíveis.
          </p>
        )}
      </div>
      <button type="submit" className="btn btn-escuro w-full sm:w-auto">
        <IconeWhatsapp />
        <span>Abrir mensagem no WhatsApp</span>
        <span className="sr-only"> (abre em nova aba)</span>
      </button>
      <p id={`${id}-aviso`} className="text-xs leading-relaxed text-tinta-suave">
        O botão abre o WhatsApp com a mensagem pronta para {loja.whatsappExibicao}. Nada é enviado automaticamente e nenhum dado fica salvo neste site.
      </p>
      {aberto && (
        <p role="status" className="border-l-2 border-sucesso bg-porcelana px-4 py-3 text-sm">
          Abrimos o WhatsApp em uma nova aba. Revise a mensagem e toque em enviar quando quiser.
        </p>
      )}
    </form>
  );
}
