/** Quebra um texto em linhas de no máximo `max` caracteres, sem cortar palavras. */
export function wrapText(text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > max && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Divide `text` nos trechos listados em `strong`, preservando a ordem,
 * para reproduzir o negrito que a prancha original traz em alguns itens.
 */
export function splitStrong(
  text: string,
  strong: readonly string[] | undefined,
): { text: string; bold: boolean }[] {
  if (!strong || strong.length === 0) return [{ text, bold: false }];
  const pattern = new RegExp(`(${strong.map(escapeRegExp).join("|")})`, "g");
  return text
    .split(pattern)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, bold: strong.includes(part) }));
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
