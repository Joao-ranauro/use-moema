# use.moema — Landing Page

## Projeto
- **Framework**: Next.js 16.1.6 + React 19 + TypeScript
- **CSS**: Tailwind v4 (sem tailwind.config — tudo definido em `src/app/globals.css` via `@theme inline`)
- **Animações**: GSAP + `@gsap/react` (useGSAP) + Motion (`motion/react`) + Lenis (smooth scroll)
- **Formulário**: react-hook-form + zod (validação wired no lead schema)
- **Notificações**: Resend (email) + Telegram Bot (mensagem instantânea a cada lead)
- **Tracking**: Vercel Web Analytics (`@vercel/analytics`) + Facebook Pixel (`fbevents.js`) + PostHog Cloud US (`posthog-js` — heatmap, session replay, funil do formulário; painel interno em `/admin-lp`)
- **Idioma**: pt-BR
- **Dev**: `npm run dev` → localhost:3000
- **Build**: `npm run build`
- **Publicar**: `/publicar` (envia para a `master` e vai ao ar sozinho — ver "Quem edita e como publica")
- **Screenshot**: `node scripts/screenshot.mjs` → `screenshots/full-page.png` (usa Playwright)
- **Produção**: https://usemoema.com.br

---

## Quem edita e como publica (desde 27.11.26)

- **O dono deste projeto é o Leo** (diretor comercial, GitHub `leocasantos`). Ele decide o que muda na LP
  e publica sozinho. Quem pede a mudança nesta pasta é o dono: o pedido dele já é o OK
- **Como publica**: pede a mudança e digita `/publicar` (`.claude/commands/publicar.md`). O comando salva,
  envia para a `master` e acompanha. **Todo envio para a `master` vai ao ar, sem revisão** de pessoa nem de
  robô. `/publicar desfaz` volta a última
- **Como funciona por baixo**: `.github/workflows/publicar.yml` aciona o gatilho de publicação da Vercel
  (segredo `VERCEL_DEPLOY_HOOK` no GitHub); a Vercel monta o site e põe no ar em 1 a 2 minutos. O
  `vercel.json` tem `git.deploymentEnabled: false` de propósito (a Vercel não publica direto pelo GitHub,
  só pelo gatilho) — não remover
- **Não recolocar conferência que barre a publicação** (teste obrigatório, aprovação, pull request).
  `npm run build` e testes são opcionais: aviso para o dono, nunca impedimento. Se o site não montar na
  Vercel, o antigo continua no ar
- **Não pedir aprovação nem mandar pendência deste projeto ao João.** Só chamar o João se quebrar algo que
  está no nome dele: o repositório (`Joao-ranauro/use-moema`), a conta da Vercel, o domínio, o gatilho, e
  as chaves e senhas (variáveis da Vercel, Supabase, PostHog, Resend, Telegram) — essas continuam só com ele
- As regras de marca, de números (RAG) e de dados abaixo continuam valendo como orientação; o dono pode mudá-las
- **Atenção — a LP capta leads reais**: o formulário grava em `lp_leads` e avisa por e-mail/Telegram. Ao
  mexer no formulário ou em `/api/leads`, testar o envio depois de publicar
- **Nunca enviar ao repositório** `.env.local` nem `exports/` (planilhas de leads) — o repositório é
  PÚBLICO no GitHub; os dois já estão no `.gitignore`

---

## Documento RAG — Fonte de Verdade do Empreendimento

**Caminho**: `./use_moema_rag_master_v1.1.md`

Documento com 30 chunks canônicos. Todas as informações sobre o empreendimento (números, textos, posicionamento) vêm deste arquivo. **Nunca invente dados — consulte o RAG.**

### Índice por Categoria
| Categoria | Chunks | Conteúdo |
|---|---|---|
| Brand/Design | BRD-001~007 | Essência, paleta, liquid glass, tipografia, fotografia, tom de voz, checklist |
| Identidade | ID-001~002 | Carta do fundador, proposta de valor |
| Cliente | CUS-001~002 | Perfil do comprador (investidor 40+), dor central |
| Tese | THS-001 | Por que é melhor: design por experiência + tese por modelo |
| Localização | LOC-001~002 | Narrativa Moema, endereço oficial, 4 distâncias canônicas |
| Projeto | PRJ-001, PRD-001~002 | Ficha técnica (53 un, 14 andares), tipologias 20-56m², unidades-exemplo |
| Amenidades | AMN-001~005 | Tese, rooftop, coworking, bem-estar, praticidade urbana |
| Comercial | COM-001 | Fluxo de pagamento (sinal 7%, complemento 4.5%, mensal 2.9%, intermediárias 6%) |
| Marketing | MRK-001~003 | Posicionamento, provas objetivas, comparativo preço/m² e TIR |
| Vendas | SLS-001~003 | Pitch 20s, 10 mensagens prontas, objeções e respostas |
| Parceiro | PAR-001~002 | Lobie: papel (operador, NÃO centro do pitch) e taxa (12%) |
| Rentabilidade | REN-000~003 | Compliance, cenários base/pessimista/otimista, sensibilidade |
| Legal | LGL-001 | Matrícula 147.561, Alvará 54088-25-SP-ALV |
| Glossário | GLO-001 | Definições financeiras |

