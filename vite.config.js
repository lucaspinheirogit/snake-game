import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths, so the build works from any sub-path (e.g. GitHub Pages).
  base: './',
  build: {
    // p5 core alone is ~550 kB minified (~175 kB gzipped); that's expected.
    chunkSizeWarningLimit: 700,
  },
})
