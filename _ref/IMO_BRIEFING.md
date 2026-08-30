# IMO — Briefing consolidado para a landing page

> Documento de referência extraído dos materiais enviados pela cliente (1 vídeo + 3 imagens + 2 links de inspiração).
> Serve de fonte única de verdade para o conteúdo, a direção de arte e as interações da landing page.

---

## 1. A marca

**IMO** — estúdio que atua em **arquitetura, design de interiores e construção de identidade de marca**.
O board da cliente no Pinterest se chama **"IMO Studio Design + Wellness + Hospitality"**, o que indica os três territórios de atuação: **Design, Wellness e Hospitality**.

O posicionamento aparece explicitamente nas duas pranchas de serviços:

> **"Nosso método consiste em conectar os pontos de forma multidisciplinar para a construção e estruturação de seu projeto."**

Essa frase é o eixo conceitual de tudo: **conectar pontos**. Ela justifica a linguagem gráfica inteira (pontos, órbitas, linhas pontilhadas, nós de uma timeline) e deve guiar a metáfora da landing page.

### Logotipo — **I + M + O**

O logo tem **três letras**, não duas. O **M é desenhado inteiramente em linha pontilhada**, o que o faz passar despercebido à primeira vista.

- **I** — barra vertical sólida, preta, de cantos retos.
- **M** — pontilhado, atrás e ao redor do I e do O:
  - haste vertical esquerda, do topo à base;
  - diagonal descendo a 45° do topo da haste esquerda até um **vértice** na parte de baixo, no meio;
  - diagonal subindo do vértice até o topo da haste direita;
  - haste vertical direita, que **desce por dentro do O e termina no ponto central dele**.
- **O** — anel de traço grosso, cujo **ponto central é o término da haste direita do M**.
- **5 pontos-âncora sólidos e maiores** marcam os vértices do M: topo e base da haste esquerda, o vértice inferior do meio, o topo da haste direita, e o miolo do O.

O achado da marca é esse: **a última perna do M vira o miolo do O**. A primeira diagonal cruza a barra do I — é intencional.

Geometria de referência, medida na marca do canto inferior direito da prancha de Arquitetura & Design (viewBox `28 10 74 84`):

```svg
<g stroke="currentColor" stroke-width="1" stroke-dasharray="1 6" stroke-linecap="round">
  <line x1="31"   y1="26" x2="31"   y2="66"/>   <!-- haste esquerda do M -->
  <line x1="31"   y1="26" x2="54.5" y2="50"/>   <!-- diagonal descendente -->
  <line x1="54.5" y1="50" x2="78"   y2="26"/>   <!-- diagonal ascendente -->
  <line x1="78"   y1="26" x2="78"   y2="70"/>   <!-- haste direita, até o miolo do O -->
</g>
<g fill="currentColor">
  <circle cx="31" cy="26" r="1.8"/><circle cx="31" cy="66" r="1.8"/>
  <circle cx="54.5" cy="50" r="1.8"/><circle cx="78" cy="26" r="1.8"/>
</g>
<rect x="42.5" y="13.5" width="7" height="38.5" fill="currentColor"/>       <!-- I -->
<circle cx="78" cy="70" r="18.04" stroke="currentColor" stroke-width="7.92"/> <!-- O -->
<circle cx="78" cy="70" r="3" fill="currentColor"/>                          <!-- miolo -->
```

O logo **não foi enviado como arquivo vetorial** — essa reconstrução vale até a cliente mandar o original.

---

## 2. O "Universo IMO" (vídeo `univers_imo_1.mp4`)

**Especificações do arquivo:** 768 × 576 px, 24 fps, 3,75 s, H.264 — é um **loop curto**.

### O que acontece na tela

- Fundo **off-white levemente acinzentado** (papel), tudo em **preto**.
- No centro, o **logo I O** parado, como um sol.
- Ao redor, **órbitas elípticas em linha pontilhada cinza-claro**, inclinadas em ângulos diferentes e se cruzando umas com as outras — parecem órbitas planetárias vistas em perspectiva.
- Sobre as órbitas correm **partículas pretas** de tamanhos variados (de 1px a ~8px). Elas viajam em **cardumes/rastros**: vários pontos em fila, com espaçamento e escala decrescentes, criando um efeito de cometa.
- **17 palavras-conceito** ficam ancoradas em posições fixas ao longo das órbitas, cada uma marcada por **um ponto sólido**. As palavras não se movem; as partículas passam por elas.
- Um **"+"** preto pequeno flutua no topo, fora das órbitas — um elemento gráfico de pontuação.
- Tipografia das palavras: sans-serif neo-grotesca, peso regular, corpo pequeno, cor preta, sem caixa alta.

