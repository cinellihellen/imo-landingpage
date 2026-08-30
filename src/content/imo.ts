/**
 * IMO — fonte única de conteúdo da landing page.
 *
 * REGRA DE OURO
 * -------------
 * • Palavras reais da cliente (17 palavras do universo, nós e sub-itens das pranchas,
 *   etapas da metodologia, taglines) vêm literalmente do briefing e NÃO devem ser
 *   alteradas, traduzidas ou "melhoradas".
 * • Todo texto corrido é placeholder e está marcado com `// TODO(cliente): texto definitivo`.
 *   Trocar a copy da página inteira = editar apenas este arquivo.
 */

/* ------------------------------------------------------------------ */
/* Marca                                                              */
/* ------------------------------------------------------------------ */

export const brand = {
  name: "IMO",
  /** Tagline literal da prancha ARQUITETURA & DESIGN — palavra da cliente. */
  taglineArquitetura:
    "NOSSO MÉTODO CONSISTE EM CONECTAR OS PONTOS DE FORMA MULTIDISCPLINAR PARA A CONSTRUÇÃO DE SEU PROJETO",
  /** Tagline literal da prancha IMERSÃO — palavra da cliente. */
  taglineImersao:
    "NOSSO MÉTODO CONSISTE EM CONECTAR PONTOS DE FORMA MULTIDISCIPLINAR PARA A CONSTRUÇÃO E ESTRUTURAÇÃO DE SEU PROJETO",
  /** Territórios do board da cliente: "IMO Studio Design + Wellness + Hospitality". */
  territories: ["Design", "Wellness", "Hospitality"] as const,
} as const;

/* ------------------------------------------------------------------ */
/* 1 — Hero / Universo IMO                                            */
/* ------------------------------------------------------------------ */

export type UniverseWordId =
  | "humano-maquina"
  | "humanidades"
  | "conhecimento"
  | "antropoceno"
  | "narrativas"
  | "transformacoes"
  | "pensamento-produtivo"
  | "comportamentos-humanos"
  | "memorias"
  | "esfera-social"
  | "novaceno"
  | "metamorfoses"
  | "natureza"
  | "realidade"
  | "estetica-digital"
  | "tecnologia"
  | "sociedade";

export interface UniverseWord {
  id: UniverseWordId;
  /** Palavra literal da cliente — intocável. */
  label: string;
  /** Posição normalizada 0–1 extraída de um frame do vídeo. */
  x: number;
  y: number;
  /** Lado em que o rótulo cresce a partir do ponto âncora. */
  align: "left" | "right";
  /**
   * Composição alternativa para viewport em retrato (< 768px). O arranjo do
   * vídeo é 4:3: transposto direto para uma tela estreita, as palavras se
   * sobrepõem. Aqui elas descem em constelação, uma por linha.
   */
  mobile: { x: number; y: number; align: "left" | "right" };
  /** 2–3 vizinhas conceituais — as linhas pontilhadas do hover ligam a estas. */
  neighbors: UniverseWordId[];
  /** TODO(cliente): texto definitivo */
  body: string;
}

