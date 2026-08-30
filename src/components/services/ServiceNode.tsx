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
  onHover: (id: string | null) => void;
}

/**
 * Um nó da prancha: o círculo de contorno pontilhado é um `<button>` real
 * sobreposto ao SVG, o que mantém foco, `aria-expanded` e `aria-controls`
 * funcionando sem abrir mão do desenho vetorial.
 *
 * Regra desta seção: **nenhum botão é clicável e mudo**. Todo clique produz
 * retorno visual — inclusive no nó sem sub-itens e nas sub-bolhas cujo único
 * conteúdo na prancha original é o marcador `x`.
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
  onHover,
}: ServiceNodeProps) {
  const { node, cx, cy, r, items, supportSide } = layout;
  const panelId = `${boardId}-${node.id}-panel`;
  const hasItems = items.length > 0;

  return (
    <div
      className="pointer-events-none absolute inset-0 transition-opacity duration-500"
      style={{ opacity: dimmed ? 0.35 : 1 }}
    >
      {/* Círculo principal — botão real sobre o desenho. */}
      <button
        type="button"
        onClick={onToggle}
        onPointerEnter={() => onHover(node.id)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(node.id)}
        onBlur={() => onHover(null)}
        aria-expanded={open}
        aria-controls={panelId}
        data-cursor="hover"
        data-node-hint={hint ? "" : undefined}
        className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-center"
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
            fontSize: node.primary ? cqFont(17, 11, 18) : cqFont(13, 9, 14),
            letterSpacing: "0.08em",
          }}
        >
          {node.title}
        </span>
      </button>

      {/* Conteúdo do nó. Sem sub-itens, o texto de apoio vira o card em destaque. */}
      <div id={panelId} role="group" aria-label={`Conteúdo de ${node.title}`} hidden={!open}>
        {node.support ? (
          <div
            data-node-support
            className="absolute transition-all duration-500"
            style={
              supportSide === "left"
                ? {
                    left: pctX(cx - r - 22),
                    top: pctY(cy),
                    transform: `translate(-100%, -50%) translateX(${open ? "0px" : "10px"})`,
                    width: cqw(SUPPORT_WIDTH),
                    opacity: open ? 1 : 0,
                  }
                : {
                    left: pctX(cx),
                    top: pctY(cy + r + 24),
                    transform: `translate(-50%, 0) translateY(${open ? "0px" : "10px"})`,
                    width: cqw(SUPPORT_WIDTH),
                    opacity: open ? 1 : 0,
                  }
            }
          >
            {hasItems ? (
              <p
                className="text-center leading-[1.5] text-ink-60"
                style={{ fontSize: cqFont(15, 11, 15) }}
              >
                {node.support}
              </p>
            ) : (
              /*
               * ACOMPANHAMENTO DE OBRA não tem sub-itens na prancha original.
               * Sem este card, o clique pareceria quebrado.
               */
              <div className="border-t border-ink/25 pt-[4%] text-left">
                <span
                  className="imo-node-label block text-ink-60"
                  style={{ fontSize: cqFont(11, 9, 11) }}
                >
                  Escopo
                </span>
                <p
                  className="mt-[3%] leading-[1.5] text-ink"
                  style={{ fontSize: cqFont(16, 12, 16) }}
                >
                  {node.support}
                </p>
              </div>
            )}
          </div>
        ) : null}

        {/* Sub-bolhas: irradiam em stagger a partir do nó. */}
        {items.map((item, i) => (
          <SubBubble
            key={`${item.n}-${item.title}`}
            item={item}
            index={i}
            open={open}
            expanded={openItem === item.n}
            /* Outra sub-bolha aberta: esta recua. */
            receded={openItem !== null && openItem !== item.n}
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
  receded: boolean;
  id: string;
  onToggle: () => void;
}

function SubBubble({ item, index, open, expanded, receded, id, onToggle }: SubBubbleProps) {
  const parts = splitStrong(item.detail ?? "", item.strong);

  return (
    <div
      data-sub-bubble
      data-sub-index={index}
      data-expanded={expanded ? "" : undefined}
      className="pointer-events-none absolute inset-0"
    >
      {/* Camada interna: o recuo é do React, a entrada em stagger é do GSAP. */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: receded ? 0.4 : 1 }}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={id}
          data-cursor="hover"
          tabIndex={open ? 0 : -1}
          className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-center"
          style={{
            left: pctX(item.cx),
            top: pctY(item.cy),
            width: cqw(item.r * 2),
            height: cqw(item.r * 2),
          }}
        >
          <span
            className="imo-node-label px-[6%] transition-colors duration-300"
            style={{
              fontSize: cqFont(10.5, 8, 11.5),
              letterSpacing: "0.07em",
              color: expanded ? "var(--color-ink)" : "var(--color-ink-60)",
            }}
          >
            {item.title}
          </span>
        </button>

        {/* Numeração `1.` `2.` `3.` `4.` no canto inferior esquerdo, como na prancha. */}
        <span
          aria-hidden="true"
          className="absolute font-bold text-ink transition-transform duration-300"
          style={{
            left: pctX(item.cx - item.r - 6),
            top: pctY(item.cy + item.r - 2),
            transform: `translate(-100%, 0) scale(${expanded ? 1.18 : 1})`,
            transformOrigin: "right top",
            fontSize: cqFont(16, 11, 16),
          }}
        >
          {item.n}.
        </span>

        {/* Descrição literal da prancha, ou o marcador `x` quando ela não existe. */}
        <div
          id={id}
          className="absolute -translate-y-1/2"
          style={{
            left: pctX(item.cx + item.r + 18),
            top: pctY(item.cy),
            width: cqw(320),
          }}
        >
          {item.detail ? (
            <p className="leading-[1.5] text-ink" style={{ fontSize: cqFont(15, 11, 15) }}>
              {parts.map((part, i) => (
                <span key={i} className={part.bold ? "font-bold" : undefined}>
                  {part.text}
                </span>
              ))}
            </p>
          ) : (
            /* Sem descrição na prancha: o `x` é o conteúdo, e cresce ao abrir. */
            <span
              aria-hidden="true"
              className="inline-block transition-all duration-500"
              style={{
                fontSize: expanded ? cqFont(26, 18, 26) : cqFont(17, 12, 17),
                color: expanded ? "var(--color-ink)" : "var(--color-ink-60)",
              }}
            >
              x
            </span>
          )}

          {/*
           * Detalhe expandido ao clicar na sub-bolha. O bloco é absoluto, então
           * não empurra nada: basta abrir por opacidade e altura em `em`
           * (unidade de container em `max-height` não resolve de forma
           * confiável aqui).
           */}
          <p
            className="overflow-hidden leading-[1.5] text-ink-60 transition-all duration-500"
            style={{
              maxHeight: expanded ? "14em" : 0,
              opacity: expanded ? 1 : 0,
              marginTop: expanded ? "0.7em" : 0,
              transform: expanded ? "translateY(0)" : "translateY(-4px)",
              fontSize: cqFont(14, 10.5, 14),
            }}
          >
            {item.expand}
          </p>
        </div>
      </div>
    </div>
  );
}
