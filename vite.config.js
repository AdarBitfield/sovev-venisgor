import { defineConfig } from 'vite';
import { copyFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Copies PWA static assets (sw.js, manifest.webmanifest, icons/, fonts/) into dist/ on build,
 * while keeping them at the project root so the app also runs directly without a build step.
 */
function copyPwaAssets() {
  return {
    name: 'copy-pwa-assets',
    closeBundle() {
      const root = process.cwd();
      const dist = resolve(root, 'dist');
      for (const file of ['sw.js', 'manifest.webmanifest']) {
        const src = resolve(root, file);
        if (existsSync(src)) {
          copyFileSync(src, resolve(dist, file));
        }
      }
      for (const dir of ['icons', 'fonts']) {
        const dirSrc = resolve(root, dir);
        const dirDist = resolve(dist, dir);
        if (existsSync(dirSrc)) {
          mkdirSync(dirDist, { recursive: true });
          for (const name of readdirSync(dirSrc)) {
            copyFileSync(resolve(dirSrc, name), resolve(dirDist, name));
          }
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
  plugins: [copyPwaAssets()],
});
