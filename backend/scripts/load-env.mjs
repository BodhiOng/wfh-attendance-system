import { readFile } from 'node:fs/promises';

export async function loadEnvFile(fileName = '.env.development') {
  try {
    const contents = await readFile(
      new URL(`../${fileName}`, import.meta.url),
      'utf8',
    );

    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      const separator = trimmed.indexOf('=');
      if (separator < 1) continue;

      const key = trimmed.slice(0, separator).trim();
      const value = trimmed
        .slice(separator + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // The file is optional; shell environment variables and application defaults remain available.
  }
}
