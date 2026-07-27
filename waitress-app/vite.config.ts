import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'La Dose 228 - Serveuse',
        short_name: 'Dose228',
        description: 'Application de facturation pour La Dose 228',
        theme_color: '#3B1408',
        background_color: '#FBF3E3',
        display: 'standalone',
        // Installee sur le telephone, l'app ouvre directement l'espace serveuses
        start_url: '/service',
        scope: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
