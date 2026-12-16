import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Сайт живе в корені https://rafovi.github.io/ — тому base = '/'
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion-gsap'
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion-react'
        },
      },
    },
  },
})
