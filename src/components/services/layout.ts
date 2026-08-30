import type { ServiceBoardData, ServiceNodeData } from "@/content/imo";

/**
 * Geometria da prancha, em unidades do viewBox.
 * As proporções seguem a prancha ARQUITETURA & DESIGN enviada pela cliente:
 * timeline horizontal pontilhada na base, nós em alturas alternadas ligados
 * a ela por conector vertical, e sub-bolhas irradiando à direita do nó.
 */
export const BOARD = {
  w: 1400,
  h: 780,
  timelineY: 626,
  marginX: 78,
  /** Alturas dos centros dos nós — o ritmo desencontrado da prancha original. */
  lanes: [300, 246, 372, 232, 318, 268],
  radius: { primary: 96, normal: 70, sub: 52 },
  /** Distância do centro do nó ao centro das sub-bolhas. */
  fan: 172,
} as const;

/** Largura reservada para o texto de apoio, em unidades do viewBox. */
export const SUPPORT_WIDTH = 300;

export interface NodeLayout {
  node: ServiceNodeData;
  index: number;
  /**
   * O texto de apoio fica à esquerda do nó, como na prancha original — mas
   * cai para baixo quando não há folga até a borda (é o caso do primeiro nó).
   */
  supportSide: "left" | "below";
  /** Centro do círculo do nó. */
  cx: number;
  cy: number;
  r: number;
  /** Ponto de ancoragem na timeline. */
  anchorX: number;
  items: SubLayout[];
}

export interface SubLayout {
  n: number;
  title: string;
  detail?: string;
  strong?: readonly string[];
  expand: string;
  cx: number;
  cy: number;
  r: number;
  /** Lado para onde o texto de detalhe cresce. */
  side: "right";
}

/** Ângulos do leque de sub-bolhas, em graus, por quantidade de itens. */
function fanAngles(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [8];
  if (count === 2) return [-26, 30];
  if (count === 3) return [-40, 4, 46];
  const from = -52;
  const to = 66;
  return Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));
}

export function layoutBoard(board: ServiceBoardData): NodeLayout[] {
  const count = board.nodes.length;
  const usable = BOARD.w - BOARD.marginX * 2;

  return board.nodes.map((node, index) => {
    // Âncoras distribuídas com folga nas pontas; com 2 nós a prancha
    // fica equilibrada (o caso da prancha IMERSÃO, que chegou recortada).
    const t = count === 1 ? 0.5 : (index + 0.5) / count;
    const anchorX = BOARD.marginX + usable * t;
    const cy = BOARD.lanes[index % BOARD.lanes.length] ?? 300;
    const r = node.primary ? BOARD.radius.primary : BOARD.radius.normal;

    const angles = fanAngles(node.items.length);
    const items: SubLayout[] = node.items.map((item, i) => {
      const rad = ((angles[i] ?? 0) * Math.PI) / 180;
      return {
        n: item.n,
        title: item.title,
        detail: item.detail,
        strong: item.strong,
        expand: item.expand,
        cx: anchorX + Math.cos(rad) * (r + BOARD.fan),
        cy: cy + Math.sin(rad) * (r + BOARD.fan),
        r: BOARD.radius.sub,
        side: "right",
      };
    });

    const supportSide: "left" | "below" =
      anchorX - r - 24 - SUPPORT_WIDTH >= 8 ? "left" : "below";

    return { node, index, cx: anchorX, cy, r, anchorX, supportSide, items };
  });
}

/** Converte uma coordenada do viewBox em percentagem do contêiner. */
export const pctX = (x: number): string => `${(x / BOARD.w) * 100}%`;
export const pctY = (y: number): string => `${(y / BOARD.h) * 100}%`;

/** Converte um tamanho do viewBox em unidades de container-query. */
export const cqw = (units: number): string => `${round((units / BOARD.w) * 100)}cqw`;

/**
 * Tipografia da prancha: escala com a largura do quadro, mas presa entre um
 * mínimo e um máximo legíveis — o diagrama carrega texto, então proporção pura
 * quebraria a leitura nas pontas.
 */
export const cqFont = (units: number, min: number, max: number): string =>
  `clamp(${min}px, ${round((units / BOARD.w) * 100)}cqw, ${max}px)`;

const round = (n: number): number => Math.round(n * 1000) / 1000;