### Mapeamento: Seção da LP → Chunks do RAG
| Seção LP | Chunks Relevantes |
|---|---|
| Hero | ID-001, ID-002, BRD-006, MRK-001 |
| Location | LOC-001, LOC-002 |
| Manifesto | ID-001, THS-001, BRD-006, CUS-001, CUS-002 |
| Residences | PRJ-001, PRD-001, PRD-002 |
| Investment | MRK-003, COM-001, REN-000~003, PAR-001~002 |
| Amenities | AMN-001~005 |
| Architecture | BRD-001, BRD-005 |
| Contact | LGL-001, LOC-001 |

### Quando CONSULTAR o RAG
- Alterar qualquer texto/copy de uma seção
- Adicionar ou modificar números (preço, distâncias, yield, unidades)
- Criar claims de marketing ou mensagens de venda
- Decisões de brand (paleta, fotografia, tom de voz)
- Referências legais ou disclaimers

### Quando NÃO CONSULTAR o RAG
- Ajustes de CSS, animações, espaçamentos
- Refatoração de componentes sem mudança de conteúdo
- Layout, responsividade, z-index, overflow
- Configurações Next.js, TypeScript, ESLint
- Performance, lazy loading, build

### Números Canônicos (nunca inventar)
| Dado | Valor Exato |
|---|---|
| Endereço | Alameda dos Anapurus, 1216 — Moema — São Paulo — SP |
| Parque Ibirapuera | 1,8 km |
| Metrô Moema | 900 m |
| Shopping Ibirapuera | 750 m |
| Aeroporto Congonhas | 2,1 km |
| IDH Moema | 0,962 |
| Unidades | 53 |
| Andares | 14 |
| Tipologias | 20 m² a 56 m² |
| Entrega | Dezembro 2027 |
| Preço/m² use.moema | R$ 14.600 |
| Preço/m² mercado | R$ 20.400 |
| TIR estimada | 32% a 44% a.a. (sempre como cenário, nunca garantia) |
| Ticket referência | R$ 546.685 |
| Taxa Lobie | 12% receita operacional líquida |
| Matrícula | 147.561 — 14º Oficial de Registro de Imóveis SP |
| Alvará | 54088-25-SP-ALV |

---

## Arquitetura de Arquivos

```
src/
  instrumentation-client.ts ← init do posthog-js (condicional a NEXT_PUBLIC_POSTHOG_KEY; nunca em iframe)
  proxy.ts            ← auth do painel: protege /api/admin/* com cookie (convenção Next 16, ex-middleware)
  app/
    page.tsx          ← ordena as seções: Hero→Location→Manifesto→Residences→Investment→Amenities (6 seções + InterestModal).
                        `openInterest(origem)` é o handler único dos 5 CTAs (captura no PostHog + abre o modal) e
                        tem guard de iframe — dentro do /admin-lp o modal não abre
    layout.tsx        ← InterVariable font, SmoothScrollProvider, Facebook Pixel, Vercel Analytics, metadata pt-BR
    globals.css       ← todo o design system (cores, tipografia, efeitos, utilidades)
    obrigado/
      page.tsx        ← página pós-lead — dispara fbq("track","Lead") para o Facebook Pixel
    admin-lp/
      page.tsx        ← painel interno (noindex, force-dynamic): cookie válido ? dashboard : login
    api/admin/
      login/route.ts  ← POST senha → cookie httpOnly 30d; DELETE = logout (rate limit 10/min)
      stats/route.ts  ← KPIs via HogQL (ao vivo, visitantes, tempo médio, CTAs, funil) — cache 30s
      heatmap/route.ts← pontos da Heatmaps API do PostHog (click/rageclick/scrolldepth) — cache 60s
  components/
    sections/         ← 8 componentes disponíveis (6 ativas em page.tsx + ArchitectureSection e ContactSection não usadas)
    layout/           ← Header, Footer, MobileMenu
    ui/               ← Button, Counter, GlassCard, RevealText, ParallaxImage
    admin/            ← AdminLogin, AdminDashboard (polling 30s), HeatmapViewer (iframe da LP + canvas de calor)
    providers/        ← SmoothScrollProvider (Lenis + GSAP ScrollTrigger sync)
  lib/
    constants.ts      ← NAV_ITEMS, DISTANCES, AMENITIES, SCARCITY_LABEL, LEGAL_TEXT, ADDRESS
    utils.ts          ← cn() — class name merge
    facebook-pixel.ts ← helper FB Pixel (FB_PIXEL_ID, pageview(), event())
    posthog.ts        ← helper capture() + tipo CtaOrigem (no-op sem key/SSR/iframe)
    posthog-admin.ts  ← server-only: hogql(), heatmapData(), cache TTL in-memory (Personal API Key)
    admin-auth.ts     ← token sha256 da senha (Web Crypto), validação em tempo constante
  fonts/
    InterVariable.woff2
public/
  logos/              ← use-moema-branco.svg, use-moema-preto.svg
  videos/             ← hero.webm
  images/             ← pastas amenities/, architecture/, neighborhood/, residences/ (vazias — usando Unsplash)
```

