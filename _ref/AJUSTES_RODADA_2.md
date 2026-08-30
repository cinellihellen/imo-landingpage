# Ajustes — landing page IMO (rodada 2)

A página foi testada rodando em `localhost:3000`. Os itens abaixo estão em ordem de prioridade. Cada um traz **o que está acontecendo hoje** (medido no DOM da página em execução) e **o que precisa acontecer**. Consulte o `IMO_BRIEFING.md` sempre que precisar do conteúdo original da cliente.

Ao final, rode `pnpm build` e valide os critérios de aceite da última seção.

---

## 1. O logotipo está incompleto — falta o **M** (crítico, afeta a página inteira)

O logo da IMO é **I + M + O**, não "IO". O **M é desenhado em linha pontilhada** e é justamente por isso que passou despercebido na imagem de referência.

### Anatomia correta do logo

Olhando a marca no canto inferior direito da prancha `SERVIÇOS_ ARQUITETURA & DESIGN`, a construção é:

- **I** — barra vertical sólida, preta, cantos retos.
- **M** — desenhado **inteiramente em linha pontilhada**, atrás/entre o I e o O:
  - haste vertical esquerda (do topo até a base),
  - diagonal descendo a 45° do topo da haste esquerda até um **vértice** embaixo, no meio,
  - diagonal subindo do vértice até o topo da haste direita,
  - haste vertical direita, que **desce por dentro do O e termina no ponto central dele**.
- **O** — anel de traço grosso, com o **ponto central** que é o término da haste direita do M.
- **5 pontos-âncora sólidos e maiores** marcam os vértices do M: topo e base da haste esquerda, o vértice inferior do meio, o topo da haste direita, e o ponto central do O.

O detalhe elegante da marca é esse: **a última perna do M vira o miolo do O.**

### O que existe hoje no código

No componente usado na seção de contato o SVG está assim (viewBox `28 10 74 84`) — só as duas hastes verticais, **sem as diagonais e sem o vértice**:

```svg
<g stroke="currentColor" stroke-width="1" stroke-dasharray="1 6" stroke-linecap="round">
  <line x1="31" y1="26" x2="31" y2="66"/>
  <line x1="78" y1="26" x2="78" y2="63"/>
</g>
<g fill="currentColor">
  <circle cx="31" cy="26" r="1.8"/>
  <circle cx="31" cy="66" r="1.8"/>
  <circle cx="78" cy="26" r="1.8"/>
</g>
<rect x="42.5" y="13.5" width="7" height="38.5" fill="currentColor"/>
<circle cx="78" cy="70" r="18.04" stroke="currentColor" stroke-width="7.92"/>
<circle cx="78" cy="70" r="3" fill="currentColor"/>
```

E no **hero** o logo não tem nenhuma parte do M — é só a barra e o anel.

### Correção

Mantendo o mesmo sistema de coordenadas, faltam **duas diagonais e um ponto-âncora**, e a haste direita precisa **descer até o ponto central do O** (hoje ela para em `y=63`, deixando um vão antes do miolo em `y=70`):

```svg
<g stroke="currentColor" stroke-width="1" stroke-dasharray="1 6" stroke-linecap="round">
  <line x1="31"   y1="26" x2="31"   y2="66"/>   <!-- haste esquerda -->
  <line x1="31"   y1="26" x2="54.5" y2="50"/>   <!-- diagonal descendente  (NOVA) -->
  <line x1="54.5" y1="50" x2="78"   y2="26"/>   <!-- diagonal ascendente   (NOVA) -->
  <line x1="78"   y1="26" x2="78"   y2="70"/>   <!-- haste direita, até o miolo do O -->
</g>
<g fill="currentColor">
  <circle cx="31"   cy="26" r="1.8"/>
  <circle cx="31"   cy="66" r="1.8"/>
  <circle cx="54.5" cy="50" r="1.8"/>           <!-- vértice do M (NOVO) -->
  <circle cx="78"   cy="26" r="1.8"/>
</g>
```

