import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  // Astro 7 defaults to JSX whitespace rules, which drop the space at a line break before an inline tag.
  compressHTML: true,
});