**Dados locais por seção** (não estão em constants.ts):
- `ResidencesSection`: `TYPOLOGIES` — Studio 20m², Studio Plus 28m², Compacto 38m², Compacto Plus 56m²
- `InvestmentSection`: `PAYMENT_FLOW` — Sinal 7%, Complemento 4.5%, Mensal 2.9%, Intermediárias 6%
- `ArchitectureSection`: `FEATURES` (4 itens) + `GRID_IMAGES` (3 URLs Unsplash)

---

## Design System (globals.css)

### Paleta
- **White** `#FFFFFF` — dominante (60-70%)
- **Black** `#000000` — secundário (20-30%)
- **Steel** `#BCBFCC` — accent (5-10%) + variantes: steel-5, steel-10, steel-12, steel-18, steel-20, steel-40, steel-60
- **Orange CTA** `#FF6B1A` (hover `#E85E0F`) — **EXCEÇÃO ao BRD-002** (aprovada pelo João, 07.08.26).
  É a cor da **ação de conversão**: TODOS os 5 CTAs "Tenho interesse" (Header, MobileMenu, Hero, Localização,
  Amenidades) + o selo "Últimas unidades" do Hero.
  Regras duras:
  - Mora em `:root` **fora** do `@theme inline`, exposto por 2 classes semânticas (`.cta-interesse`,
    `.pill-escassez`) — NÃO promover a token `--color-*`, senão o Tailwind v4 gera `bg-`/`text-`/`border-`
    do laranja para a LP inteira
  - Proibido em texto corrido, títulos, links de navegação, ícones ou bordas de seção. **Laranja = CTA de
    interesse, e só.** Botão novo de interesse usa `.cta-interesse`; nunca reescrever a cor à mão
  - Guarda de auditoria: `grep -rn "FF6B1A" src/ | grep -v globals.css` → **0 linhas**
  - Acessibilidade: branco sobre `#FF6B1A` = **2,85:1** (reprova AA). Exceção consciente, decidida pelo João.
    Se um dia quiser conformidade: texto preto (7,37:1) ou laranja `#C24A00` (4,91:1 com branco)
  - O Header perdeu a variação de estilo do CTA por scroll (era outline branco/preto) — agora é laranja fixo
    nos dois estados; a logo continua alternando branca/preta

### Tipografia (Inter — única fonte)
| Classe | Tamanho (clamp) | Peso | Uso |
|---|---|---|---|
| `.text-display` | 3.5–9rem | 200 | Não usado atualmente |
| `.text-mega` | 5–12rem | 150 | Números grandes (IDH, preço, contadores) |
| `.text-h1` | 2.5–5rem | 250 | Títulos principais de seção |
| `.text-h2` | 1.5–2.25rem | 400 | Subtítulos |
| `.text-h3` | 1.125–1.5rem | 400 | Itens, nomes de tipologia |
| `.text-body` | 0.9375–1.0625rem | 400 | Parágrafos |
| `.text-caption` | 0.6875–0.75rem | 500 | Labels de seção (uppercase, tracking 0.12em) |

