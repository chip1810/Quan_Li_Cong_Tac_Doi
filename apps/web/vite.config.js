import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
export default defineConfig(({ mode }) => { const env = loadEnv(mode, root, ''); return { server: { port: 5173, strictPort: true, fs: { allow: [root] }, proxy: { '/api': { target: 'http://127.0.0.1:' + (env.PORT || 3001), changeOrigin: false } } }, build: { target: 'es2022' } }; });
