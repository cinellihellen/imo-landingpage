import type { ReactNode } from "react";

interface SectionTitleProps {
  /** Parte leve, com o underscore literal: `SERVIÇOS_`, `METODOLOGIA_`… */
  label: string;
  /** Parte em bold — normalmente o nome da área. */
  name?: string;
  id?: string;
  as?: "h2" | "h3";
  className?: string;
  children?: ReactNode;
}

/**
 * Título de seção no padrão da cliente: peso 300 + palavra-chave em 700,
 * caixa alta, letter-spacing .06em, com o underscore literal.
 */
export function SectionTitle({
  label,
  name,
  id,
  as: Tag = "h2",
  className = "",
  children,
}: SectionTitleProps) {
  return (
    <Tag id={id} className={`imo-section-title ${className}`}>
      {label}
      {name ? <> <strong>{name}</strong></> : null}
      {children}
    </Tag>
  );
}
