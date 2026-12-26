// public/ai-core.js is generated from src/ai and src/engine. Do not edit it by hand.
import { build } from 'esbuild';
await build({ entryPoints: ['src/ai/index.ts'], bundle: true, format: 'iife', globalName: 'FX', outfile: 'public/ai-core.js',
  footer: { js: 'function core(){return{row:FX.dropRow,win:FX.winningLine,choose:FX.choose}}' } });
