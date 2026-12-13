import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// "base: './'" sorgt dafür, dass die App unter jedem Pfad läuft,
// z. B. https://lukasr05.github.io/baderegeln-lernapp/
export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // Registrierung in src/main.js (mit automatischem Neuladen bei Updates)
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Baderegeln mit Quappi',
        short_name: 'Baderegeln',
        description: 'Baderegeln spielerisch lernen mit Quappi, Mehrshad und Lilly',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#e8f8ff',
        theme_color: '#2b9be0',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,mp3}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
