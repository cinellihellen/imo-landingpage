# IMO — landing page

Landing page única para a **IMO**, estúdio de arquitetura, design de interiores e
construção de identidade de marca. Preto sobre papel off-white, sem cor de acento.

Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v4 · GSAP 3 + ScrollTrigger ·
Lenis · Canvas 2D e SVG (sem Three.js/WebGL).

---

## Como rodar

```bash
pnpm install
```

```bash
pnpm dev
```

Abre em `http://localhost:3000`.

```bash
pnpm build
```

Outros scripts: `pnpm start` (servir o build), `pnpm typecheck` (`tsc --noEmit`).

Se `pnpm` não estiver disponível, `npm` funciona igual.

**Atalhos de QA (só em desenvolvimento):**

- `?rm=1` na URL força `prefers-reduced-motion` — confere a versão estática da
  página sem mexer na preferência do sistema.
- `NEXT_DIST_DIR=.next-check pnpm dev --port 3001` roda um segundo servidor com
  a própria pasta de build, para não disputar o `.next` de um `next start` já
  em execução.

---

## Onde trocar a copy

**Todo o conteúdo da página vive em [`src/content/imo.ts`](src/content/imo.ts).**
Não há CMS, backend ou banco — trocar a copy inteira é editar esse único arquivo.

Cada campo de texto corrido está marcado com `// TODO(cliente): texto definitivo`.
Procure por esse comentário para achar tudo que ainda é placeholder.

O arquivo está dividido por seção:

| Bloco | O que controla |
|---|---|
| `brand` | nome, as duas taglines literais, os três territórios |
| `universeWords` | as **17 palavras** do universo, posições, vizinhas e textos do painel |
| `hero`, `manifesto` | textos do hero e do manifesto |
| `methodology` | etapas Discover → Define → Create → Validate → Implement |
| `serviceBoards` | as **duas pranchas** inteiras: nós, textos de apoio, sub-itens, descrições |
| `projects`, `about`, `contact` | grid de projetos, territórios, contadores, rodapé |
| `sections`, `meta` | indicador de progresso lateral e metadados da página |

### O que é intocável

As palavras reais da cliente vêm literalmente do briefing e **não devem ser
traduzidas, reescritas nem "melhoradas"**: as 17 palavras do universo, os nomes
dos nós e sub-itens das duas pranchas, as etapas da metodologia e as duas
taglines. Estão marcadas como literais nos comentários do arquivo.

### Adicionar um nó a uma prancha

`ServiceBoard` é genérico: renderiza qualquer prancha a partir do array. Basta
acrescentar um objeto em `serviceBoards[].nodes` — a timeline, os conectores, o
leque de sub-bolhas e a versão mobile se recompõem sozinhos. `primary: true`
marca o nó de destaque (círculo maior, contorno mais forte).

---

## O que ainda falta a cliente enviar

- [ ] **Logo em SVG/AI vetorial.** A marca foi reconstruída à mão em
      [`src/components/LogoIMO.tsx`](src/components/LogoIMO.tsx) a partir do
      canto inferior direito da prancha de Arquitetura. Deve ser substituída
      pelo original quando chegar.
- [ ] **Textos definitivos**: manifesto, sobre, descrições de serviço, textos das
      17 palavras, CTA. Tudo hoje é placeholder marcado com `TODO(cliente)`.
- [ ] **Imagens de projetos/portfólio.** A seção de projetos está com blocos
      `[IMAGEM DO PROJETO]`. Trocar o conteúdo do `<figure>` em
      [`ProjectsGrid.tsx`](src/components/projects/ProjectsGrid.tsx) — é o único
      lugar da página onde pode existir cor, e ela fica contida no frame.
- [ ] **Contato real**: e-mail, telefone e endereço do estúdio (o Instagram já
      é o oficial, `@imostudio.br`).
- [ ] **Fonte oficial da marca** (ou autorização para manter a substituta).
- [ ] **Números reais** dos contadores (anos, projetos, clientes) — hoje estão
      rotulados como `(placeholder)` na própria interface.
