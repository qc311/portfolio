// Live specimen faces for Specimen / Glyphs / TypeScale. All SIL OFL 1.1, bundled in src/fonts/
// (@font-face rules in src/styles/blocks.css). Fonts that can't be used on the web → pass an image instead.
export const SPECIMEN_FAMILIES: Record<string, string> = {
  Inter: "'Inter Specimen', 'Inter', var(--f-sans)",
  'JetBrains Mono': "'JetBrains Mono Specimen', 'JetBrains Mono', ui-monospace, monospace",
  'Plus Jakarta Sans': "'Plus Jakarta Sans Specimen', 'Plus Jakarta Sans', var(--f-sans)",
  Manrope: "'Manrope Specimen', 'Manrope', var(--f-sans)",
  'Playfair Display': "'Playfair Display Specimen', Georgia, serif", // weight 800 only
};
export const family = (font?: string) =>
  font ? SPECIMEN_FAMILIES[font] ?? `'${font}', var(--f-sans)` : undefined;
