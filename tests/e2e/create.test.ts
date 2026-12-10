import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { execa } from 'execa';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import cliPackage from '../../packages/cli/package.json' with { type: 'json' };

const cliDir = fileURLToPath(new URL('../../packages/cli/', import.meta.url));

describe('installed archkit CLI', () => {
  let root: string;
  let bin: string;

  function run(...args: string[]) {
    return execa(bin, args, { cwd: root, stdin: 'ignore', reject: false, timeout: 15_000 });
  }

  beforeAll(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'archkit-e2e-'));
    const consumer = path.join(root, 'consumer');
    await mkdir(consumer);
    await writeFile(path.join(consumer, 'package.json'), '{"private":true}');
    const pack = await execa(
      'npm',
      ['pack', '--silent', '--ignore-scripts', '--pack-destination', root],
      { cwd: cliDir },
    );
    const archive = path.join(root, pack.stdout.trim());
    await execa('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', archive], {
      cwd: consumer,
    });
    bin = path.join(consumer, 'node_modules', '.bin', 'archkit');
  }, 180_000);

  afterAll(async () => {
    if (root) await rm(root, { recursive: true, force: true });
  });

  it('reports the installed version and help without writing files', async () => {
    for (const flag of ['--version', '--help']) {
      const result = await run(flag);
      expect(result.exitCode, result.stderr).toBe(0);
      expect(result.stdout).toContain(`archkit/${cliPackage.version}`);
    }
  });

  it('rejects invalid input without prompting or creating a project', async () => {
    for (const args of [
      ['craete', 'demo'],
      ['create'],
      ['create', '../outside'],
      ['create', 'demo', '--bad'],
      ['create', 'demo', '--package-name', 'Bad Name'],
      ['create', 'demo', '--dry-run', '--dry-run'],
    ]) {
      const result = await run(...args);
      expect(result.timedOut).toBe(false);
      expect(result.exitCode).toBe(1);
      expect(result.stderr).toBeTruthy();
    }
    expect(await readdir(root)).not.toContain('demo');
  });

  it('previews without creating even the parent directory', async () => {
    const preview = await run('create', 'preview', '--out', 'new parent', '--dry-run');
    expect(preview.exitCode, preview.stderr).toBe(0);
    expect(preview.stdout).toContain('Dry run');
    expect(await readdir(root)).not.toContain('new parent');
  });

  it('protects files, empty directories, and dangling symlinks', async () => {
    await writeFile(path.join(root, 'file'), 'keep');
    await mkdir(path.join(root, 'empty'));
    await symlink(path.join(root, 'missing'), path.join(root, 'link'), 'dir');
    for (const target of ['file', 'empty', 'link']) {
      for (const flags of [[], ['--dry-run']]) {
        const result = await run('create', target, ...flags);
        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain('already exists');
        expect(result.stderr).toContain(target);
      }
    }
    expect(await readFile(path.join(root, 'file'), 'utf8')).toBe('keep');
    expect(await readdir(path.join(root, 'empty'))).toEqual([]);
  });

  it('allows exactly one of two concurrent creates', async () => {
    const results = await Promise.all([run('create', 'race'), run('create', 'race')]);
    expect(results.map((r) => r.exitCode).sort()).toEqual([0, 1]);
    expect(results.find((r) => r.exitCode === 1)?.stderr).toContain('already exists');
    await readFile(path.join(root, 'race', 'src', 'index.ts'));
  });

  it('preserves edits to rendered and copied files on a second create', async () => {
    const args = ['create', 'example', '--out', 'nested/libs', '--package-name', '@scope/example'];
    const first = await run(...args);
    expect(first.exitCode, first.stderr).toBe(0);
    const dir = path.join(root, 'nested/libs/example');
    const pkg = JSON.parse(await readFile(path.join(dir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('@scope/example');
    const paths = ['package.json', 'src/application/create-user.ts', 'notes.txt'];
    for (const file of paths) await writeFile(path.join(dir, file), 'edited ' + file);
    const snapshot = async () => {
      const files = await readdir(dir, { recursive: true, withFileTypes: true });
      const names = files
        .filter((f) => f.isFile())
        .map((f) => path.join(f.parentPath, f.name))
        .sort();
      return Promise.all(names.map(async (name) => [name, await readFile(name, 'utf8')]));
    };
    const before = await snapshot();
    const again = await run(...args);
    expect(again.exitCode).toBe(1);
    expect(await snapshot()).toEqual(before);
  });

  it('generates a standalone library with working tests, types, lint and exports', async () => {
    const result = await run('create', 'MyLib', '--skip-install');
    expect(result.exitCode, result.stderr).toBe(0);
    expect(result.stdout).toMatch(/pnpm install[\s\S]+pnpm test/);
    const cwd = path.join(root, 'MyLib');
    const manifest = await readFile(path.join(cwd, 'package.json'), 'utf8');
    expect(manifest).not.toContain('{{');
    expect(JSON.parse(manifest)).toMatchObject({ name: 'my-lib', type: 'module' });
    expect(await readdir(cwd)).not.toContain('node_modules');
    expect(await readFile(path.join(cwd, '.gitignore'), 'utf8')).toContain('node_modules/');
    await execa('pnpm', ['install', '--no-frozen-lockfile'], { cwd, timeout: 120_000 });
    const tests = await execa('pnpm', ['test'], { cwd });
    expect(tests.stdout + tests.stderr).toMatch(/create-user\.test\.ts/);
    expect(tests.stdout + tests.stderr).toMatch(/5 passed/);
    for (const script of ['typecheck', 'build', 'lint']) {
      await execa('pnpm', [script], { cwd });
    }
    await execa(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import { createUser } from './dist/index.js'; if (typeof createUser !== 'function') process.exit(1)",
      ],
      { cwd },
    );
  }, 210_000);
});
