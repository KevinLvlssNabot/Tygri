import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Chemins relatifs : l'application fonctionne aussi dans un sous-dossier (GitHub Pages).
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Tygri',
        short_name: 'Tygri',
        description: 'Programme et suivi de nos séances de sport',
        lang: 'fr',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f2f3f5',
        theme_color: '#f2f3f5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/ex/'),
            handler: 'CacheFirst',
            options: { cacheName: 'images-exercices', expiration: { maxEntries: 600 } },
          },
        ],
      },
    }),
  ],
})