### As 17 palavras do universo IMO

Estas são palavras **reais da cliente** — não devem ser inventadas nem substituídas:

| # | Palavra |
|---|---|
| 1 | Humano-máquina |
| 2 | Humanidades |
| 3 | Conhecimento |
| 4 | Antropoceno |
| 5 | Narrativas |
| 6 | Transformações |
| 7 | Pensamento produtivo |
| 8 | Comportamentos humanos |
| 9 | Memórias |
| 10 | Esfera social |
| 11 | Novaceno |
| 12 | Metamorfoses |
| 13 | Natureza |
| 14 | Realidade |
| 15 | Estética digital |
| 16 | Tecnologia |
| 17 | Sociedade |

> **Leitura conceitual:** o repertório mistura tecnologia (humano-máquina, estética digital, tecnologia), ecologia/tempo geológico (antropoceno, novaceno, natureza) e ciências humanas (humanidades, memórias, narrativas, esfera social). É um estúdio que se posiciona pelo pensamento, não só pelo acabamento.

### Posições aproximadas (referência de layout, canvas 768×576 → normalizado 0–1)

Extraídas de um frame do vídeo, para reconstruir a composição com fidelidade:

| Palavra | x | y |
|---|---|---|
| Humano-máquina | 0.08 | 0.27 |
| Humanidades | 0.25 | 0.20 |
| Narrativas | 0.44 | 0.32 |
| Conhecimento | 0.61 | 0.21 |
| Antropoceno | 0.79 | 0.22 |
| Transformações | 0.75 | 0.35 |
| Pensamento produtivo | 0.24 | 0.42 |
| Comportamentos humanos | 0.88 | 0.46 |
| Memórias | 0.07 | 0.56 |
| Esfera social | 0.79 | 0.62 |
| Novaceno | 0.20 | 0.71 |
| Metamorfoses | 0.65 | 0.75 |
| Natureza | 0.09 | 0.80 |
| Estética digital | 0.31 | 0.88 |
| Tecnologia | 0.52 | 0.90 |
| Sociedade | 0.68 | 0.90 |
| Realidade | 0.84 | 0.85 |
| **Logo I O (centro)** | **0.53** | **0.55** |
| **"+"** | **0.69** | **0.10** |

---

## 3. As pranchas de serviços (as "bolas")

As duas imagens de serviço usam **exatamente a mesma gramática visual**:

- Uma **linha do tempo horizontal pontilhada** atravessando a base, com **seta** na ponta direita.
- **Nós principais** na linha do tempo (círculos maiores, contorno pontilhado, título em caixa alta e negrito no centro).
- Cada nó se liga por uma **linha vertical pontilhada** até a timeline.
- Ao redor de cada nó, **sub-bolhas menores** (também com contorno pontilhado) numeradas `1.` `2.` `3.` `4.`, cada uma com um **`x`** ou uma **descrição em texto** ao lado.
- **Textos de apoio** em cinza-escuro, corpo pequeno, alinhamento centralizado, flutuando ao redor dos nós.
- Título da prancha embaixo: `SERVIÇOS_` em peso leve + o nome da área em **negrito**.

> **É essa estrutura que a cliente quer viva na landing page:** os círculos devem existir na tela, ser **clicáveis**, e **abrir/expandir** para revelar o conteúdo da etapa.

### 3.1 `SERVIÇOS_ ARQUITETURA & DESIGN`

Subtítulo: *"NOSSO MÉTODO CONSISTE EM CONECTAR OS PONTOS DE FORMA MULTIDISCIPLINAR PARA A CONSTRUÇÃO DE SEU PROJETO"*