A primeira diagonal cruza a barra do I por volta de `y=38` — isso está correto e é assim na referência.

### Unificação

Extraia isso para **um único componente `<LogoIMO />`** e use-o em **todos** os lugares onde a marca aparece: preloader, hero, seção de contato e footer. Hoje existe mais de uma versão do logo no código e elas divergem. O componente deve aceitar props para tamanho e para o estado de animação.

---

## 2. Universo: as palavras conectadas do drawer precisam ser navegáveis

**Hoje:** ao clicar numa palavra abre o drawer lateral e, embaixo, o bloco `CONECTA COM` lista as palavras vizinhas — mas elas são `<li>` puros, sem interação nenhuma.

**Precisa ser:** cada palavra do `CONECTA COM` é um `<button>`. Ao clicar nela:

1. o drawer **troca de conteúdo** para essa nova palavra (título, parágrafo e a nova lista de conexões dela) — sem fechar e reabrir;
2. no canvas, o destaque e as linhas pontilhadas migram para a nova palavra e suas próprias conexões, com transição suave;
3. a navegação vira uma **caminhada pelo universo** — o usuário pode pular de conceito em conceito indefinidamente.

Detalhes:

- Anime a troca: o conteúdo antigo sai (fade + `y` curto), o novo entra, ~250 ms. Nada de corte seco.
- Mantenha um **rastro de navegação** discreto no topo do drawer com as últimas 3–4 palavras visitadas, cada uma clicável para voltar. É o que dá a sensação de "conectar os pontos".
- A palavra ativa nunca aparece na própria lista de conexões dela.
- O drawer precisa continuar fechando com `Esc`, clique fora e no botão de fechar. Dê ao botão de fechar um `aria-label="Fechar"` — hoje ele não tem.
- No canvas, a palavra recém-selecionada deve entrar no viewport se estiver na borda (leve deslocamento das órbitas, sem "pulo").

---

## 3. Metodologia: o diagrama precisa terminar centralizado

**Hoje:** o SVG do diagrama tem `viewBox="0 0 2200 620"` e é renderizado com largura maior que a janela — **1725px de largura numa viewport de 1440px**. Medindo durante o scroll, ele fica com `left: -867px` e essa posição **não muda ao longo da rolagem**: a borda direita do diagrama para em `x=858`, deixando **582px de vazio à direita da tela**. É exatamente o que se vê ao terminar de rolar a seção.

**Precisa ser:**

- No **início** do trecho pinado, a borda **esquerda** do diagrama alinha com a margem esquerda da seção (o bloco DISCOVER inteiro visível).
- No **fim**, a borda **direita** alinha com a margem direita (o bloco IMPLEMENT inteiro visível), **sem sobra de vazio de um lado só**.
- O deslocamento horizontal total é exatamente `larguraDoSVG − larguraDaViewport + 2 × margem`. Calcule esse valor **em runtime** (`ResizeObserver`) e recalcule no resize — não deixe número mágico no código.
- Se em alguma largura de tela o diagrama couber inteiro na viewport, **não translade nada**: centralize e anime só o desenho da linha.
- Ao sair da seção, o pin deve soltar limpo, sem salto de layout.

Verifique também se o `ScrollTrigger` está de fato pinando: na medição, o container desceu junto com a página em vez de ficar travado. Confirme que o `ScrollTrigger` está registrado, que o `scrollerProxy`/`lenis.on('scroll', ScrollTrigger.update)` está ligado e que `ScrollTrigger.refresh()` roda depois das fontes carregarem.

**Alternativa aceitável**, se a mecânica horizontal continuar frágil: reduza a altura do diagrama até a largura caber na viewport, elimine a translação e use o scroll apenas para desenhar a linha e revelar os blocos. Um diagrama menor e bem centralizado é melhor que um grande e torto.

---

## 4. Serviços: a seção inteira tem que caber em uma tela

**Hoje:** a seção `#servicos` tem **1238px de altura** contra uma viewport de 900px — não cabe. Pior, a distribuição interna é ruim:

| Elemento | Posição vertical dentro da seção |
|---|---|
| Título `SERVIÇOS_ ARQUITETURA & DESIGN` | 128px |
| Seletor `ARQUITETURA & DESIGN` / `IMERSÃO` | 211px |
| Primeiro nó da prancha | **505px** |
| Último nó | 651px |
| Fim da seção | 1238px |

Ou seja: **~294px de vazio** entre o seletor e as bolas, e o SVG da prancha ocupa 749px de altura para conter nós que vivem numa faixa de 146px. Para chegar nas bolas o usuário rola, e ao rolar perde o título e o seletor de vista — que é justamente onde ele troca entre Arquitetura e Imersão.

**Precisa ser:**

- A seção inteira cabe em **100svh** (título + seletor + prancha + estado expandido), sem scroll interno, em telas a partir de 900px de altura.
- Encoste a prancha no seletor: o topo da timeline no máximo **80–120px** abaixo dele.
- Corte a altura ociosa do SVG. Ajuste o `viewBox` para o conteúdo real e deixe o SVG escalar por largura.
- **Fixe o cabeçalho da seção** (título + seletor) enquanto a seção estiver na viewport, para que trocar de prancha esteja sempre a um clique.
- Ao expandir um nó, as sub-bolhas irradiam **dentro da área já visível** — nunca empurrando a seção para baixo. Reserve o espaço do estado expandido no layout desde o início.

### 4b. Todas as bolas precisam responder ao clique

Testando os nós um a um:

| Nó | Comportamento hoje |
|---|---|
| TRABALHO DE PESQUISA | abre ANÁLISE e DIAGNÓSTICO ✅ |
| ARQUITETURA + INTERIORES | abre os 4 estudos ✅ |
| PROJETOS COMPLEMENTARES | abre ESTUDO PRELIMINAR ✅ |
| **ACOMPANHAMENTO DE OBRA** | expande e **não mostra nada** ❌ |
| **Todas as sub-bolhas** | são `<button>` mas **clicar não faz nada** ❌ |

Correções:

- **ACOMPANHAMENTO DE OBRA** não tem sub-itens na prancha original, e está certo assim — mas hoje ele parece quebrado. Ao clicar, ele deve exibir com destaque o texto de apoio *"Orientamos as equipes homologadas durante a execução"* num card ao lado do círculo, com a mesma animação de entrada dos outros. O usuário precisa de retorno visual em **todo** clique.
- **Sub-bolhas** precisam de estado próprio: clicar numa sub-bolha a destaca e abre o detalhe dela (ex.: `ESTUDO PRELIMINAR` → *Moodboard + Estudo de Layout + Vistas + Vídeo (sob demanda)*), com as outras sub-bolhas recuando em opacidade. Se uma sub-bolha não tiver detalhe além do marcador `x`, ela ainda assim responde: cresce, o contorno gira, e mostra o `x` em destaque. **Nenhum botão pode ser clicável e mudo.**
- Deixe explícito que as bolas são clicáveis: cursor `pointer`, hover que engrossa o pontilhado, e o pulso de hint no primeiro nó enquanto nenhum estiver aberto.

---

## 5. Seção de contato: usar o logo completo

A última seção antes do footer usa o logo com o M pela metade. Depois de corrigir o item 1 e extrair o `<LogoIMO />`, essa seção passa a usar o componente completo — I sólido, M pontilhado inteiro (duas hastes, duas diagonais, vértice) e O com o miolo.

---

## 6. Footer: logo animada no meio, Instagram no contato, frase à direita

Hoje o footer tem três colunas: `CONTATO_` (e-mail e telefone), `Redes` (Instagram, Pinterest, LinkedIn — todos com `href="#"`) e um texto institucional à direita.

### Coluna 1 — `CONTATO_`

Mantém e-mail e telefone e **ganha o Instagram**, que sai da coluna do meio:

```
Instagram → https://www.instagram.com/imostudio.br/
```