export const universeWords: UniverseWord[] = [
  {
    id: "humano-maquina",
    label: "Humano-máquina",
    x: 0.08,
    y: 0.27,
    align: "left",
    mobile: { x: 0.06, y: 0.136, align: "left" },
    neighbors: ["tecnologia", "estetica-digital", "novaceno"],
    // TODO(cliente): texto definitivo
    body: "A fronteira entre gesto e algoritmo deixou de ser uma linha. Projetamos no ponto em que a ferramenta responde — e devolve algo que não estava no desenho.",
  },
  {
    id: "humanidades",
    label: "Humanidades",
    x: 0.25,
    y: 0.2,
    align: "left",
    mobile: { x: 0.1, y: 0.045, align: "left" },
    neighbors: ["conhecimento", "esfera-social", "narrativas"],
    // TODO(cliente): texto definitivo
    body: "Antes da planta existe uma pergunta sobre gente. Ler filosofia, história e antropologia é parte do método, não um adorno do discurso.",
  },
  {
    id: "narrativas",
    label: "Narrativas",
    x: 0.44,
    y: 0.32,
    align: "left",
    mobile: { x: 0.16, y: 0.227, align: "left" },
    neighbors: ["memorias", "humanidades", "estetica-digital"],
    // TODO(cliente): texto definitivo
    body: "Todo espaço conta alguma coisa antes de ser usado. Nosso trabalho é decidir o que ele conta — e para quem.",
  },
  {
    id: "conhecimento",
    label: "Conhecimento",
    x: 0.61,
    y: 0.21,
    align: "left",
    mobile: { x: 0.9, y: 0.0905, align: "right" },
    neighbors: ["humanidades", "pensamento-produtivo", "memorias"],
    // TODO(cliente): texto definitivo
    body: "Repertório não é acúmulo, é circulação. O que aprendemos em um projeto volta transformado no seguinte.",
  },
  {
    id: "antropoceno",
    label: "Antropoceno",
    x: 0.79,
    y: 0.22,
    align: "right",
    mobile: { x: 0.92, y: 0.1815, align: "right" },
    neighbors: ["novaceno", "natureza", "transformacoes"],
    // TODO(cliente): texto definitivo
    body: "Construir hoje é assinar um documento geológico. A pergunta sobre material vem antes da pergunta sobre estilo.",
  },
  {
    id: "transformacoes",
    label: "Transformações",
    x: 0.75,
    y: 0.35,
    align: "right",
    mobile: { x: 0.94, y: 0.2725, align: "right" },
    neighbors: ["metamorfoses", "antropoceno", "realidade"],
    // TODO(cliente): texto definitivo
    body: "Nenhum projeto entrega o espaço pronto. Entrega uma condição para que ele siga mudando com quem o habita.",
  },
  {
    id: "pensamento-produtivo",
    label: "Pensamento produtivo",
    x: 0.24,
    y: 0.42,
    align: "left",
    mobile: { x: 0.06, y: 0.318, align: "left" },
    neighbors: ["conhecimento", "comportamentos-humanos", "realidade"],
    // TODO(cliente): texto definitivo
    body: "Pensar até a coisa existir. A ideia só interessa quando encontra dimensão, custo, prazo e obra.",
  },
  {
    id: "comportamentos-humanos",
    label: "Comportamentos humanos",
    x: 0.88,
    y: 0.46,
    align: "right",
    mobile: { x: 0.96, y: 0.3635, align: "right" },
    neighbors: ["esfera-social", "sociedade", "pensamento-produtivo"],
    // TODO(cliente): texto definitivo
    body: "Observamos como as pessoas realmente usam o que já têm. O projeto começa nesse desvio entre o previsto e o vivido.",
  },
  {
    id: "memorias",
    label: "Memórias",
    x: 0.07,
    y: 0.56,
    align: "left",
    mobile: { x: 0.06, y: 0.409, align: "left" },
    neighbors: ["narrativas", "conhecimento", "natureza"],
    // TODO(cliente): texto definitivo
    body: "O que a casa lembra também é programa. Preservar não é congelar — é escolher o que segue junto.",
  },
  {
    id: "esfera-social",
    label: "Esfera social",
    x: 0.79,
    y: 0.62,
    align: "right",
    mobile: { x: 0.94, y: 0.4545, align: "right" },
    neighbors: ["sociedade", "comportamentos-humanos", "humanidades"],
    // TODO(cliente): texto definitivo
    body: "Todo interior tem uma vida pública. Onde as pessoas se encontram é uma decisão de projeto, não um resto de planta.",
  },
  {
    id: "novaceno",
    label: "Novaceno",
    x: 0.2,
    y: 0.71,
    align: "left",
    mobile: { x: 0.08, y: 0.5, align: "left" },
    neighbors: ["antropoceno", "humano-maquina", "tecnologia"],
    // TODO(cliente): texto definitivo
    body: "Depois do impacto, a convivência. Imaginar ambientes em que inteligência humana e artificial partilham o mesmo chão.",
  },
  {
    id: "metamorfoses",
    label: "Metamorfoses",
    x: 0.65,
    y: 0.75,
    align: "right",
    mobile: { x: 0.94, y: 0.5455, align: "right" },
    neighbors: ["transformacoes", "natureza", "realidade"],
    // TODO(cliente): texto definitivo
    body: "Matéria em processo: madeira que move, cal que respira, luz que muda o ambiente três vezes por dia.",
  },
  {
    id: "natureza",
    label: "Natureza",
    x: 0.09,
    y: 0.8,
    align: "left",
    mobile: { x: 0.06, y: 0.591, align: "left" },
    neighbors: ["antropoceno", "metamorfoses", "memorias"],
    // TODO(cliente): texto definitivo
    body: "Não como paisagem ao fundo da janela, mas como sistema que atravessa o projeto — clima, água, sombra, tempo.",
  },
  {
    id: "estetica-digital",
    label: "Estética digital",
    x: 0.31,
    y: 0.88,
    align: "left",
    mobile: { x: 0.1, y: 0.682, align: "left" },
    neighbors: ["tecnologia", "realidade", "humano-maquina"],
    // TODO(cliente): texto definitivo
    body: "A tela educou o olho antes da obra. Trabalhamos com essa expectativa, às vezes a favor, às vezes contra.",
  },
  {
    id: "tecnologia",
    label: "Tecnologia",
    x: 0.52,
    y: 0.9,
    align: "left",
    mobile: { x: 0.9, y: 0.7275, align: "right" },
    neighbors: ["humano-maquina", "estetica-digital", "novaceno"],
    // TODO(cliente): texto definitivo
    body: "Ferramenta, nunca argumento. Entra quando resolve alguma coisa que o desenho sozinho não resolveria.",
  },
  {
    id: "sociedade",
    label: "Sociedade",
    x: 0.68,
    y: 0.9,
    align: "right",
    mobile: { x: 0.14, y: 0.773, align: "left" },
    neighbors: ["esfera-social", "comportamentos-humanos", "humanidades"],
    // TODO(cliente): texto definitivo
    body: "Um projeto é uma posição. Escolher material, mão de obra e escala é escolher com quem se está.",
  },
  {
    id: "realidade",
    label: "Realidade",
    x: 0.84,
    y: 0.85,
    align: "right",
    mobile: { x: 0.92, y: 0.6365, align: "right" },
    neighbors: ["estetica-digital", "transformacoes", "pensamento-produtivo"],
    // TODO(cliente): texto definitivo
    body: "O canteiro corrige a prancheta. É lá que a ideia encontra o prumo, o orçamento e a mão que executa.",
  },
];

