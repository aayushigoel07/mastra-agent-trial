import { cp, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const sourceDir = path.join(rootDir, 'node_modules', 'mastra', 'dist', 'studio');
const targetDir = path.join(rootDir, '.mastra', 'output', 'studio');

try {
  await access(sourceDir);
  await mkdir(path.dirname(targetDir), { recursive: true });
  await cp(sourceDir, targetDir, { recursive: true, force: true });
  console.log(`Copied Studio assets to ${targetDir}`);
} catch (error) {
  console.warn('Studio assets were not copied:', error instanceof Error ? error.message : error);
}
