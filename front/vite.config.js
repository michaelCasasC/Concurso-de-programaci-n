import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'prompt',
    injectRegister: null,
    includeAssets: ['icons/favicon.svg'],
    manifest: {
      name: 'AquaFast SD - Abastecimiento inteligente de agua',
      short_name: 'AquaFast',
      description: 'Plataforma inteligente de abastecimiento colectivo de agua.',
      lang: 'es-EC',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      theme_color: '#0B3D59',
      background_color: '#F5F8F9',
      icons: [
        { src: '/icons/aqualink-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/aqualink-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icons/aqualink-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: 'index.html', cleanupOutdatedCaches: true },
  })],
  server: {
    proxy: {
      '/api': {
        target: env.API_PROXY_TARGET || 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  };
});
