# Gabrielly Joias Premium — The Art of Brilliance

Protótipo de e-commerce conceitual da **Gabrielly Joias Premium** (Shopping Pirâmide, Tambaú, João Pessoa — PB), desenvolvido pela **KODEX Technology**.

> **Protótipo demonstrativo.** Produtos, nomes, códigos, acabamentos e faixas de valor são fictícios. Nenhuma compra ou pagamento é processado. Telefone e endereço vêm de cadastro público e aguardam confirmação da loja.

## O que tem no site

| Página | O que faz |
|---|---|
| **Início** (`/`) | Hero escuro com anel 3D (Three.js), coleções, destaques, experiência de presente, produto 3D interativo (acabamento e pedra), atendimento e visita à loja |
| **Coleções** (`/colecoes/`) | Busca sem acento, filtros por categoria e ocasião, ordenação, favoritos e visualização rápida. Tudo fica na URL (`?categoria=aneis&ocasiao=namoro&q=rose&favoritos=1`) |
| **Produto** (`/produto/<id>/`) | Galeria com lupa e ampliação, modelo 3D (quando existe), acabamentos, favoritos, WhatsApp com nome + código, "Adicionar à seleção", "Perguntar à Concierge" e peças semelhantes |
| **Encontre o presente ideal** (`/presentes/`) | 5 perguntas, até 3 sugestões com justificativa e regras explicadas na própria página |
| **Nossa essência** (`/essencia/`) | Manifesto da marca + espaço reservado para a história oficial |
| **Contato** (`/contato/`) | Endereço, rota, mapa sob demanda e formulário que abre o WhatsApp com a mensagem pronta |
| **Minha seleção** (gaveta) | Adicionar, remover, quantidade e **Solicitar orçamento** pelo WhatsApp |
| **Gabrielly Concierge** (chat) | Assistente local e determinística, sem IA e sem API paga |

