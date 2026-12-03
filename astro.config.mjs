// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// When you deploy: set `site` to your real URL (e.g. https://liachen.com).
// If you deploy to https://<user>.github.io/<repo>/ instead of a custom domain,
// also set `base: '/<repo>'`. See README → Deploy.
// Code blocks in case studies: ink on the tile color, keywords bold, comments/strings gray.
const liaInk = {
  name: 'lia-ink',
  type: 'light',
  colors: { 'editor.background': '#EFEEE9', 'editor.foreground': '#141413' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#8E8E87' } },
    { scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'constant.language'], settings: { foreground: '#141413', fontStyle: 'bold' } },
    { scope: ['string', 'constant.numeric', 'constant.character'], settings: { foreground: '#6B6B66' } },
    { scope: ['punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: '#6B6B66' } },
  ],
};

export default defineConfig({
  markdown: { shikiConfig: { theme: liaInk, wrap: false } },
  site: 'https://qc311.github.io',
  integrations: [mdx()],
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
});
