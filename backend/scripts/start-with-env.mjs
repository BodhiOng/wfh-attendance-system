import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from './load-env.mjs';

await loadEnvFile();

const commandArgs = process.argv.slice(2);
const isProduction = commandArgs[0] === 'prod';
const executable = isProduction
  ? fileURLToPath(new URL('../dist/main.js', import.meta.url))
  : fileURLToPath(
      new URL('../node_modules/@nestjs/cli/bin/nest.js', import.meta.url),
    );
const child = spawn(
  process.execPath,
  [executable, ...(isProduction ? [] : commandArgs)],
  {
    stdio: 'inherit',
    env: process.env,
  },
);

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
