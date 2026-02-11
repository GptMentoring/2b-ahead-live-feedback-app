import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Path aliases for cleaner imports
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@services': path.resolve(__dirname, './src/services'),
      '@types': path.resolve(__dirname, './src/types'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@assets': path.resolve(__dirname, './src/assets')
    }
  },

  // Environment variable configuration
  envPrefix: 'VITE_',

  // Server configuration
  server: {
    port: 5173,
    host: true,
    open: true,
    strictPort: false,
    cors: true
  },

  // Build optimization
  build: {
    outDir: 'dist',
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2022',
    // Chunk splitting for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/firestore'],
          'chart-vendor': ['recharts'],
          'pdf-vendor': ['html2canvas', 'jspdf'],
          'ai-vendor': ['@google/genai']
        }
      }
    },
    // Asset size warnings
    chunkSizeWarningLimit: 1000
  },

  // Preview server configuration (for production builds)
  preview: {
    port: 4173,
    host: true,
    strictPort: false
  }
})
