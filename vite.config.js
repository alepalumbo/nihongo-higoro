import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // registered in src/main.jsx, on the web only
      manifest: {
        name: 'Nihongo Higoro',
        short_name: 'Nihongo Higoro',
        description: 'Impara il giapponese: lezioni e flashcard, offline.',
        lang: 'it',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0f0f13',
        theme_color: '#4f46e5',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      includeManifestIcons: false, // already matched by globPatterns
      workbox: {
        // Precache the whole app shell so it runs fully offline after install.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2,json}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  test: { include: ['tests/**/*.test.js'] },
  // Same port for dev and preview so localStorage data (keyed by
  // http://localhost:5173) is shared between them.
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
})