## Como rodar

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 57 testes do motor da Concierge e da recomendação
npm run typecheck && npm run lint
npm run build        # gera o site estático em out/
npm run build:pages  # build para GitHub Pages em /gabrielly-joias
```

Requer Node 20+.

## Publicação (GitHub Pages)

1. `npm run build:pages`
2. Publique o conteúdo de `out/` (mais um arquivo `.nojekyll`) na branch `gh-pages`.
3. Em *Settings → Pages*, use a branch `gh-pages`.

Para outro domínio ou caminho, ajuste `NEXT_PUBLIC_BASE_PATH` e `NEXT_PUBLIC_SITE_URL`.
Na publicação oficial, troque `disallow` por `allow` em `src/app/robots.ts` e remova `robots: { index: false }` em `src/app/layout.tsx`.

## Onde editar

| O quê | Arquivo |
|---|---|
| Nome, WhatsApp, endereço, horários, Instagram, e-mail | `src/config/loja.ts` |
| Liga/desliga avisos de protótipo | `demo.ativo` em `src/config/loja.ts` |
| Produtos (nome, código, categoria, ocasiões, estilos, faixa, fotos, 3D) | `src/data/catalogo.ts` |
| Fotografias e créditos | `src/data/fotos.ts` |
| Mensagens prontas do WhatsApp | `src/lib/whatsapp.ts` |
| Regras de recomendação | `src/lib/recomendacao.ts` |
| Intenções e respostas da Concierge | `src/lib/concierge/motor.ts` |
| Cores, tipografia e componentes visuais | `src/app/globals.css` |

## Dados que a loja precisa enviar ou confirmar

- [ ] **WhatsApp oficial** (hoje `(83) 99934-2086`, de cadastro público) e se é o número de atendimento
- [ ] **Endereço** completo e ponto de referência dentro do shopping
- [ ] **Horários** de funcionamento (o site hoje diz "confirme com a equipe")
- [ ] **Logo oficial** em vetor (SVG) e cores da marca (o monograma "G" atual é conceitual)
- [ ] **Instagram**, e-mail e outras redes
- [ ] **Catálogo real**: nome, código, categoria, material e banho, tamanhos, acabamentos e preço ou "sob consulta"
- [ ] **Fotos reais** das peças, fundo neutro, 3 ou mais ângulos (as atuais são do Unsplash, ilustrativas)
- [ ] **Materiais e certificações** (ouro 18k, prata 925, folheado etc.) apenas com comprovação
- [ ] **Garantia**, trocas e devoluções, por escrito
- [ ] **Formas de pagamento** e parcelamento
- [ ] **Entrega**: retirada, envio, prazos e custos
- [ ] **Embalagem de presente**, personalização e gravação, se existirem
- [ ] **História da loja**, fotos do espaço e da equipe (para "Nossa essência")
- [ ] Autorização para usar depoimentos reais de clientes (hoje não há nenhum)
- [ ] Modelos 3D reais das peças (GLB), se quiserem substituir o anel procedural

Até a confirmação, a Concierge responde sobre esses temas de forma genérica e oferece o atendimento humano.

## Componentes

| Componente | Arquivo |
|---|---|
| Navbar | `src/components/layout/Navbar.tsx` |
| Footer | `src/components/layout/Footer.tsx` |
| CartDrawer ("Minha seleção") | `src/components/layout/CartDrawer.tsx` |
| EditorialHero | `src/components/home/EditorialHero.tsx` |
| CollectionShowcase | `src/components/home/CollectionShowcase.tsx` |
| JewelryViewer3D (+ cena procedural) | `src/components/three/JewelryViewer3D.tsx`, `cenaAnel.ts` |
| ProductCatalog, ProductFilters | `src/components/produto/ProductCatalog.tsx` |
| ProductDetail (galeria, zoom, 3D) | `src/components/produto/ProductDetail.tsx` |
| Cartão, visualização rápida, favorito | `src/components/produto/ProdutoCartao.tsx` |
| GiftFinder | `src/components/presentes/GiftFinder.tsx` |
| ConciergeChat, ChatProductSuggestions | `src/components/concierge/ConciergeChat.tsx` |
| ChatIntentEngine | `src/lib/concierge/motor.ts` (+ `texto.ts`) |
| WhatsAppHandoff | `src/lib/whatsapp.ts` |
| Estado de favoritos e seleção | `src/components/estado/LojaProvider.tsx` |

## Gabrielly Concierge

- Roda **inteiramente no navegador**: normalização de texto (acentos, abreviações como "vc" e "qto", plurais, pequenos erros de digitação), mais de 20 intenções, estado da conversa e slots (para quem, estilo, orçamento, categoria).
- Fluxos completos: presente, orçamento, categoria, dúvidas da loja e atendimento humano.
- **Não é IA** e diz isso quando perguntada. Não inventa preço, estoque, garantia ou política.
- O WhatsApp abre com um resumo pronto (`wa.me`); **nada é enviado automaticamente**.
- As conversas não são salvas.
- Para trocar por um backend ou LLM no futuro, veja `docs/concierge-api.md`.

## Privacidade (LGPD)

- `localStorage` guarda **só** ids de produtos favoritos e da seleção (`gj:favoritos`, `gj:selecao`), sem dados pessoais. O rodapé explica isso.
- O formulário de contato não envia nem guarda nada: monta a mensagem e abre o WhatsApp.
- O Google Maps só carrega quando a pessoa clica.
- Não há analytics nem cookies próprios.

## Imagens

Fotografias do [Unsplash](https://unsplash.com/license), uso gratuito, com créditos no rodapé. Foram escolhidas sem logotipos de marcas. Todas aparecem marcadas como "Foto ilustrativa" ou "Demonstrativo". O anel 3D é um modelo procedural criado por código, identificado como ilustrativo.

## Tecnologia

Next.js 15 (App Router, export estático) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger + SplitText · Three.js · Vitest.
Acessibilidade: WCAG 2.2 AA (contraste, foco visível, navegação por teclado, `prefers-reduced-motion`, diálogos com foco preso e Esc).