/** Posição normalizada do logo I O no hero — referência do frame do vídeo. */
export const universeLogo = { x: 0.53, y: 0.55 } as const;
/** Posição normalizada do "+" flutuante. */
export const universePlus = { x: 0.69, y: 0.1 } as const;

/** Mesmos elementos, recolocados para a composição em retrato. */
export const universeLogoMobile = { x: 0.5, y: 0.5 } as const;
export const universePlusMobile = { x: 0.52, y: 0.02 } as const;

export const hero = {
  // TODO(cliente): texto definitivo
  eyebrow: "Arquitetura, design de interiores e identidade de marca",
  /** Frase-eixo, literal da cliente. */
  title: "O UNIVERSO IMO",
  // TODO(cliente): texto definitivo
  hint: "Passe o mouse ou toque em uma palavra para ver as conexões",
  // TODO(cliente): texto definitivo
  scrollCue: "role",
} as const;

/* ------------------------------------------------------------------ */
/* 2 — Manifesto                                                      */
/* ------------------------------------------------------------------ */

export const manifesto = {
  label: "MANIFESTO_",
  /*
   * A frase que estava aqui virou copy definitiva e foi para o rodapé
   * (`contact.statement`). Este placeholder é outro para a página não repetir
   * o mesmo parágrafo duas vezes — ver README.
   */
  // TODO(cliente): texto definitivo
  text: "Conectar os pontos é ler o que já existe antes de propor o que virá: o terreno e a rotina, a marca e o gesto, o material e o tempo que ele leva para envelhecer bem. É desse cruzamento que sai o projeto — nunca de um repertório aplicado por cima.",
  // TODO(cliente): texto definitivo
  signature: "IMO — arquitetura, design de interiores e identidade de marca",
} as const;

