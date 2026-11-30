# Gabrielly Concierge: como evoluir para um backend ou LLM

Hoje a Concierge é **100% local e determinística** (`src/lib/concierge/motor.ts`). Não chama API, não usa IA e não guarda conversas. Este guia mostra como trocar o motor sem mexer na interface.

## Contrato

A interface do chat (`ConciergeProvider`) só conhece esta interface:

```ts
export interface ProvedorConcierge {
  responder(mensagem: string, estado: Estado): Promise<Resposta>;
}
```

- `Estado`: fluxo atual, etapa, preferências (`destinatario`, `ocasiao`, `estilo`, `faixa`, `categoria`, `tom`), peças já sugeridas e contador de mensagens não entendidas.
- `Resposta`: `texto[]`, `produtos[]` (ids do catálogo + motivo), `opcoes[]` (botões), `acoes[]` (link, WhatsApp, abrir seleção) e o novo `estado`.

Para trocar o motor, passe outro provedor: `<ConciergeProvider provedor={provedorRemoto}>`.

## Opção 1: endpoint próprio (sem LLM)

Útil para ler o **estoque real** de um sistema da loja.

```ts
// src/lib/concierge/remoto.ts
export const provedorRemoto: ProvedorConcierge = {
  async responder(mensagem, estado) {
    const r = await fetch("/api/concierge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensagem: mensagem.slice(0, 300), estado }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return provedorLocal.responder(mensagem, estado); // plano B: motor local
    return validarResposta(await r.json()); // valide com Zod antes de usar
  },
};
```

O site atual é estático (GitHub Pages). Para ter `/api`, publique na Vercel (Route Handler `app/api/concierge/route.ts`) ou crie um serviço à parte (FastAPI, Cloudflare Workers etc.) e libere CORS só para o domínio do site.

## Opção 2: LLM no servidor

Regras obrigatórias:

1. **A chave da API fica só no servidor.** Nunca em `NEXT_PUBLIC_*` nem no navegador.
2. O modelo **não inventa** preço, estoque, garantia ou política. Esses dados vêm de ferramentas (tool use) que consultam fontes oficiais da loja; sem fonte, a resposta é "vou confirmar com a equipe".
3. Saída **estruturada** (JSON com schema), validada no servidor. Ids de produto precisam existir no catálogo.
4. Avise o visitante que as respostas são geradas por IA e podem conter erros. Hoje o texto diz "sem inteligência artificial": atualize esse aviso.
5. Rate limit por IP, `max_tokens` baixo e limite mensal de gastos no provedor.
6. Mensagens do visitante são dados não confiáveis (prompt injection): o modelo não pode enviar mensagens, criar pedidos nem cobrar.
7. LGPD: documente na política de privacidade que as mensagens vão ao provedor, por quanto tempo ficam e se são usadas para treino. Não registre dados pessoais nos logs.
8. Mantenha o **motor local como fallback** e o botão "Continuar com um consultor" sempre visível.

Ferramentas sugeridas para o modelo: `buscar_produtos(filtros)`, `detalhar_produto(id)`, `info_loja(topico)` (só com textos confirmados) e `resumo_para_consultor(pref)`.

## Testes

- O motor local tem 57 testes (`npm test`). Use-os como **evals** de regressão: cada novo provedor precisa passar nos mesmos cenários (5 fluxos, orçamento, honestidade sobre IA, sem informação comercial inventada).
- Testes unitários não chamam a API real: use respostas gravadas.
