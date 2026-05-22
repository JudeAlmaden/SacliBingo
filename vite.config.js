import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/SacliBingo/',
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['bgm.mp3', 'loop.mp3', 'end-sfx.mp3', 'favicon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Glow Bingo PWA',
        short_name: 'Glow Bingo',
        description: 'A premium, modern 3D glowing Progressive Web App Bingo Caller with customizable winning patterns and sounds.',
        theme_color: '#026a3a',
        background_color: '#0c1f0c',
        display: 'standalone',
        orientation: 'any',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
})