/* ------------------------------------------------------------------ */
/* 3 — Metodologia                                                    */
/* ------------------------------------------------------------------ */

export type MethodStageKind = "stage" | "gate";

export interface MethodStage {
  id: string;
  /** Nome literal do diagrama da cliente. */
  title: string;
  kind: MethodStageKind;
  /** Legenda literal do diagrama (só nas etapas). */
  caption?: string;
  /** TODO(cliente): texto definitivo */
  body?: string;
}

export const methodology = {
  label: "METODOLOGIA_",
  /** Legenda literal do rodapé do diagrama original. */
  footnote: "A one-fits-all Design Process",
  // TODO(cliente): texto definitivo
  intro:
    "Cinco movimentos, uma linha só. Ela nasce da dispersão, aperta o passo em cada portão de decisão, dá a volta quantas vezes for preciso e só então se abre em soluções.",
  stages: [
    {
      id: "discover",
      title: "DISCOVER",
      kind: "stage",
      caption: "Insights",
      // TODO(cliente): texto definitivo
      body: "Levantamento amplo: perfil, referências, restrições, terreno, marca. Muita informação solta, ainda sem hierarquia.",
    },
    {
      id: "define",
      title: "DEFINE",
      kind: "gate",
      // TODO(cliente): texto definitivo
      body: "O primeiro corte. O que entra no escopo e o que fica de fora.",
    },
    {
      id: "create",
      title: "CREATE",
      kind: "stage",
      caption: "Ideas",
      // TODO(cliente): texto definitivo
      body: "Iteração em laço: estudo, crítica, refazer. A volta é o método, não o atraso.",
    },
    {
      id: "validate",
      title: "VALIDATE",
      kind: "gate",
      // TODO(cliente): texto definitivo
      body: "Aferição com cliente, custo e execução antes de seguir.",
    },
    {
      id: "implement",
      title: "IMPLEMENT",
      kind: "stage",
      caption: "Solutions",
      // TODO(cliente): texto definitivo
      body: "A linha vira sólida e se ramifica: projeto executivo, complementares e obra caminhando juntos.",
    },
  ] satisfies MethodStage[],
} as const;

/* ------------------------------------------------------------------ */
/* 4 — Serviços (as pranchas / "as bolas")                            */
/* ------------------------------------------------------------------ */

export interface ServiceItem {
  /** Numeração literal da prancha: 1. 2. 3. 4. */
  n: number;
  /** Título literal do sub-item — intocável. */
  title: string;
  /**
   * Descrição literal ao lado do item na prancha, quando existe.
   * Quando ausente, a prancha original traz o marcador `x`.
   */
  detail?: string;
  /** Trechos em negrito dentro de `detail`, como na prancha original. */
  strong?: string[];
  /** TODO(cliente): texto definitivo — detalhe expandido ao clicar na sub-bolha. */
  expand: string;
}

export interface ServiceNodeData {
  id: string;
  /** Título literal do nó — intocável. */
  title: string;
  /** Texto de apoio literal da prancha, quando existe. */
  support?: string;
  /** Nó de destaque da prancha (contorno pontilhado mais forte, círculo maior). */
  primary?: boolean;
  items: ServiceItem[];
}

export interface ServiceBoardData {
  id: string;
  /** Parte leve do título: `SERVIÇOS_` */
  label: string;
  /** Parte bold do título — literal da cliente. */
  name: string;
  /** Subtítulo literal da prancha. */
  subtitle: string;
  /** TODO(cliente): texto definitivo — nota curta abaixo do seletor. */
  note: string;
  nodes: ServiceNodeData[];
}

