# Landing page IMO — estúdio de arquitetura, design e identidade de marca

Nesta pasta estão os materiais da cliente:

- `IMO_BRIEFING.md` — **leia primeiro e por inteiro.** É a fonte de verdade de conteúdo, direção de arte e interações.
- O **vídeo** do "universo IMO" (`.mp4`) — animação de referência da marca.
- A prancha **`SERVIÇOS_ IMERSÃO`** (Branding / Experiência da Marca). Chegou recortada e é assim que ela existe — use só o que está legível.
- A prancha **`SERVIÇOS_ ARQUITETURA & DESIGN`**, completa.
- O diagrama de **metodologia** (Discover → Define → Create → Validate → Implement).

Antes de escrever qualquer código: leia o briefing e olhe as imagens e o vídeo. Extraia frames do vídeo para enxergá-lo (`ffmpeg -i <video>.mp4 -vf fps=6 frames/%02d.png`). Não invente conteúdo que já existe nos materiais.

## Objetivo

Construir uma **landing page única, extremamente animada e interativa**, no nível de peças premiadas de estúdio de arquitetura (padrão de referência: Awwwards / FWA). A cliente usou a palavra **"impressionar"** — a página precisa ter presença cinematográfica, mas dentro de uma estética **minimalista, editorial, preto sobre papel off-white**. Nada de neon, glassmorphism ou gradiente. A elegância vem do movimento e do vazio, não da decoração.

## Stack obrigatória

- **Next.js 15** (App Router) + **TypeScript** (strict)
- **Tailwind CSS v4** com os tokens da marca declarados em `@theme`
- **GSAP 3** + **ScrollTrigger** (animação e scrollytelling)
- **Lenis** (smooth scroll), sincronizado com o ScrollTrigger
- **Canvas 2D** e **SVG** para os gráficos generativos — **não use Three.js/WebGL**. A performance em mobile é prioridade sobre o efeito 3D.
- `pnpm` como gerenciador (caia para `npm` se não estiver disponível)
- Sem CMS, sem backend, sem banco. Todo o conteúdo vive em `src/content/imo.ts`.

## Regras de conteúdo

1. **Palavras reais da cliente são intocáveis.** As 17 palavras do universo, os nomes dos nós e sub-itens das duas pranchas, as etapas da metodologia e as duas taglines vêm literalmente do briefing. Não traduza, não reescreva, não "melhore".
2. **Todo texto corrido é placeholder.** A cliente não enviou copy. Escreva placeholders **plausíveis, em português, no tom do estúdio** (curtos, conceituais) — não use lorem ipsum latino, que fica ruim de mostrar para a cliente. Concentre todos em `src/content/imo.ts`, com o comentário `// TODO(cliente): texto definitivo` em cada campo. Deve ser possível trocar toda a copy editando um único arquivo.
3. **A prancha de IMERSÃO é recortada de propósito.** Construa apenas o que está legível: **BRANDING** (com NAMING, LOGO, PALETA DE CORES, STORYTELLING) e **EXPERIÊNCIA DA MARCA** (com ESSÊNCIA e PLAYLIST). Não invente nós, não crie itens fantasma e não deixe buracos visíveis — componha a prancha para ficar equilibrada com esses dois nós.

## Design tokens

```css
--bone:   #EFEEEA;  /* fundo padrão */
--bone-2: #F6F5F2;  /* seção alternada */
--ink:    #0B0B0B;  /* tipografia e traços */
--dot:    #B9B8B3;  /* pontilhados e órbitas */
```

**Regra de cor, sem exceção:** a interface é **off-white e preto**. Não existe cor de acento — não crie uma. A única cor da página vem **de dentro das imagens de projeto**, contida no frame da imagem; ela nunca vaza para tipografia, traços, botões, hovers ou fundos. O vermelho/coral que aparece no diagrama de metodologia do material **não é da IMO** e não deve ser usado.

Tipografia: **Inter** (ou Archivo) via `next/font`, pesos 300/400/500/700.
Títulos de seção no padrão da cliente: `SERVIÇOS_` em 300 + palavra-chave em 700, caixa alta, `letter-spacing: .06em`, com o **underscore literal**.

