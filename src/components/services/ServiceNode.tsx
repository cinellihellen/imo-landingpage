"use client";

import { splitStrong } from "@/lib/text";
import { SUPPORT_WIDTH, cqFont, cqw, pctX, pctY, type NodeLayout, type SubLayout } from "./layout";

interface ServiceNodeProps {
  layout: NodeLayout;
  boardId: string;
  open: boolean;
  dimmed: boolean;
  /** Pulso discreto no primeiro nó, indicando que a prancha é clicável. */
  hint: boolean;
  openItem: number | null;
  onToggle: () => void;
  onToggleItem: (n: number) => void;
}

/**
 * Um nó da prancha: o círculo de contorno pontilhado é um `<button>` real
 * sobreposto ao SVG, o que mantém foco, `aria-expanded` e `aria-controls`
 * funcionando sem abrir mão do desenho vetorial.
 */
export function ServiceNode({
  layout,
  boardId,
  open,
  dimmed,
  hint,
  openItem,
  onToggle,
  onToggleItem,
}: ServiceNodeProps) {
  const { node, cx, cy, r, items, supportSide } = layout;
  const panelId = `${boardId}-${node.id}-panel`;

  return (
    <div
      className="pointer-events-none absolute inset-0 transition-opacity duration-500"
      style={{ opacity: dimmed ? 0.35 : 1 }}
    >
      {/* Círculo principal — botão real sobre o desenho. */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        data-cursor="hover"
        data-node-hint={hint ? "" : undefined}
        className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-center"
        style={{
          left: pctX(cx),
          top: pctY(cy),
          width: cqw(r * 2),
          height: cqw(r * 2),
        }}
      >
        <span
          className="imo-node-label px-[7%] text-ink"
          style={{
            fontSize: node.primary ? cqFont(19, 11, 19) : cqFont(14.5, 9, 15),
            letterSpacing: "0.08em",
          }}
        >
          {node.title}
        </span>
      </button>

      {/* Texto de apoio — entra ao lado quando o nó abre. */}
      {node.support ? (
        <p
          data-node-support
          aria-hidden={!open}
          className="absolute text-center leading-[1.5] text-ink-60 transition-all duration-500"
          style={
            supportSide === "left"
              ? {
                  left: pctX(cx - r - 24),
                  top: pctY(cy),
                  transform: `translate(-100%, -50%) translateX(${open ? "0px" : "10px"})`,
                  width: cqw(SUPPORT_WIDTH),
                  fontSize: cqFont(16, 11, 16),
                  opacity: open ? 1 : 0,
                }
              : {
                  left: pctX(cx),
                  top: pctY(cy + r + 26),
                  transform: `translate(-50%, 0) translateY(${open ? "0px" : "10px"})`,
                  width: cqw(SUPPORT_WIDTH),
                  fontSize: cqFont(16, 11, 16),
                  opacity: open ? 1 : 0,
                }
          }
        >
          {node.support}
        </p>
      ) : null}

      {/* Sub-bolhas: irradiam em stagger a partir do nó. */}
      <div id={panelId} role="group" aria-label={`Itens de ${node.title}`} hidden={!open}>
        {items.map((item, i) => (
          <SubBubble
            key={`${item.n}-${item.title}`}
            item={item}
            index={i}
            open={open}
            expanded={openItem === item.n}
            id={`${boardId}-${node.id}-item-${item.n}`}
            onToggle={() => onToggleItem(item.n)}
          />
        ))}
      </div>
    </div>
  );
}

interface SubBubbleProps {
  item: SubLayout;
  index: number;
  open: boolean;
  expanded: boolean;
  id: string;
  onToggle: () => void;
}

function SubBubble({ item, index, open, expanded, id, onToggle }: SubBubbleProps) {
  const parts = splitStrong(item.detail ?? "", item.strong);

  return (
    <div
      data-sub-bubble
      data-sub-index={index}
      className="pointer-events-none absolute inset-0"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={id}
        data-cursor="hover"
        tabIndex={open ? 0 : -1}
        className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-center"
        style={{
          left: pctX(item.cx),
          top: pctY(item.cy),
          width: cqw(item.r * 2),
          height: cqw(item.r * 2),
        }}
      >
        <span
          className="imo-node-label px-[6%] text-ink"
          style={{ fontSize: cqFont(11.5, 8, 12), letterSpacing: "0.07em" }}
        >
          {item.title}
        </span>
      </button>

      {/* Numeração `1.` `2.` `3.` `4.` no canto inferior esquerdo, como na prancha. */}
      <span
        aria-hidden="true"
        className="absolute font-bold text-ink"
        style={{
          left: pctX(item.cx - item.r - 6),
          top: pctY(item.cy + item.r - 2),
          transform: "translate(-100%, 0)",
          fontSize: cqFont(18, 11, 18),
        }}
      >
        {item.n}.
      </span>

      {/* Descrição literal da prancha, ou o marcador `x` quando ela não existe. */}
      <div
        id={id}
        className="absolute -translate-y-1/2"
        style={{
          left: pctX(item.cx + item.r + 20),
          top: pctY(item.cy),
          width: cqw(330),
          fontSize: cqFont(16, 11, 16),
        }}
      >
        {item.detail ? (
          <p className="leading-[1.5] text-ink">
            {parts.map((part, i) => (
              <span key={i} className={part.bold ? "font-bold" : undefined}>
                {part.text}
              </span>
            ))}
          </p>
        ) : (
          <span aria-hidden="true" className="text-ink-60" style={{ fontSize: cqFont(18, 12, 18) }}>
            x
          </span>
        )}

        {/* Detalhe expandido ao clicar na sub-bolha. */}
        <p
          className="overflow-hidden leading-[1.5] text-ink-60 transition-all duration-500"
          style={{
            maxHeight: expanded ? cqw(260) : 0,
            opacity: expanded ? 1 : 0,
            marginTop: expanded ? cqw(12) : 0,
          }}
        >
          {item.expand}
        </p>
      </div>
    </div>
  );
}
