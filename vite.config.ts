import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const docsResumePath = path.resolve(import.meta.dirname, 'docs', 'Resume.pdf');

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Single source of truth: serve and bundle docs/Resume.pdf at /Resume.pdf
      {
        name: 'serve-and-bundle-docs-resume',
        configureServer(server) {
          server.middlewares.use('/Resume.pdf', (_req, res, next) => {
            if (!fs.existsSync(docsResumePath)) {
              return next();
            }
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Cache-Control', 'no-cache');
            fs.createReadStream(docsResumePath).pipe(res);
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const distAssets = path.resolve(distDir, 'src/assets');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir) && fs.existsSync(docsResumePath)) {
            fs.copyFileSync(docsResumePath, path.resolve(distDir, 'Resume.pdf'));
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler)/,
                priority: 30,
              },
              {
                name: 'motion-vendor',
                test: /node_modules[\\/](motion|framer-motion)/,
                priority: 20,
              },
              {
                name: 'icons-vendor',
                test: /node_modules[\\/]lucide-react/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