**Traço pontilhado correto:** o material usa pontos redondos espaçados, não tracejado. Sempre `stroke-dasharray: 1 6` + `stroke-linecap: round` em SVG, ou `ctx.setLineDash` equivalente em canvas. Nunca `border: dashed`.

## Estrutura da página

### 0 — Preloader
O logo **I O** se desenha em SVG (a barra sobe, o anel fecha via `stroke-dashoffset`, o ponto central pulsa), com um contador `000 → 100` em bold pequeno. Ao terminar, a tela sobe/dissolve revelando o hero, e as partículas do universo já entram em movimento. Duração alvo: 1,6 s. Nunca bloqueie mais de 2,5 s — se os assets já carregaram, encurte.

### 1 — Hero: **O UNIVERSO IMO** (a peça central)
Reconstruir a animação do vídeo em **Canvas 2D**, ocupando 100vh, e torná-la **interativa**:

- Fundo `--bone`, logo **I O** em SVG no centro (posição ~53%/55% da tela), estático.
- **6 a 8 órbitas elípticas pontilhadas**, com inclinações diferentes, se cruzando. Use as coordenadas normalizadas do briefing como referência de composição.
- **Partículas** correndo sobre as órbitas em cardume (5–9 pontos em fila, raio e opacidade decrescentes, formando rastro de cometa). Velocidades diferentes por órbita. Movimento **lento e contínuo**.
- As **17 palavras** ancoradas em posições fixas (tabela de coordenadas no briefing), cada uma com um ponto sólido. Renderize as palavras como **elementos DOM sobrepostos ao canvas** (não como texto no canvas) — assim ficam selecionáveis, acessíveis e focáveis por teclado.
- **Interação de mouse:** um campo de influência num raio de ~180px repele suavemente as partículas próximas e aumenta o raio dos pontos; ao sair, tudo volta com `ease` longo. No desktop, parallax sutil do conjunto de órbitas seguindo o cursor (máx. 12px).
- **Ao passar o mouse numa palavra:** ela ganha peso, o ponto cresce, e **linhas pontilhadas finas se desenham dela até as 2–3 palavras conceitualmente vizinhas** (defina os pares em `imo.ts`) — é a materialização literal do "conectar os pontos".
- **Ao clicar numa palavra:** abre um painel/card lateral (não um modal centralizado) com a palavra em display grande e um parágrafo placeholder. Fecha com `Esc`, clique fora, ou botão. A palavra selecionada fica destacada e o resto do universo perde opacidade.
- **Cursor customizado:** um pequeno anel que cresce e vira ponto sólido sobre elementos interativos.
- O **`+`** do vídeo aparece flutuando no topo, com micro-movimento independente.
- **Mobile:** sem hover; as palavras respondem a toque, a densidade de partículas cai (~40%), e o parallax vira giroscópio suave ou é desligado.

### 2 — Manifesto
Uma frase-conceito longa em display, revelada por scroll **palavra por palavra** (split text + `ScrollTrigger` com `scrub`). Ao fundo, alguns pontos remanescentes do universo derivam devagar. Texto placeholder.

### 3 — **METODOLOGIA**
Scrollytelling horizontal (pin + scrub) reproduzindo o diagrama:

```
DISCOVER  →│ DEFINE │→  CREATE  →│ VALIDATE │→  IMPLEMENT
 Insights                Ideas                  Solutions
```

- **Uma única `<path>` SVG contínua** atravessa as três etapas: nasce da nuvem de pontos do Discover, faz o **laço tracejado** do Create, e se abre nas **três curvas em S** do Implement. Anime com `stroke-dashoffset` conduzido pelo scroll.
- **Discover:** ~60 pontos dispersos com tamanhos e opacidades aleatórios (seed fixa, para não mudar a cada render) que **convergem** para um ponto conforme o scroll avança.
- **Define / Validate:** linhas verticais finas com o rótulo em vertical — são portões, entram com um "clique" seco de opacidade.
- **Create:** o laço se desenha e **pulsa em loop** enquanto a seção está pinada.
- **Implement:** as curvas se abrem e a linha central passa de tracejada a **sólida**.
- Legendas `Insights` / `Ideas` / `Solutions` aparecem sob cada bloco.
- **Redesenhe inteiramente em preto sobre `--bone`.** O coral do material original não entra.
- Se a viewport for menor que 768px, troque o scroll horizontal por uma sequência **vertical** com as mesmas animações.