- [ ] A prancha **IMERSÃO** chegou recortada. Só o que está legível foi
      construído: **BRANDING** (Naming, Logo, Paleta de Cores, Storytelling) e
      **EXPERIÊNCIA DA MARCA** (Essência, Playlist). Se existir a versão
      completa, ela entra direto em `serviceBoards`.

---

## Decisões de design tomadas por conta própria

**Cor.** O diagrama de metodologia do material veio em vermelho/coral
(`#F2333F`). Ele foi inteiramente redesenhado em preto sobre `--bone`. Não existe
cor de acento em lugar nenhum da página.

**Traço pontilhado.** Todo ponto é `stroke-dasharray: 1 6` + `stroke-linecap:
round` em SVG (ou `setLineDash` equivalente no canvas), nunca `border: dashed`.
Consequência prática: `stroke-dashoffset` **não** serve para "desenhar" essas
linhas — num padrão repetido ele só desliza os pontos. Onde uma linha pontilhada
precisa se desenhar, o que anima é a ponta da linha (`x2`/`y2`) ou um
`clipPath` que cresce. Está comentado nos pontos onde aparece.

**Logo — I + M + O.** Existe **um único** `<LogoIMO />`, usado no preloader, no
hero, na seção de contato e no rodapé. O **M é inteiramente pontilhado** (é por
isso que passa despercebido) e o achado da marca é que **a última perna do M
vira o miolo do O**; a primeira diagonal cruza a barra do I de propósito. Os
pontos do M são gerados por comprimento de arco sobre uma polilinha — a mesma
que o rodapé percorre com o cardume —, então o traçado, a animação e o
"redesenhar no hover" saem todos de uma geometria só.

**Composição do hero.** As órbitas seguem a leitura do vídeo, com duas elipses
propositalmente maiores que o quadro: é o que impede a composição de virar uma
gaiola fechada. Em viewport retrato as 17 palavras usam um segundo jogo de
coordenadas (`mobile` em `imo.ts`) — o arranjo 4:3 do vídeo, transposto direto
para uma tela estreita, sobrepõe as palavras.

**Prancha de serviços.** Vira timeline vertical **abaixo de 1024px**, não de
768px: a prancha carrega texto dentro de círculos e, entre 768 e 1024, o desenho
horizontal ficaria pequeno demais para ler. A tipografia da prancha usa
`clamp(min, cqw, max)` em vez de proporção pura, pelo mesmo motivo.

**Texto de apoio dos nós.** Fica à esquerda do nó, como na prancha original, mas
cai para baixo quando não há folga até a borda (é o caso do primeiro nó de cada
prancha).

**Metodologia.** Uma única `<path>` contínua atravessa as três etapas; a versão
sólida do Implement é um `<use>` da mesma path, recortado a partir do portão
VALIDATE. Abaixo de 768px o scroll horizontal vira uma sequência vertical com as
mesmas animações, com a espinha deslocada à direita para liberar a coluna dos
rótulos.

O pan horizontal usa margem **simétrica** igual à goteira da seção
(`--imo-gutter`): no início a borda esquerda do diagrama alinha com o título, no
fim a direita alinha com a margem oposta. O curso é
`larguraDoSVG − viewport + 2 × margem`, medido em runtime por `ResizeObserver` —
não há número mágico. Se o diagrama couber inteiro na tela, ele centraliza e o
scroll conduz apenas o desenho da linha.

**Serviços.** A seção inteira cabe em `100svh`: o cabeçalho fica `sticky` no
topo (trocar de prancha está sempre a um clique) e a prancha é uma caixa de
proporção fixa, então abrir um nó nunca empurra o layout — o leque já está
reservado dentro do quadro. A abertura do leque é limitada a −34°..+60°
justamente para nada estourar a altura.