**Nó 1 — TRABALHO DE PESQUISA**
Texto de apoio: *"Conectar os pontos e relacionar perfil/marca do cliente com diretrizes projetuais."*
- `1.` **ANÁLISE** — Análise e Diagnóstico
- `2.` **DIAGNÓSTICO** — Análise e Diagnóstico

**Nó 2 — ARQUITETURA + INTERIORES** *(nó principal, círculo com contorno pontilhado mais forte)*
Texto de apoio: *"Etapa de desenvolvimento do escopo definido para projeto."*
- `1.` **ESTUDO PRELIMINAR** — **Moodboard** + Estudo de Layout + **Vistas** + Vídeo (sob demanda)
- `2.` **ESTUDO CONCEITUAL** — `x`
- `3.` **ANTE PROJETO** — `x`
- `4.` **PROJETO EXECUTIVO** — `x`

**Nó 3 — PROJETOS COMPLEMENTARES**
Texto de apoio: *"Será avaliado a necessidade de projetos complementares ao arquitônico para futura compatibilização"*
- `1.` **ESTUDO PRELIMINAR** — `x`

**Nó 4 — ACOMPANHAMENTO DE OBRA**
Texto de apoio: *"Orientamos as equipes homologadas durante a execução"*

### 3.2 `SERVIÇOS_ IMERSÃO`

Subtítulo: *"NOSSO MÉTODO CONSISTE EM CONECTAR PONTOS DE FORMA MULTIDISCIPLINAR PARA A CONSTRUÇÃO E ESTRUTURAÇÃO DE SEU PROJETO"*

**Nó 1 — BRANDING** *(nó principal)*
Texto de apoio: *"Etapa de criação de identidade de marca ou retrofit"*
- `1.` **NAMING** — `x`
- `2.` **LOGO** — `x`
- `3.` **PALETA DE CORES** — `x`
- `4.` **STORYTELLING** — `x`

**Nó 2 — EXPERIÊNCIA DA MARCA**
- `1.` **ESSÊNCIA**
- `4.` **PLAYLIST** — `x`

> ⚠️ **Recorte:** a prancha de IMERSÃO existe apenas neste recorte — é assim que ela chegou, não há versão completa. O que estava cortado na lateral direita (os itens `2.` e `3.` de EXPERIÊNCIA DA MARCA e um terceiro nó ilegível) **fica de fora**. Construa a prancha com o que está legível: **BRANDING** com seus 4 itens e **EXPERIÊNCIA DA MARCA** com ESSÊNCIA e PLAYLIST. Não invente nós nem crie placeholders para o que foi cortado.

---

## 4. A metodologia (terceira imagem)

Um diagrama linear em três atos, com dois "portões" entre eles:

```
DISCOVER  →│ DEFINE │→  CREATE  →│ VALIDATE │→  IMPLEMENT
 Insights                Ideas                  Solutions
```

Legenda do rodapé: *"A one-fits-all Design Process"*

**Como cada etapa é desenhada:**

1. **DISCOVER / Insights** — uma **nuvem dispersa de pontos** (dezenas de círculos de tamanhos e opacidades variados) que vai se **afunilando** da esquerda para a direita, convergindo em um único ponto. Metáfora: caos de informação virando foco.
2. **DEFINE** — uma **linha vertical fina cinza**, com o rótulo em vertical. É um portão, não uma etapa.
3. **CREATE / Ideas** — um **laço/loop tracejado** (três elipses concêntricas em tracejado, ligeiramente desalinhadas) formado pela mesma linha que vinha da esquerda. Metáfora: iteração.
4. **VALIDATE** — segunda **linha vertical** / portão.
5. **IMPLEMENT / Solutions** — a linha tracejada vira **sólida** e se abre em **três curvas em S** (uma forte no centro, duas claras acima e abaixo), subindo à direita. Metáfora: crescimento e ramificação em soluções.

**A linha é contínua do início ao fim** — nasce dos pontos do Discover, atravessa o loop do Create e termina nas curvas do Implement. Esse é o detalhe que faz o diagrama funcionar e é o que deve ser animado (uma única path SVG desenhada por scroll).

> **Nota de cor — decidido:** esta é a única peça do material em **vermelho/coral** (aprox. `#F2333F`) e **não representa a identidade da IMO**. A marca é **off-white com preto, ponto final**. O diagrama deve ser **redesenhado na paleta da IMO**; o coral não entra na página.