### 4 — **SERVIÇOS** (a parte que a cliente mais pediu)
Duas pranchas navegáveis, alternadas por um seletor no topo da seção:
**`ARQUITETURA & DESIGN`** e **`IMERSÃO`**.

Reconstrua a prancha como **SVG interativo**, fiel ao material:

- **Timeline horizontal pontilhada** na base, com nó sólido em cada ancoragem e **seta** na ponta direita. Ela **se desenha da esquerda para a direita** quando a seção entra na viewport.
- Cada **nó principal** é um **círculo de contorno pontilhado** com o título em caixa alta no centro, ligado à timeline por um **conector vertical pontilhado**.
- **Interação obrigatória:** cada círculo é um **botão real** (`<button>`, focável, com `aria-expanded`). Ao clicar:
  1. o círculo cresce e o contorno pontilhado gira lentamente;
  2. as **sub-bolhas** (`1.` `2.` `3.` `4.`) **irradiam** a partir dele em stagger, cada uma com seu conector pontilhado se desenhando;
  3. o **texto de apoio** do nó aparece ao lado, em fade + leve translate;
  4. os outros nós recuam em opacidade (~35%).
- Clicar numa **sub-bolha** expande o detalhe dela (ex.: `ESTUDO PRELIMINAR` → *Moodboard + Estudo de Layout + Vistas + Vídeo (sob demanda)*). O marcador `x` do material aparece ao lado dos itens que não têm descrição.
- Só um nó aberto por vez; clicar de novo fecha. Estado inicial: todos fechados, com um **hint sutil** (pulso no primeiro nó) indicando que é clicável.
- Trocar de prancha faz os nós saírem e entrarem em stagger — não corte seco.
- **Mobile:** a prancha vira uma **timeline vertical** com os mesmos círculos e a mesma mecânica de acordeão. Não force scroll horizontal minúsculo.

Todo o conteúdo dos nós (títulos, textos de apoio, sub-itens, descrições) sai do briefing e mora em `imo.ts` como estrutura de dados — o componente deve ser genérico e renderizar qualquer prancha a partir desse array.

### 5 — Projetos
Grid editorial assimétrico com placeholders (blocos de cor `--dot` com o rótulo `[IMAGEM DO PROJETO]`, nunca imagens de banco). No hover: revelação por máscara (`clip-path`) e o título subindo. Prepare o componente para receber fotos reais depois — é o único lugar da página onde a cor pode existir, dentro do frame da imagem.

### 6 — Sobre / Territórios
Três blocos — **Design**, **Wellness**, **Hospitality** — entrando em stagger por scroll, com um contador animado (anos, projetos, clientes) em números placeholder claramente marcados.

### 7 — Contato / Footer
CTA grande com **botão magnético** (segue o cursor num raio curto). O logo **I O** reaparece, agora com as partículas convergindo para dentro do anel — fechando o ciclo aberto no hero. Campos de contato, redes e e-mail como placeholder.

## Transversal (vale para a página inteira)

- **Smooth scroll** com Lenis, `lerp` ~0.09, integrado ao `ScrollTrigger.update`.
- **Indicador de progresso** discreto: uma linha pontilhada vertical na lateral, com um ponto que desce conforme o scroll e marca as seções.
- **Grão de papel** em overlay muito sutil (canvas ou SVG `feTurbulence`), opacidade ≤ 0,035, `pointer-events: none`.
- **Reveals de texto** padronizados: split por palavra, `y: 110%` → `0`, stagger 0.03, `power3.out`.
- Toda animação de entrada dispara por `IntersectionObserver`/ScrollTrigger, **nunca no load**.

