import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** `src/` code bundled as run-tests.mjs does (`@` -> src), as a `data:` address that Node and a page can import. `options`:
 *  esbuild's `entryPoints` or `stdin`. */
export async function bundleSrc(options) {
  const { outputFiles } = await build({ ...options, bundle: true, write: false, format: 'esm', platform: 'node', target: 'node20', jsx: 'automatic', logLevel: 'silent', alias: { '@': path.join(ROOT, 'src') } });
  return `data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`;
}
