import { promises as fs } from 'fs';
import path from 'path';
import { exec as execCallback } from 'child_process';
import { promisify } from 'util';

const exec = promisify(execCallback);
const rootDir = process.cwd();
const docsRoot = path.join(rootDir, '.agent-docs');

const readmeCandidates = ['README.md', 'Readme.md', 'readme.md'];

type PackageJson = {
  dependencies?: Record<string, string>;
};

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function captureCommandOutput(command: string, args: string[], destination: string) {
  await ensureDir(path.dirname(destination));
  const { stdout } = await exec([command, ...args].join(' '), {
    cwd: rootDir,
    maxBuffer: 10 * 1024 * 1024,
  });
  await fs.writeFile(destination, stdout, 'utf8');
}

async function getVendorPackages(): Promise<string[]> {
  const packageJsonPath = path.join(rootDir, 'package.json');
  const packageJsonRaw = await fs.readFile(packageJsonPath, 'utf8');
  const packageJson = JSON.parse(packageJsonRaw) as PackageJson;
  const dependencies = packageJson.dependencies ?? {};
  return Object.keys(dependencies).sort();
}

async function copyVendorReadmes(vendorPackages: string[]) {
  await ensureDir(path.join(docsRoot, 'vendor'));
  await Promise.all(
    vendorPackages.map(async (pkg) => {
      const pkgDir = path.join(rootDir, 'node_modules', pkg);
      for (const candidate of readmeCandidates) {
        const candidatePath = path.join(pkgDir, candidate);
        try {
          await fs.access(candidatePath);
          const dest = path.join(docsRoot, 'vendor', `${pkg}-README.md`);
          await fs.copyFile(candidatePath, dest);
          return;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            throw error;
          }
        }
      }
      throw new Error(`README not found for package ${pkg}`);
    }),
  );
}

function buildVendorIndexSegment(vendorPackages: string[]) {
  if (vendorPackages.length === 0) {
    return 'vendor:{}';
  }

  const entries = vendorPackages.map((pkg) => `vendor/${pkg}-README.md`).join(',');
  return `vendor:{${entries}}`;
}

async function updateDocsIndex(vendorPackages: string[]) {
  const indexLine = [
    '[Docs Index]',
    'root: ./.agent-docs',
    'IMPORTANT: Prefer retrieval-led reasoning over pre-training-led reasoning',
    'node:{node/help.txt}',
    'typescript:{typescript/tsc-help-all.txt}',
    buildVendorIndexSegment(vendorPackages),
  ].join('|');

  const agentsPath = path.join(rootDir, 'AGENTS.md');
  const startMarker = '<!-- DOCS_INDEX_START -->';
  const endMarker = '<!-- DOCS_INDEX_END -->';
  const content = await fs.readFile(agentsPath, 'utf8');

  if (!content.includes(startMarker) || !content.includes(endMarker)) {
    throw new Error('AGENTS.md is missing DOCS_INDEX markers');
  }

  const updated = content.replace(
    new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`),
    `${startMarker}\n${indexLine}\n${endMarker}`,
  );

  await fs.writeFile(agentsPath, updated, 'utf8');
}

async function main() {
  await ensureDir(docsRoot);
  const vendorPackages = await getVendorPackages();
  await captureCommandOutput('node', ['--help'], path.join(docsRoot, 'node', 'help.txt'));
  await captureCommandOutput('npx', ['tsc', '--help', '--all'], path.join(docsRoot, 'typescript', 'tsc-help-all.txt'));
  await copyVendorReadmes(vendorPackages);
  await updateDocsIndex(vendorPackages);
}

main().catch((error) => {
  console.error('Failed to sync agent docs:', error);
  process.exitCode = 1;
});