---

## 5. Direção de arte

### Paleta

| Token | Valor sugerido | Uso |
|---|---|---|
| `--bone` | `#EFEEEA` | fundo padrão (papel off-white do vídeo) |
| `--bone-2` | `#F6F5F2` | fundo de seções alternadas |
| `--ink` | `#0B0B0B` | tipografia, logo, pontos sólidos |
| `--ink-60` | `rgba(11,11,11,.6)` | textos de apoio |
| `--dot` | `#B9B8B3` | linhas pontilhadas, órbitas, contornos de círculo |

**Regra de cor (confirmada pela cliente):** a interface da IMO é **off-white e preto, sem exceção**. Não existe cor de acento. A única cor que entra na página vem **de dentro das imagens de projeto** (fotos de obra, moodboards) — e ela fica contida dentro do frame da imagem, nunca vaza para tipografia, traços, botões ou fundos.

Alta pureza: **sem gradientes, sem sombras, sem cantos arredondados em cards**. Tudo é linha, ponto e tipografia.

### Tipografia

- Uma **sans neo-grotesca** de baixo contraste, com boa variação de peso. Sugestões: *Neue Haas Grotesk / Helvetica Now / Inter / Suisse Int'l*. Em Google Fonts: **Inter** ou **Archivo** resolvem bem.
- **Títulos de seção** no padrão da cliente: `SERVIÇOS_` em peso leve (300) + palavra-chave em **bold**, tudo em caixa alta, com **underscore literal** como separador.
- **Rótulos dos nós**: caixa alta, bold, corpo pequeno (11–13px), `letter-spacing: .08em`.
- **Textos de apoio**: caixa baixa, regular, corpo pequeno, `line-height: 1.5`, alinhamento centralizado.
- **Numeração** em bold seguida de ponto: `1.` `2.` `3.` `4.`

### Vocabulário gráfico (reutilizável em toda a página)

- **Círculo pontilhado** — `border: 1px dashed` não serve: no material os pontos são **redondos e espaçados**, feitos com `stroke-dasharray: 1 6` + `stroke-linecap: round` em SVG.
- **Linha do tempo horizontal pontilhada** com nó sólido (•) em cada ancoragem e **seta** na ponta.
- **Conector vertical pontilhado** ligando cada nó à timeline.
- **Ponto sólido** como marcador de conceito.
- **`x`** como marcador de item de escopo.
- **`+`** flutuante como pontuação gráfica.
- **Grão / textura de papel** muito sutil em overlay (opcional, reforça o ar de prancha impressa).

---

## 6. Referências de movimento

A cliente havia enviado dois pins do Pinterest como inspiração; eles **foram descartados** (o Pinterest exige login para exibir o pin fora do app). A referência de movimento é **exclusivamente o vídeo `univers_imo_1.mp4`** — que já é forte e suficiente.

O que o vídeo define como linguagem de movimento:

- Movimento **lento, contínuo e cíclico** — nada de easing agressivo ou bounce.
- **Partículas em rastro** ao longo de trajetórias fixas.
- **Elementos fixos** (palavras, logo) contra **elementos móveis** (partículas) — o contraste é o efeito.
- Loop curto e imperceptível: começo e fim se encontram.

---

## 7. O que a cliente pediu explicitamente

1. Landing page **extremamente interativa e animada**, "de impressionar".
2. O **universo IMO do vídeo** deve estar na página.
3. As **pranchas de serviço com as bolas** devem existir na página e ser **interativas** — o usuário **clica e abre**.
4. A **metodologia** (Discover / Define / Create / Validate / Implement) deve estar representada.
5. **Não há conteúdo textual** definido — todo texto corrido é **placeholder**.

## 8. O que ainda falta da cliente

- [ ] Logo em **SVG/AI** vetorial.
- [ ] Textos reais: manifesto, sobre, descrições de serviço, CTA.
- [ ] Imagens de **projetos/portfólio** (a página vai precisar de uma seção de obras).
- [ ] Dados de contato, redes sociais, e-mail.
- [ ] Fonte oficial da marca (ou autorização para usar uma substituta).