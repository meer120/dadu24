import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig} from 'vite';

// Automatically generate a local .env file from firebase-applet-config.json if it exists (which is in .gitignore)
try {
  const configPath = path.resolve(__dirname, './firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const envLines = [
      `VITE_FIREBASE_API_KEY=${config.apiKey || ''}`,
      `VITE_FIREBASE_AUTH_DOMAIN=${config.authDomain || ''}`,
      `VITE_FIREBASE_PROJECT_ID=${config.projectId || ''}`,
      `VITE_FIREBASE_STORAGE_BUCKET=${config.storageBucket || ''}`,
      `VITE_FIREBASE_MESSAGING_SENDER_ID=${config.messagingSenderId || ''}`,
      `VITE_FIREBASE_APP_ID=${config.appId || ''}`,
      `VITE_FIREBASE_DATABASE_ID=${config.firestoreDatabaseId || 'default'}`
    ];
    fs.writeFileSync(path.resolve(__dirname, './.env'), envLines.join('\n'), 'utf-8');
  }
} catch (e) {
  // Gracefully skip if file doesn't exist (e.g. on clean GitHub clones/Vercel production installs)
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
