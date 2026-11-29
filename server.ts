import fs from 'node:fs';
import path from 'node:path';

// Entry point for both dev ("tsx server.ts") and production ("node server.ts")
async function main() {
  const serverJsPath = path.join(process.cwd(), 'server.js');
  const isProduction = process.env.NODE_ENV === 'production';
  const isDirectNode = !process.execArgv.some(a => a.includes('tsx'));

  if (fs.existsSync(serverJsPath) && (isProduction || isDirectNode)) {
    // In production or when launched via plain `node server.ts`, execute pre-bundled ESM server.js
    const mod: any = await import('./server.js');
    if (typeof mod.startServer === 'function') {
      await mod.startServer();
    }
  } else {
    // In development mode, load TypeScript serverApp with live Vite middlewares
    const { startServer } = await import('./server/serverApp.ts');
    await startServer();
  }
}

main().catch(err => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
