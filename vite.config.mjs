import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
const deployment = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
// Exercise the deployment policy in all local build previews and browser tests.
const previewHeaders = Object.fromEntries(deployment.headers.find(rule => rule.source === '/(.*)').headers.map(({ key, value }) => [key, value]));
export default defineConfig({
  build: { manifest: true },
  preview: { headers: previewHeaders },
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false } } },
});
