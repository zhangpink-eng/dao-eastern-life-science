import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react')) return 'vendor-react';
          }
          if (id.includes('/src/components/diagrams/')) return 'diagrams-eastern';
          if (id.includes('/src/data/masters') || id.includes('/src/data/traditions')) {
            return 'data-masters';
          }
          if (
            id.includes('/src/data/classics') ||
            id.includes('/src/data/dialogues') ||
            id.includes('/src/data/comparisons') ||
            id.includes('/src/data/quizzes') ||
            id.includes('/src/data/breathingPatterns')
          ) {
            return 'data-classics';
          }
          if (
            id.includes('/src/data/practiceSandbox') ||
            id.includes('/src/data/instantPrescription') ||
            id.includes('/src/data/classicPracticeLinks')
          ) {
            return 'data-sandbox';
          }
          if (id.includes('/src/data/glossary')) return 'data-glossary';
        },
      },
    },
  },
});
