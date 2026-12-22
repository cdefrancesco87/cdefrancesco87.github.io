// Imports a TypeScript module of the workspace from Node tooling. esbuild bundles
// it, resolving the tsconfig path aliases (@portfolio/*), so tools reuse the
// site's own code (content, mapping, validation) on any Node 22.
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

/**
 * @param {URL} entry absolute file URL of the .ts module
 * @returns {Promise<Record<string, any>>} the module's exports
 */
export async function importTypeScript(entry) {
  const result = await build({
    entryPoints: [fileURLToPath(entry)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}