### Efeitos e Utilidades
| Classe | Uso |
|---|---|
| `.glass` / `.glass-strong` / `.glass-dark` | Painéis frosted-glass (blur + border steel) |
| `.noise` / `.noise-strong` | Textura SVG fractalNoise (4% / 8% opacity) |
| `.rule` / `.rule-dark` | Linhas divisórias 1px (gradiente steel / white) |
| `.btn-mask` | Efeito clip-path fill no hover de botões |
| `.hover-underline` | Underline que aparece com scaleX no hover |
| `.scroll-indicator` | Animação CSS bounce para indicador de scroll |
| `.cta-interesse` | Botão laranja de conversão — usado nos 5 CTAs "Tenho interesse" (ver Paleta) |
| `.pill-escassez` / `.pill-escassez-dot` | Selo "Últimas unidades" (laranja translúcido + blur) |

### Easing
- `--ease-out-expo`: `cubic-bezier(0.16, 1, 0.3, 1)`
- `--ease-out-quart`: `cubic-bezier(0.25, 1, 0.5, 1)`

---

## Padrões de Código

### Layout
- Container: `max-w-[1400px] mx-auto px-6 md:px-12`
- Grid: `lg:grid-cols-12` com divisões típicas: 5+7, 6+6, 7+5, 8+4
- Breakpoints: apenas `md:` (768px) e `lg:` (1024px)

### Seções
- Toda seção é `"use client"` com `useRef` + `useGSAP({ scope: sectionRef })`
- Label padrão: `<p className="text-caption text-black/25">` acima de `<h2 className="text-h1">`
- ScrollTrigger padrão: `toggleActions: "play none none none"` (anima uma vez)
- Seções escuras (Investment, Footer): fundo preto, `.noise-strong`, `.rule-dark`

### Animações
- **GSAP**: scroll-driven, scrub, pin, stagger, counters. Sempre com `scope` para isolar
- **Motion**: `whileHover`, `whileInView`, `AnimatePresence` (mount/unmount)
- **Lenis**: smooth scroll global, synced com GSAP via `SmoothScrollProvider`

### Header
- Fixo `z-50`, transparente com logo branca no topo, `.glass-strong` com logo preta ao scrollar (>80px)
- CTA "Tenho interesse" usa `.cta-interesse` (laranja) nos dois estados — não volta a ser outline
- Nav desktop: `lg:` — items com `.hover-underline`
- Mobile: hamburger → `MobileMenu` (overlay fullscreen, AnimatePresence)

---

## Regras de Brand (resumo — detalhes no RAG)

### Tom de Voz
- Frases curtas e assertivas. Confiante sem arrogância
- Usar "sofisticado" — nunca "luxo"
- Ser específico, não genérico. Clareza vence adjetivos
- Dados objetivos > promessas emocionais

### Visual
- 1 mensagem por tela. Na dúvida, remova o elemento
- Espaçamento é elemento de design — não "preencher espaço"
- Hierarquia: H1 dominante, H2 estrutural, corpo enxuto
- Fotos: muito branco, arquitetura como produto, composição limpa
- Proibido: gradientes exagerados, muitas cores, textos longos, ícones em excesso
  (única exceção viva: o laranja `#FF6B1A` do CTA do Hero — ver Paleta)

### Claim de escassez (07.08.26)
- O selo "Últimas unidades" do Hero vem de `SCARCITY_LABEL` em `src/lib/constants.ts`
- **Kill switch**: setar `SCARCITY_LABEL = null` remove o selo da LP (testado — layout não quebra)
- O claim precisa ser **verdadeiro enquanto estiver no ar** (CDC art. 37). Revalidar com o comercial a cada
  virada de mês; se a disponibilidade subir, trocar o texto ou desligar
- Sem número, sem contador, sem exclamação, sem animação piscante — o RAG (BRD-006) proíbe promessa/urgência
  fabricada; "poucas unidades / prédio boutique" (MRK-001, SLS-002) é o vocabulário seguro

---

## Referência Rápida das Seções

