import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0', // Makes the app accessible from other devices (public IP)
    port: 3000, // Ensures the app runs on port 3000
  },
  optimizeDeps: {
    include: ['crypto-browserify'],
  }
});
