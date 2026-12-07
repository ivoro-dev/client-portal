export type TextPiece = { text: string; href?: string };

/** Splits text into plain pieces and http(s) links. Trailing punctuation is left outside the link. */
export function splitLinks(input: string): TextPiece[] {
  const pieces: TextPiece[] = [];
  let last = 0;
  for (const match of input.matchAll(/https?:\/\/[^\s<>"]+/g)) {
    const url = match[0].replace(/[.,;:!?)\]}'"]+$/, "");
    const start = match.index;
    if (start > last) pieces.push({ text: input.slice(last, start) });
    try {
      new URL(url);
      pieces.push({ text: url, href: url });
    } catch {
      pieces.push({ text: url });
    }
    last = start + url.length;
  }
  if (last < input.length) pieces.push({ text: input.slice(last) });
  return pieces;
}
