import { cp, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

// Sanity's Vite resolver must not read Nuxt's generated parent tsconfig.
const source = fileURLToPath(new URL('../', import.meta.url));
const repo = join(source, '..');
const temporary = await mkdtemp(join(tmpdir(), 'portfolio-studio-'));
try {
  await mkdir(join(temporary, 'studio'));
  for (const name of [
    'package.json',
    'sanity.config.ts',
    'sanity.cli.ts',
    'tsconfig.json',
    'schemaTypes',
    'tools'
  ]) {
    await cp(join(source, name), join(temporary, 'studio', name), {
      recursive: true
    });
  }
  for (const name of ['shared']) {
    await cp(join(repo, name), join(temporary, name), { recursive: true });
  }
  await mkdir(join(temporary, 'content-fallback'));
  await cp(
    join(repo, 'content-fallback', 'products.json'),
    join(temporary, 'content-fallback', 'products.json')
  );
  await symlink(
    join(source, 'node_modules'),
    join(temporary, 'studio', 'node_modules'),
    'dir'
  );
  const build = spawnSync('npm', ['run', 'build:direct'], {
    cwd: join(temporary, 'studio'),
    stdio: 'inherit'
  });
  if (build.status !== 0)
    throw new Error('Studio build failed', { cause: build.error });
  await rm(join(source, 'dist'), { recursive: true, force: true });
  await cp(join(temporary, 'studio', 'dist'), join(source, 'dist'), {
    recursive: true
  });
} finally {
  await rm(temporary, { recursive: true, force: true });
}