export const servicesLabel = "SERVIÇOS_";

export const serviceBoards: ServiceBoardData[] = [
  {
    id: "arquitetura",
    label: servicesLabel,
    name: "ARQUITETURA & DESIGN",
    subtitle: brand.taglineArquitetura,
    // TODO(cliente): texto definitivo
    note: "Da leitura do cliente ao acompanhamento de obra. Clique em um nó para abrir a etapa.",
    nodes: [
      {
        id: "pesquisa",
        title: "TRABALHO DE PESQUISA",
        support:
          "Conectar os pontos e relacionar perfil/marca do cliente com diretrizes projetuais.",
        items: [
          {
            n: 1,
            title: "ANÁLISE",
            detail: "Análise e Diagnóstico",
            // TODO(cliente): texto definitivo
            expand:
              "Leitura do perfil, do repertório e do modo de viver. Levantamento do existente e das referências que o cliente já carrega.",
          },
          {
            n: 2,
            title: "DIAGNÓSTICO",
            detail: "Análise e Diagnóstico",
            // TODO(cliente): texto definitivo
            expand:
              "Síntese do que foi levantado em diretrizes projetuais claras — o documento que orienta todas as decisões seguintes.",
          },
        ],
      },
      {
        id: "arquitetura-interiores",
        title: "ARQUITETURA + INTERIORES",
        support: "Etapa de desenvolvimento do escopo definido para projeto.",
        primary: true,
        items: [
          {
            n: 1,
            title: "ESTUDO PRELIMINAR",
            detail: "Moodboard + Estudo de Layout + Vistas + Vídeo (sob demanda)",
            strong: ["Moodboard", "Vistas"],
            // TODO(cliente): texto definitivo
            expand:
              "Primeira materialização do diagnóstico: atmosfera, distribuição e volumetria em estudo, para discussão aberta com o cliente.",
          },
          {
            n: 2,
            title: "ESTUDO CONCEITUAL",
            // TODO(cliente): texto definitivo
            expand:
              "Consolidação do partido: a ideia que organiza o projeto e explica cada escolha adiante.",
          },
          {
            n: 3,
            title: "ANTE PROJETO",
            // TODO(cliente): texto definitivo
            expand:
              "Definição de plantas, cortes, materiais e sistemas. O projeto ganha medida, custo e viabilidade.",
          },
          {
            n: 4,
            title: "PROJETO EXECUTIVO",
            // TODO(cliente): texto definitivo
            expand:
              "Detalhamento completo para obra: pranchas, especificações e memoriais prontos para orçamento e execução.",
          },
        ],
      },
      {
        id: "complementares",
        title: "PROJETOS COMPLEMENTARES",
        support:
          "Será avaliado a necessidade de projetos complementares ao arquitônico para futura compatibilização",
        items: [
          {
            n: 1,
            title: "ESTUDO PRELIMINAR",
            // TODO(cliente): texto definitivo
            expand:
              "Escopo dos complementares — estrutura, elétrica, hidráulica, luminotécnico, climatização — e o plano de compatibilização com o arquitetônico.",
          },
        ],
      },
      {
        id: "obra",
        title: "ACOMPANHAMENTO DE OBRA",
        support: "Orientamos as equipes homologadas durante a execução",
        items: [],
      },
    ],
  },
  {
    id: "imersao",
    label: servicesLabel,
    name: "IMERSÃO",
    subtitle: brand.taglineImersao,
    // TODO(cliente): texto definitivo
    note: "Identidade e experiência de marca. Clique em um nó para abrir a etapa.",
    nodes: [
      {
        id: "branding",
        title: "BRANDING",
        support: "Etapa de criação de identidade de marca ou retrofit",
        primary: true,
        items: [
          {
            n: 1,
            title: "NAMING",
            // TODO(cliente): texto definitivo
            expand:
              "Construção do nome a partir do território conceitual da marca — som, sentido, disponibilidade e resistência ao tempo.",
          },
          {
            n: 2,
            title: "LOGO",
            // TODO(cliente): texto definitivo
            expand:
              "Desenho da marca e do sistema mínimo que a sustenta: versões, reduções, áreas de respiro e aplicação.",
          },
          {
            n: 3,
            title: "PALETA DE CORES",
            // TODO(cliente): texto definitivo
            expand:
              "Definição cromática para impresso, tela e ambiente construído, com as regras de uso que mantêm a marca reconhecível.",
          },
          {
            n: 4,
            title: "STORYTELLING",
            // TODO(cliente): texto definitivo
            expand:
              "A narrativa que a marca conta de si — origem, posição e tom de voz — pronta para virar texto, espaço e material.",
          },
        ],
      },
      {
        id: "experiencia",
        title: "EXPERIÊNCIA DA MARCA",
        items: [
          {
            n: 1,
            title: "ESSÊNCIA",
            // TODO(cliente): texto definitivo
            expand:
              "O núcleo que não muda quando tudo em volta muda: o que a marca é antes de qualquer aplicação.",
          },
          {
            n: 4,
            title: "PLAYLIST",
            // TODO(cliente): texto definitivo
            expand:
              "Curadoria sonora do ambiente. A trilha faz parte da identidade tanto quanto a luz e o material.",
          },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 5 — Projetos                                                       */
/* ------------------------------------------------------------------ */

export interface ProjectItem {
  id: string;
  /** TODO(cliente): texto definitivo */
  title: string;
  /** TODO(cliente): texto definitivo */
  meta: string;
  /** TODO(cliente): texto definitivo */
  year: string;
  /** Proporção do bloco no grid editorial. */
  span: "tall" | "wide" | "square";
  /** Placeholder até a cliente enviar as fotos. */
  placeholder: "[IMAGEM DO PROJETO]";
}

export const projects = {
  label: "PROJETOS_",
  // TODO(cliente): texto definitivo
  intro: "Seleção de obras e identidades. Imagens definitivas a receber.",
  items: [
    {
      id: "p1",
      // TODO(cliente): texto definitivo
      title: "Casa Pátio",
      // TODO(cliente): texto definitivo
      meta: "Residencial · Arquitetura + Interiores",
      // TODO(cliente): texto definitivo
      year: "2024",
      span: "tall",
      placeholder: "[IMAGEM DO PROJETO]",
    },
    {
      id: "p2",
      // TODO(cliente): texto definitivo
      title: "Estúdio Vãos",
      // TODO(cliente): texto definitivo
      meta: "Corporativo · Interiores",
      // TODO(cliente): texto definitivo
      year: "2024",
      span: "square",
      placeholder: "[IMAGEM DO PROJETO]",
    },
    {
      id: "p3",
      // TODO(cliente): texto definitivo
      title: "Hotel Serra",
      // TODO(cliente): texto definitivo
      meta: "Hospitality · Branding + Interiores",
      // TODO(cliente): texto definitivo
      year: "2023",
      span: "wide",
      placeholder: "[IMAGEM DO PROJETO]",
    },
    {
      id: "p4",
      // TODO(cliente): texto definitivo
      title: "Clínica Repouso",
      // TODO(cliente): texto definitivo
      meta: "Wellness · Arquitetura",
      // TODO(cliente): texto definitivo
      year: "2023",
      span: "square",
      placeholder: "[IMAGEM DO PROJETO]",
    },
    {
      id: "p5",
      // TODO(cliente): texto definitivo
      title: "Marca Lastro",
      // TODO(cliente): texto definitivo
      meta: "Imersão · Identidade de marca",
      // TODO(cliente): texto definitivo
      year: "2022",
      span: "tall",
      placeholder: "[IMAGEM DO PROJETO]",
    },
  ] satisfies ProjectItem[],
} as const;

/* ------------------------------------------------------------------ */
/* 6 — Sobre / Territórios                                            */
/* ------------------------------------------------------------------ */

export const about = {
  label: "TERRITÓRIOS_",
  // TODO(cliente): texto definitivo
  intro:
    "Três frentes que se atravessam. Raramente um projeto pertence a uma só.",
  blocks: [
    {
      id: "design",
      /** Território literal do board da cliente. */
      title: "Design",
      // TODO(cliente): texto definitivo
      body: "Arquitetura e interiores com desenho detalhado até o último encaixe. Do partido ao rodapé.",
    },
    {
      id: "wellness",
      title: "Wellness",
      // TODO(cliente): texto definitivo
      body: "Ambientes pensados a partir do corpo: luz, silêncio, temperatura e o tempo que se passa dentro deles.",
    },
    {
      id: "hospitality",
      title: "Hospitality",
      // TODO(cliente): texto definitivo
      body: "Hospedagem, gastronomia e varejo — onde a identidade de marca e o espaço construído precisam dizer a mesma coisa.",
    },
  ],
  /** TODO(cliente): números definitivos — placeholders declarados. */
  stats: [
    { id: "anos", value: 12, suffix: "", label: "anos de estúdio", placeholder: true },
    { id: "projetos", value: 80, suffix: "+", label: "projetos entregues", placeholder: true },
    { id: "clientes", value: 45, suffix: "", label: "clientes atendidos", placeholder: true },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* 7 — Contato / Footer                                               */
/* ------------------------------------------------------------------ */

export const contact = {
  label: "CONTATO_",
  // TODO(cliente): texto definitivo
  headline: "Vamos conectar os pontos do seu projeto",
  // TODO(cliente): texto definitivo
  body: "Conte o ponto de partida — terreno, imóvel, marca ou só uma intenção. Respondemos com uma leitura inicial e o escopo possível.",
  cta: {
    // TODO(cliente): texto definitivo
    label: "INICIAR CONVERSA",
    // TODO(cliente): e-mail definitivo
    href: "mailto:contato@exemplo.com.br",
  },
  fields: [
    // TODO(cliente): dados definitivos
    { id: "email", label: "E-mail", value: "contato@exemplo.com.br", href: "mailto:contato@exemplo.com.br" },
    // TODO(cliente): dados definitivos
    { id: "telefone", label: "Telefone", value: "+55 (00) 00000-0000", href: "tel:+550000000000" },
    // TODO(cliente): dados definitivos
    { id: "estudio", label: "Estúdio", value: "Cidade · Estado, Brasil", href: null },
  ],
  /** Perfil real da cliente — não é placeholder. */
  instagram: {
    label: "Instagram",
    handle: "@imostudio.br",
    href: "https://www.instagram.com/imostudio.br/",
  },
  /**
   * Copy REAL da cliente — não mexer e não marcar como placeholder.
   * (Pinterest e LinkedIn saíram: o estúdio ainda não tem essas contas.)
   */
  statement:
    "Um projeto não começa numa planta. Começa numa conversa sobre como alguém quer viver, trabalhar ou receber, e no trabalho paciente de conectar os pontos entre repertório, comportamento e matéria até que o espaço faça sentido antes mesmo de existir.",
  signature: {
    name: "IMO",
    rest: "— estúdio de arquitetura, design e identidade de marca",
  },
} as const;

/* ------------------------------------------------------------------ */
/* Navegação / indicador de progresso                                 */
/* ------------------------------------------------------------------ */

export const sections = [
  { id: "universo", label: "Universo" },
  { id: "manifesto", label: "Manifesto" },
  { id: "metodologia", label: "Metodologia" },
  { id: "servicos", label: "Serviços" },
  { id: "projetos", label: "Projetos" },
  { id: "territorios", label: "Territórios" },
  { id: "contato", label: "Contato" },
] as const;

export const meta = {
  title: "IMO — Arquitetura, Design e Identidade de Marca",
  // TODO(cliente): texto definitivo
  description:
    "Estúdio de arquitetura, design de interiores e construção de identidade de marca. Nosso método consiste em conectar os pontos de forma multidisciplinar.",
} as const;
