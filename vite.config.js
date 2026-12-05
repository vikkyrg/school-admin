import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode, command }) => {
  const { VITE_API_URL } = loadEnv(mode, projectRoot, 'VITE_');
  let backendUrl;

  if (command === 'serve') {
    if (VITE_API_URL && VITE_API_URL.startsWith('http')) {
      backendUrl = new URL(VITE_API_URL).origin;
    } else {
      backendUrl = 'http://localhost:5000';
    }
  }

  const proxy = backendUrl
    ? {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
        '/uploads': {
          target: backendUrl,
          changeOrigin: true,
        },
      }
    : undefined;

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5174,
      open: true,
      cors: false,
      ...(proxy ? { proxy } : {}),
    },
  };
});
