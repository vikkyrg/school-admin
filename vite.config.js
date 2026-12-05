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
    if (!VITE_API_URL) {
      throw new Error('VITE_API_URL must be set in admin/.env');
    }

    try {
      backendUrl = new URL(VITE_API_URL).origin;
    } catch {
      throw new Error('VITE_API_URL must be an absolute backend API URL in admin/.env');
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
