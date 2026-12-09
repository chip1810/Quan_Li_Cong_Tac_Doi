import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
const children = [spawn(process.execPath, ['--env-file-if-exists=.env', 'apps/server/index.mjs'], { stdio: 'inherit' }), spawn(process.execPath, [resolve('node_modules/vite/bin/vite.js'), '--host', process.argv.includes('--lan') ? '0.0.0.0' : '127.0.0.1'], { cwd: resolve('apps/web'), stdio: 'inherit' })];
let stopped = false;
function stop(code = 0) { if (stopped)
    return; stopped = true; for (const c of children)
    c.kill(); process.exitCode = code; }
for (const c of children) {
    c.on('exit', code => stop(code || 0));
    c.on('error', () => stop(1));
}
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