| Seção | Arquivo | Anchor | Fundo | Animação Principal | Dados |
|---|---|---|---|---|---|
| Hero | `HeroSection.tsx` | — | video `hero.webm` + gradient | GSAP scrub scale+fade no vídeo + stagger motion (logo→subtítulo→caption→CTA) | Hardcoded (logo, subtítulo) + `SCARCITY_LABEL`; recebe `onInterestClick` (origem `hero`) |
| Location | `LocationSection.tsx` | `#localizacao` | branco | GSAP stagger rows de distâncias | `DISTANCES`, `ADDRESS` |
| Manifesto | `ManifestoSection.tsx` | `#manifesto` | branco | GSAP 3D rotateX flip-in por linha | Hardcoded (53 un, Dez 2027) |
| Residences | `ResidencesSection.tsx` | `#residencias` | branco | GSAP clipPath inset reveal (scrub) | `TYPOLOGIES` (local) |
| Investment | `InvestmentSection.tsx` | `#investimento` | preto | Counter GSAP + stagger price blocks | `PAYMENT_FLOW` (local), `Counter` UI |
| Amenities | `AmenitiesSection.tsx` | `#amenidades` | branco | GSAP horizontal scroll pin (lg+) | `AMENITIES` |
| Architecture | `ArchitectureSection.tsx` | — | branco | GSAP clipPath wipe-up stagger | `FEATURES`, `GRID_IMAGES` (local) | **Não ativa em page.tsx** |
| Contact | `ContactSection.tsx` | `#contato` | branco + `.noise` | Motion AnimatePresence form→success | `react-hook-form`, `Button` | **Substituída por InterestModal** |

> **Nota**: ContactSection foi substituída pelo InterestModal (modal global acessível via Header e CTAs). ArchitectureSection existe com conteúdo real mas não está renderizada em page.tsx.

---

## Assets

- **Logos**: `public/logos/use-moema-branco.svg` (Hero, Footer, Header transparente) / `use-moema-preto.svg` (Header scrolled)
- **Vídeo**: `public/videos/hero.webm` (autoplay, muted, loop)
- **Fonte**: `src/fonts/InterVariable.woff2` (variable, carregada via next/font/local → `--font-inter`)
- **Imagens locais** (webp em `public/images/`): `residences/fachada.webp` (render da fachada), `amenities/*.webp` (6 imagens), `hero-poster.webp`
- **Unsplash**: só na ArchitectureSection (não ativa em page.tsx). `next.config.ts` permite `images.unsplash.com` em remotePatterns
- **OG image**: `public/og/og-image.jpg` (1200×630, ~100KB — fachada + logo branca; usada em og:image/twitter:image)

---

## Pipeline de Leads

**Fluxo completo:** InterestModal (form) → POST `/api/leads` → Supabase `lp_leads` → Email (Resend) → Telegram Bot

### InterestModal — tema claro (redesenhado 2026-08-07)
O modal é o ÚNICO formulário vivo da LP (ContactSection existe mas é órfã). Passou de fundo preto para
**branco com texto preto**, priorizando contraste e clareza. Ao mexer, manter estas decisões:
- Card `bg-white` + `border-steel-40` + sombra; overlay `bg-black/70`. Texto de apoio em `black/70`
  (nunca voltar para `white/30`, que era ilegível)
- **Todo campo tem `<label>` visível acima** (Nome completo / E-mail / Telefone (WhatsApp)) — placeholder
  sozinho some ao digitar e o usuário perde a referência. Placeholder serve só de exemplo de formato
- Campos são caixas com borda (`INPUT_CLASS`, constante no topo do arquivo), não underline
- `autoComplete` + `inputMode` em todos os campos — teclado certo e preenchimento automático no celular
- Laranja `var(--cta-orange)` marca **estado**: foco do campo (borda + ring), opção selecionada
  (borda 2px + fundo 10%), bolinhas de progresso e os botões Próximo/Enviar (`.cta-interesse`)
- Botão desabilitado = `bg-black/8 text-black/40` (visível), nunca quase-invisível
- Erros em `#c00000` sobre `#ffc7ce` (paleta use.inc)
- **Nunca mandar PII para o PostHog** — os eventos do modal continuam só com nomes de campos e labels

> **Pendente**: a página `/obrigado` ainda está no tema escuro antigo — o fluxo termina com uma quebra
> visual. Ajustar quando o dono decidir.

### API Route (`src/app/api/leads/route.ts`)
- Validação com zod (`leadSchema`)
- Rate limiter in-memory (5 req/min por IP)
- Captura UTM params do referer
- Budget labels mapeados: `ate-500k`, `500k-1m`, `1m-1.5m`, `acima-1.5m`
- Sources: `modal_interesse`, `formulario_contato`

### Variáveis de Ambiente (`.env.local`)
| Variável | Serviço |
|---|---|
| `SUPABASE_URL` | Supabase — projeto `gwiubezcpajbigshuqbf` (AI_USE_ASSISTANT) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase (server-only, única key usada) — **hoje contém a chave ANON, ver Integrações Verificadas** |
| `RESEND_API_KEY` | Resend (email) |
| `TELEGRAM_BOT_TOKEN` | Telegram Bot |
| `TELEGRAM_CHAT_ID` | Telegram Chat |
| `NEXT_PUBLIC_FACEBOOK_PIXEL_ID` | Facebook Pixel |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog — Project API Key `phc_...` (pública, captura) |
| `POSTHOG_PERSONAL_API_KEY` | PostHog — Personal API Key `phx_...` (server-only, escopos Query:Read + Heatmaps:Read) |
| `POSTHOG_PROJECT_ID` | PostHog — ID numérico do projeto (server-only) |
| `ADMIN_LP_PASSWORD` | Senha do painel `/admin-lp` (server-only) |

