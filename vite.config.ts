import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // VITE_BASE lets the site live in a sub-folder, e.g. VITE_BASE=/portfolio/
  base: process.env.VITE_BASE ?? '/',
});