Com `target="_blank"` e `rel="noopener noreferrer"`.

### Coluna 2 — vira a **logo IMO animada**

A lista `Redes` **desaparece por completo** — Pinterest e LinkedIn saem, o estúdio ainda não tem essas contas. No lugar entra o `<LogoIMO />` em tamanho generoso, com animação em loop:

- Os **pontos do M** percorrem o traçado como as partículas do hero: entram pela base da haste esquerda, sobem, descem a primeira diagonal até o vértice, sobem a segunda, e descem a haste direita **até desaparecerem no miolo do O**. Ao chegar lá, o ponto central do O **pulsa uma vez** e o ciclo recomeça.
- Ciclo lento, entre 5 e 7 segundos, movimento contínuo — mesma linguagem do vídeo original: nada de bounce, nada de easing agressivo.
- O I e o O ficam **estáticos**. Só o M se move. É o contraste entre fixo e móvel que dá o efeito.
- No **hover**, o M se redesenha do zero (`stroke-dashoffset`) e o ciclo reinicia — a marca responde ao usuário.
- Sob `prefers-reduced-motion: reduce`, a logo fica parada e completa.

### Coluna 3 — nome + frase

Substitua o texto atual por este, que é **copy real da cliente** — não é placeholder, remova qualquer marcação `TODO(cliente)` desse trecho:

> Um projeto não começa numa planta. Começa numa conversa sobre como alguém quer viver, trabalhar ou receber, e no trabalho paciente de conectar os pontos entre repertório, comportamento e matéria até que o espaço faça sentido antes mesmo de existir.
>
> **IMO** — estúdio de arquitetura, design e identidade de marca

A frase em corpo de leitura confortável, largura máxima em torno de 46em, e a assinatura destacada abaixo dela.

---

## 7. Encontrados no teste — corrija se for barato

- **Colisão de palavras no hero:** em telas ~1440px, "Conhecimento" e "Antropoceno" se sobrepõem, e "Tecnologia" e "Sociedade" ficam quase encostadas. Aplique um teste de colisão entre os rótulos e empurre levemente os que se sobrepõem, mantendo o ponto-âncora no lugar original.
- **Drawer em telas estreitas:** abaixo de ~900px de largura o drawer ocupa mais da metade da tela e o universo fica espremido. Abaixo desse ponto ele deve virar um painel inferior (bottom sheet) ocupando ~60% da altura.
- **E-mail e telefone** continuam placeholder (`contato@exemplo.com.br`, `+55 (00) 00000-0000`) — mantenha, mas deixe marcado com `TODO(cliente)`.

---

## Critérios de aceite

- [ ] Existe **um único** `<LogoIMO />` no projeto, com I sólido, M pontilhado **completo** (2 hastes + 2 diagonais + vértice) e O com miolo, usado no preloader, hero, contato e footer.
- [ ] No drawer do universo, clicar numa palavra de `CONECTA COM` troca o conteúdo do drawer e o destaque no canvas, encadeadamente, quantas vezes o usuário quiser.
- [ ] Ao terminar de rolar a metodologia, o diagrama fica alinhado à direita da margem, **sem faixa de vazio sobrando de um lado só**, em 1280px, 1440px e 1920px.
- [ ] A seção de serviços cabe em uma tela de 900px de altura, com título e seletor sempre visíveis enquanto se interage com as bolas.
- [ ] **Todo** botão da seção de serviços — nós e sub-bolhas, incluindo ACOMPANHAMENTO DE OBRA — produz retorno visual ao clique.
- [ ] O footer tem a logo animada no centro, o Instagram na coluna de contato apontando para `https://www.instagram.com/imostudio.br/`, e nenhuma menção a Pinterest ou LinkedIn.
- [ ] A frase da cliente aparece integral no footer, sem marcação de placeholder.
- [ ] `prefers-reduced-motion` continua entregando a página completa e estática.
- [ ] `pnpm build` passa sem erro nem warning de tipo.