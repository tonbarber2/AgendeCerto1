
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Garante que process.env.API_KEY seja substituído pelo valor da variável de ambiente durante o build
  // Adicionado || '' para evitar que 'undefined' cause erros se a variável não estiver presente no ambiente de build
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY || '')
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'uuid'],
          genai: ['@google/genai']
        }
      }
    }
  }
});