### Integrações Verificadas
- Supabase insert: funcionando — **testado ponta a ponta em produção 2026-08-07** com lead fake
  (`TESTE INTERNO - ignorar` / teste.lp@usemoema.com.br): POST `/api/leads` → 200, linha gravada em
  `lp_leads` com nome/e-mail/telefone/motivation/budget corretos, redirect `/obrigado` OK
- ⚠️ **`SUPABASE_SERVICE_ROLE_KEY` contém a chave ANON, não a service role** (verificado no `.env.local`
  E na Vercel production em 2026-08-07 — JWT decodificado: `role: "anon"`, projeto `gwiubezcpajbigshuqbf`).
  Funciona só porque a tabela `lp_leads` tem policy de RLS que permite INSERT ao anon; SELECT é negado
  (por isso leitura com essa chave devolve `[]`). **Fragilidade**: se a policy mudar, a captação de leads
  para de gravar. Para ler a tabela, pegar a service role real via
  `supabase projects api-keys --project-ref gwiubezcpajbigshuqbf`. Trocar a env pela service role
  verdadeira quando o João autorizar
- ⚠️ **Projeto Supabase real é `gwiubezcpajbigshuqbf`** (nome: AI_USE_ASSISTANT), não o
  `evnehcjypsnzranpygek` que constava aqui antes — corrigido 2026-08-07
- ⚠️ O `SUPABASE_URL` no `.env.local` tem um `\n` literal no fim do valor (quebra `curl`/scripts locais;
  o SDK tolera). Limpar quando for mexer nas envs
- Email (Resend): funcionando
- Telegram notificação: funcionando
- Instagram: funcionando (verificado 2026-03-12)
- Facebook Pixel: funcionando (Pixel ID 1351205769698308, verificado 2026-07-07)
- Vercel Web Analytics: funcionando (habilitado via API, verificado 2026-04-10)
- PostHog (captura + heatmap + funil): funcionando em produção (Project ID 504175, US Cloud,
  verificado 2026-07-09 — túnel /ingest 200, painel puxando visitantes/tempo de sessão reais)
- Painel `/admin-lp`: no ar e verificado 2026-07-09 (login + leitura de stats OK em produção).
  Senha atual = PROVISÓRIA (`admin-lp`, fraca) — trocar por definitiva quando o João decidir

---

## Deploy

- **Plataforma**: Vercel
- **Repo**: `Joao-ranauro/use-moema` (branch `master`)
- **Project ID**: `prj_EvEaEAzDPiQ9erBZJY13jXkvdBdr`
- **Publicação**: `/publicar` → push para `master` → `.github/workflows/publicar.yml` aciona o gatilho da Vercel
  (`publicar-github`, ramo `master`) → a Vercel monta e publica. Ver "Quem edita e como publica"
- **Ligação Vercel ↔ GitHub**: religada em 27.11.26 a `Joao-ranauro/use-moema` (antes apontava para o
  repositório antigo `joaoranauro1/use-moema`, parado desde abr/2026; por isso o "auto-deploy" não funcionava
  e tudo saía pelo terminal)
- **Deploy pelo terminal** (`npx vercel --prod --yes`): só funciona na máquina do João (conta da Vercel dele);
  ficou como reserva
- **Domínio**: usemoema.com.br (principal) + www.usemoema.com.br (adicionado ao projeto em 2026-07-08;
  redireciona 308 → apex via `redirects()` no `next.config.ts` — NÃO remover, senão o www vira conteúdo duplicado)
- **Vercel CLI auth**: `$APPDATA/com.vercel.cli/Data/auth.json`
- **MCP disponíveis**: GitHub (mcp__github__), Supabase (mcp__plugin_supabase_supabase__) — Vercel MCP não configurado, usar CLI

---

## SEO (implementado 2026-07-08)

Fundamentos de SEO todos no ar — ao mexer em metadata/copy, manter estas peças íntegras:

- **Metadata completa** (`src/app/layout.tsx`): `metadataBase` = `https://usemoema.com.br`, canonical `/`,
  title com keyword local ("Studios e Compactos Sofisticados em Moema, São Paulo") + template `%s | use.moema`,
  description com números canônicos do RAG, `robots` (index/follow + googleBot max-image-preview large),
  openGraph completo (url, siteName, locale pt_BR, images 1200×630) e Twitter card `summary_large_image`
- **OG image**: `public/og/og-image.jpg` (1200×630, ~100KB) — fachada + gradiente + logo branca. Gerada via
  Python/PIL a partir de `public/images/residences/fachada.webp` + logo SVG rasterizada (qlmanage). Se a
  fachada mudar, regenerar
- **JSON-LD** (`layout.tsx`, const `STRUCTURED_DATA`): `ApartmentComplex` com endereço oficial, 53 unidades,
  amenities (importadas de `AMENITIES` em constants.ts). SÓ dados canônicos do RAG — nunca inventar
- **H1**: no Hero (`HeroSection.tsx`) — o contêiner da logo é um `<h1>` com `<span className="sr-only">`
  keyword-rich. Visual idêntico; NÃO remover o sr-only nem rebaixar para div
- **`src/app/sitemap.ts`** → `/sitemap.xml` (só a home) e **`src/app/robots.ts`** → `/robots.txt`
  (allow all, disallow `/api/` e `/admin-lp`, aponta o sitemap)
- **`/obrigado` é noindex** via `src/app/obrigado/layout.tsx` (metadata robots noindex/nofollow) — página de
  conversão, não deve rankear. Por isso NÃO entra no sitemap e NÃO é bloqueada no robots.txt (o Google
  precisa crawlear para ver o noindex)
- **Alt texts descritivos**: fachada e amenities têm alts com contexto (empreendimento + bairro) — manter
  o padrão ao adicionar imagem nova
- **www.usemoema.com.br**: estava QUEBRADO (DNS apontava p/ Vercel mas domínio não estava no projeto →
  erro de certificado). Corrigido 2026-07-08: `npx vercel domains add www.usemoema.com.br` + redirect 308
  no `next.config.ts`. Verificado: www → 308 → apex
- **Pendente (João)**: cadastrar o site no Google Search Console (grátis — mostra buscas em que o site
  aparece e acelera indexação do sitemap)

## Tracking & Analytics

### Vercel Web Analytics
- Pacote: `@vercel/analytics` → componente `<Analytics />` em `layout.tsx`
- Carrega client-side após hidratação (NÃO aparece no HTML inicial — isso é normal)
- Precisa estar habilitado no dashboard Vercel (aba Analytics) ou via API
- Verifica status: `GET /v1/projects/{projectId}` → campo `webAnalytics.enabled`
- Dados visíveis em: dashboard Vercel → Analytics

### Facebook Pixel
- Helper: `src/lib/facebook-pixel.ts` (exporta `FB_PIXEL_ID`, `pageview()`, `event()`)
- Script inline no `<head>` de `layout.tsx` (carrega condicionalmente se `FB_PIXEL_ID` existir)
- Pixel ID via env: `NEXT_PUBLIC_FACEBOOK_PIXEL_ID`
- Eventos configurados:
  - `PageView` — dispara em toda página (via script inline no layout)
  - `Lead` — dispara na página `/obrigado` (via fbq retry loop)
- Página `/obrigado`: redireciona pós-lead, dispara evento Lead para o Pixel
- **Guard de iframe**: o script inline só roda se `window.self===window.top` — o painel `/admin-lp`
  embeda a LP num iframe (heatmap) e NÃO pode disparar PageView lá dentro. Não remover o guard

### PostHog (heatmap + replay + funil — implementado e verificado em produção 2026-07-09)
- **Conta**: PostHog Cloud US, plano free (1M eventos/mês + 5k replays/mês) — login joaomendesranauro@gmail.com
- **Projeto**: ID `504175`, região US Cloud. Chaves nas env vars (NÃO versionar valores): `NEXT_PUBLIC_POSTHOG_KEY`
  (Project API Key pública `phc_...`, captura), `POSTHOG_PERSONAL_API_KEY` (`phx_...` server-only, leitura do
  painel), `POSTHOG_PROJECT_ID`. Todas já em `.env.local` e na Vercel (Production)
- **Pendente (João)**: ligar gravação de sessão em Settings → Session replay → "Record user sessions"
  (heatmap e funil já funcionam sem isso; só falta para assistir os vídeos das sessões)
- **Init**: `src/instrumentation-client.ts` (convenção Next 15.3+) — condicional a `NEXT_PUBLIC_POSTHOG_KEY`,
  nunca inicializa dentro de iframe. Config: autocapture, heatmaps, `capture_pageleave` (tempo de sessão),
  rageclick, session recording com `maskAllInputs: true` (NUNCA gravar nome/email/telefone digitados)
