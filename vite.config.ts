import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // aws-amplify expects a global in the browser
  define: { global: 'globalThis' },
});
