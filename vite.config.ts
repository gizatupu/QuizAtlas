import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2019',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 4000,
  },
  server: { host: '0.0.0.0', port: 12000, allowedHosts: true, strictPort: true },
  preview: { host: '0.0.0.0', port: 12000, allowedHosts: true },
})