- **Reverse proxy**: `/ingest/*` → `us.i.posthog.com` via rewrites no `next.config.ts` (fura ad-blockers).
  A flag `skipTrailingSlashRedirect: true` é OBRIGATÓRIA para o ingest — não remover
- **Eventos custom SEM PII** (helper `capture()` em `src/lib/posthog.ts`):
  - `cta_interesse_click {origem: hero|header|mobile_menu|location|amenities}` — handler central em `page.tsx`
    (a prop `onInterestClick` das seções recebe a origem — assinatura `(origem: CtaOrigem) => void`)
  - `modal_aberto` · `modal_step_completo {step, step_nome}` · `modal_abandonado {step, campos_preenchidos}`
    (só NOMES de campos) · `lead_enviado {motivation, budget}` · `lead_erro {erro}` — em `InterestModal.tsx`
- **Nunca enviar PII** (nome/email/telefone digitados) em eventos — só labels, flags e nomes de campos

### Painel /admin-lp (implementado 2026-07-09)
- **URL**: usemoema.com.br/admin-lp — senha única (`ADMIN_LP_PASSWORD`), cookie httpOnly 30 dias
- **Auth**: `src/proxy.ts` dá 401 em `/api/admin/*` sem cookie; a página decide login × dashboard no server
  component. Token = sha256(salt::senha), comparação em tempo constante (`src/lib/admin-auth.ts`)
- **Dados**: `/api/admin/stats` (HogQL: ao vivo 5min, visitantes/pageviews hoje/7d/30d, tempo médio de
  sessão, cliques por CTA, funil do modal com abandonos por step) e `/api/admin/heatmap` (pontos da
  Heatmaps API). Cache in-memory 30–60s → folga vs. rate limit da Query API (2400/h)
- **Heatmap visual**: iframe da própria LP (`src="/"`, mesma origem) com canvas de calor INJETADO dentro do
  iframe — camada absolute (documento) + camada fixed (header). Viewport realista: desktop 1440×900
  escalado, mobile 390×844. Limitação conhecida: seções com GSAP pin (Amenities) espalham o calor no eixo Y
- **Guards anti-poluição**: PostHog, FB Pixel e vídeo do hero não rodam dentro do iframe do painel; desde
  07.08.26 o `openInterest` de `page.tsx` também não abre o InterestModal dentro do iframe (o CTA continua
  RENDERIZANDO lá — o heatmap é posicional e precisa do layout idêntico ao que o visitante vê)
- **Rótulo de CTA novo**: o mapa `CTA_LABELS` vive em `src/components/admin/AdminDashboard.tsx` (NÃO na rota
  `/api/admin/stats`, que agrega `properties.origem` genericamente). Toda origem nova em `CtaOrigem` precisa
  de uma entrada lá, senão o painel mostra a chave crua (`hero`) via fallback `?? c.origem`
- **SEO**: noindex (metadata) + disallow no robots.ts + fora do sitemap

---

## Regras Operacionais

### Publicar
- **Sempre por `/publicar`** (push para `master` → vai ao ar). Nada barra a publicação
- `npm run build` local é opcional: serve para achar o erro quando a mudança não aparece no site
- Env var nova: só o João consegue cadastrar na Vercel (`npx vercel env add`) — é o único caso de chamá-lo
- Reserva (só na máquina do João): `npx vercel --prod --yes`
- **Cuidado**: Vercel cria branches automáticas para integrações (ex: `vercel/vercel-web-analytics-*`) — ignorar/fechar esses PRs se já fizemos a integração manual
- **Verificar** deploy: acessar o site + checar build logs no dashboard

### Tracking
- Vercel Analytics é client-side — não aparece no HTML fonte (normal)
- Facebook Pixel é inline script — aparece no HTML fonte (verificável via curl/WebFetch)
- Sempre testar tracking no Chrome DevTools → Network após deploy

### Variáveis de ambiente
- Env vars locais: `.env.local`
- Env vars Vercel: `npx vercel env ls` / `npx vercel env add`
- NUNCA commitar `.env.local` — já está no .gitignore
- Ao adicionar nova env var: adicionar TANTO no `.env.local` QUANTO na Vercel

### Git
- Branch principal: `master` (não main)
- Remote: `origin` → `https://github.com/Joao-ranauro/use-moema.git`
- Sempre verificar `git status` antes de commitar
- Commitar por tema (ex: tracking separado de UI)