**Nenhum botão é clicável e mudo.** ACOMPANHAMENTO DE OBRA não tem sub-itens na
prancha original e, ao ser clicado, mostra o texto de apoio num card destacado.
Sub-bolhas sem descrição (as que só trazem `x` no material) respondem crescendo,
girando o contorno e ampliando o próprio `x`.

**Vizinhas conceituais.** Os pares de palavras que se ligam no hover foram
definidos por leitura do repertório (tecnologia / ecologia / ciências humanas) e
vivem em `universeWords[].neighbors`. São ajustáveis sem tocar em componente.

**Caminhada pelo universo.** No painel da palavra, cada item de `CONECTA COM` é
um botão: clicar troca o conteúdo do painel e o destaque no canvas sem fechar e
reabrir, indefinidamente. O topo do painel guarda um rastro das últimas visitas,
e clicar numa delas volta até ali e corta o rastro. Se a palavra selecionada
ficar sob o painel, o palco desliza o mínimo necessário para trazê-la de volta.

**Colisão de rótulos no hero.** Depois do layout, os rótulos que se sobrepõem
são afastados na vertical por relaxação (poucas passadas). **Só o texto se
move** — o ponto-âncora fica onde o vídeo o coloca.

**Rodapé.** Três colunas: contato (com o Instagram), a marca animada no centro e
a frase da cliente à direita. No centro, os pontos percorrem o traçado do M e
somem no miolo do O, que pulsa uma vez a cada ciclo (~6 s); o I e o O ficam
parados — o contraste entre fixo e móvel é a mesma linguagem do vídeo. No hover
o M se redesenha do zero. Sob `prefers-reduced-motion` a marca fica parada e
completa. Pinterest e LinkedIn saíram: o estúdio ainda não tem essas contas.

**Copy do rodapé é definitiva.** `contact.statement` e `contact.signature` são
texto real da cliente, **sem** marcação `TODO(cliente)`. Como essa frase era,
até a rodada anterior, o placeholder da seção Manifesto, o texto do manifesto
foi trocado por outro — a página repetiria o mesmo parágrafo duas vezes. O
manifesto segue placeholder e aguarda a copy definitiva.

**Contraste.** `--ink-35` não passa AA como texto (2,2:1) e por isso é usado
apenas em traço decorativo; todo texto de apoio usa `--ink-60` (4,9:1). A única
exceção deliberada é o estado **atenuado** — palavras e nós que perdem opacidade
enquanto outro item está selecionado. É um comportamento pedido no briefing e
some assim que a seleção é desfeita.

---

## Acessibilidade e performance

- `prefers-reduced-motion: reduce` entrega a página **completa e estática**:
  partículas paradas em composição, sem pin, sem scrub, sem parallax.
- Cada "bola" das pranchas e cada uma das 17 palavras é um `<button>` real, com
  `aria-expanded`/`aria-controls` e foco visível (anel `--ink` de 2px).
- Um `<h1>`, `<section>` com `aria-labelledby`, landmarks corretos, skip link
  como primeiro item da ordem de tabulação.
- O `requestAnimationFrame` de cada canvas pausa quando a seção sai da viewport
  e quando a aba perde o foco. `devicePixelRatio` limitado a 2, densidade de
  partículas em ~40% no mobile.
- Responsivo verificado em 375 / 768 / 1280 / 1440 / 1600, sem scroll
  horizontal.

---

## Estrutura

```
src/
  app/            layout, page, globals.css (tokens em @theme)
  components/
    universe/     canvas + as 17 palavras em DOM + painel lateral
    methodology/  a path contínua, versões horizontal e vertical
    services/     seletor, prancha genérica, nó clicável, versão vertical
    projects/  about/  contact/
    Preloader · Cursor · GrainOverlay · ScrollProgress · SmoothScroll · Logo · Reveal
  content/imo.ts  TODA a copy e TODOS os dados das pranchas
  lib/            lenis, gsap, math, text, media queries
_ref/             material original da cliente (vídeo, pranchas, briefing)
```
