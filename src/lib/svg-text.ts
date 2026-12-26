// SVG <text> neither wraps nor reports width, so estimate glyph widths at build time to decide placement.
// Body text is monospace, so count half-width as 0.6em and full-width (kana, kanji, full-width symbols) as 1em.
// Symbols like — and → have glyphs in the monospace font, with the same width as half-width.
const isWide = (code: number) =>
  (code >= 0x3000 && code <= 0x9fff) || (code >= 0xff00 && code <= 0xffef);

export const textWidth = (s: string, fontSize: number): number =>
  [...s].reduce((n, c) => n + (isWide(c.codePointAt(0) ?? 0) ? fontSize : fontSize * 0.6), 0);
