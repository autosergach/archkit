import { describe, expect, it, vi } from 'vitest';

import { InMemoryFileSystemAdapter } from 'archkit-core';

import { runCreate } from '../src/run-create.js';

async function makeFsWithTemplate(): Promise<InMemoryFileSystemAdapter> {
  const fs = new InMemoryFileSystemAdapter();
  await fs.mkdir('/templates/library-clean', { recursive: true });
  await fs.writeFile('/templates/library-clean/package.json.tmpl', '{"name":"{{packageName}}"}');
  await fs.writeFile('/templates/library-clean/tsconfig.json', '{}');
  return fs;
}

describe('runCreate dry-run', () => {
  it('refuses to overwrite edited files on a second create or preview', async () => {
    const fs = await makeFsWithTemplate();
    const deps = { fs, templateDir: '/templates/library-clean', log: vi.fn() };
    const options = {
      projectName: 'my-lib',
      packageName: 'my-lib',
      outDir: '/out',
      dryRun: false,
    };
    await runCreate(options, deps);
    await fs.writeFile('/out/my-lib/package.json', 'edited template');
    await fs.writeFile('/out/my-lib/tsconfig.json', 'edited copy');
    await fs.writeFile('/out/my-lib/notes.txt', 'personal notes');
    for (const dryRun of [true, false]) {
      await expect(runCreate({ ...options, dryRun }, deps)).rejects.toThrow(
        /already exists.*my-lib/,
      );
      await expect(fs.readFile('/out/my-lib/package.json')).resolves.toBe('edited template');
      await expect(fs.readFile('/out/my-lib/tsconfig.json')).resolves.toBe('edited copy');
      await expect(fs.readFile('/out/my-lib/notes.txt')).resolves.toBe('personal notes');
    }
  });

  it('does not write any files when dryRun: true', async () => {
    const fs = await makeFsWithTemplate();
    const writeSpy = vi.spyOn(fs, 'writeFile');
    const copySpy = vi.spyOn(fs, 'copyFile');
    const mkdirSpy = vi.spyOn(fs, 'mkdir');

    const result = await runCreate(
      {
        projectName: 'my-lib',
        packageName: 'my-lib',
        outDir: '/out',
        dryRun: true,
      },
      {
        fs,
        templateDir: '/templates/library-clean',
        log: () => {},
      },
    );

    expect(result.applied).toBe(false);
    expect(writeSpy).not.toHaveBeenCalled();
    expect(copySpy).not.toHaveBeenCalled();
    const writeMkdirCalls = mkdirSpy.mock.calls.filter(([p]) => String(p).startsWith('/out'));
    expect(writeMkdirCalls).toHaveLength(0);
  });

  it('writes files when dryRun: false', async () => {
    const fs = await makeFsWithTemplate();
    const result = await runCreate(
      {
        projectName: 'my-lib',
        packageName: 'my-lib',
        outDir: '/out',
        dryRun: false,
      },
      {
        fs,
        templateDir: '/templates/library-clean',
        log: () => {},
      },
    );

    expect(result.applied).toBe(true);
    await expect(fs.readFile('/out/my-lib/package.json')).resolves.toBe('{"name":"my-lib"}');
    await expect(fs.readFile('/out/my-lib/tsconfig.json')).resolves.toBe('{}');
  });
});
