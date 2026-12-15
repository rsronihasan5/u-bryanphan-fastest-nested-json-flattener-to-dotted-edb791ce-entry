// Entrypoint shim: make.fun's Node.js 22 runtime runs `node main.ts`;
// the flattener itself lives in main.mjs and runs on import.
import './main.mjs';