## Performance e acessibilidade (não negociável)

- Respeite **`prefers-reduced-motion: reduce`**: partículas paradas em composição estática, sem scrub, sem parallax, transições reduzidas a fade de 150 ms. A página precisa continuar legível e navegável.
- **Pause o `requestAnimationFrame` do canvas** quando o hero sai da viewport e quando a aba perde foco.
- Canvas com `devicePixelRatio` limitado a 2. Alvo: **60 fps no desktop, ≥ 45 fps em mobile mediano**.
- Toda "bola" interativa é `<button>` com `aria-expanded` e `aria-controls`; navegação por `Tab` funcional; foco visível (anel `--ink` de 2px).
- As 17 palavras do universo são elementos focáveis com rótulo acessível.
- Contraste mínimo AA para todo texto.
- Semântica: um `<h1>`, `<section>` com `aria-labelledby`, landmarks corretos.
- Sem layout shift (CLS ~0). Alvo Lighthouse: Performance ≥ 85, Acessibilidade ≥ 95.
- Responsivo real em 375 / 768 / 1280 / 1920.

## Estrutura de arquivos esperada

```
src/
  app/
    layout.tsx
    page.tsx
    globals.css
  components/
    Preloader.tsx
    Cursor.tsx
    GrainOverlay.tsx
    ScrollProgress.tsx
    universe/
      Universe.tsx          # canvas + palavras DOM
      useParticles.ts       # lógica de órbitas e cardumes
      WordPanel.tsx
    methodology/
      Methodology.tsx
      MethodPath.tsx        # a path SVG contínua
    services/
      ServicesSection.tsx   # seletor de prancha
      ServiceBoard.tsx      # renderiza uma prancha a partir de dados
      ServiceNode.tsx       # o círculo clicável + sub-bolhas
    projects/ProjectsGrid.tsx
    about/Territories.tsx
    contact/Contact.tsx
  content/
    imo.ts                  # TODA a copy e TODOS os dados das pranchas
  lib/
    lenis.ts
    gsap.ts
    math.ts
```

## Ordem de trabalho

Trabalhe em etapas e **rode `pnpm build` ao final de cada uma**. Não parta para a próxima com erro de tipo ou build quebrado.

1. Setup do projeto, tokens, fontes, Lenis + GSAP, `imo.ts` com todos os dados do briefing já preenchidos.
2. **Hero / Universo IMO** — é a peça mais difícil e mais importante. Só avance quando estiver fluido e a interação com as palavras funcionar.
3. **Serviços** — segunda prioridade, é o pedido explícito da cliente.
4. **Metodologia**.
5. Manifesto, Projetos, Sobre, Contato.
6. Preloader, cursor, grão, indicador de progresso.
7. Passe de responsividade, `prefers-reduced-motion`, acessibilidade e performance.

## Critérios de aceite

- [ ] As **17 palavras** do universo aparecem, corretas e acentuadas, e são clicáveis.
- [ ] O hero reproduz o clima do vídeo: fundo papel, logo I O ao centro, órbitas pontilhadas, partículas em rastro, movimento lento.
- [ ] As **duas pranchas de serviço** existem, com todos os nós e sub-itens do briefing, e **abrem ao clique** com animação em stagger.
- [ ] A metodologia percorre **Discover → Define → Create → Validate → Implement** com uma path contínua conduzida pelo scroll.
- [ ] A página inteira é **off-white e preto** — nenhuma cor de acento em nenhum lugar.
- [ ] Nenhum texto real inventado passando por definitivo: todo placeholder está em `imo.ts` e marcado com `TODO(cliente)`.
- [ ] `prefers-reduced-motion` entrega uma versão estática e completa da página.
- [ ] `pnpm build` passa sem erro e sem warning de tipo.
- [ ] Funciona em 375px de largura sem scroll horizontal.

Ao terminar, escreva um `README.md` curto listando: como rodar, onde trocar a copy, o que ainda falta a cliente enviar (logo vetorial, textos, imagens de projeto, contato) e quais decisões de design você tomou por conta própria.