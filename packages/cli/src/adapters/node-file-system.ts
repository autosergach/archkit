import { promises as fsPromises } from 'node:fs';
import path from 'node:path';

import { FsError } from 'archkit-core';
import type { FileSystemPort, FileSystemStat, MkdirOptions } from 'archkit-core';

export class NodeFileSystemAdapter implements FileSystemPort {
  async readFile(filePath: string): Promise<string> {
    try {
      return await fsPromises.readFile(filePath, 'utf8');
    } catch (err) {
      throw wrapFsError(`Failed to read file: ${filePath}`, err);
    }
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    try {
      await fsPromises.mkdir(path.dirname(filePath), { recursive: true });
      await fsPromises.writeFile(filePath, content, 'utf8');
    } catch (err) {
      throw wrapFsError(`Failed to write file: ${filePath}`, err);
    }
  }

  async exists(filePath: string): Promise<boolean> {
    try {
      // A dangling symlink is an occupied destination too.
      await fsPromises.lstat(filePath);
      return true;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return false;
      throw wrapFsError(`Failed to inspect path: ${filePath}`, err);
    }
  }

  async mkdir(dirPath: string, options?: MkdirOptions): Promise<void> {
    try {
      if (options?.exclusive && options.recursive) {
        await fsPromises.mkdir(path.dirname(dirPath), { recursive: true });
      }
      // Only one competing create can claim the final directory.
      await fsPromises.mkdir(dirPath, { recursive: !options?.exclusive && !!options?.recursive });
    } catch (err) {
      if (options?.exclusive && (err as NodeJS.ErrnoException).code === 'EEXIST') {
        throw new FsError(`Destination already exists: ${dirPath}. Choose a new directory.`);
      }
      throw wrapFsError(`Failed to create directory: ${dirPath}`, err);
    }
  }

  async copyFile(from: string, to: string): Promise<void> {
    try {
      await fsPromises.mkdir(path.dirname(to), { recursive: true });
      await fsPromises.copyFile(from, to);
    } catch (err) {
      throw wrapFsError(`Failed to copy file: ${from} -> ${to}`, err);
    }
  }

  async list(dirPath: string): Promise<string[]> {
    try {
      return await fsPromises.readdir(dirPath);
    } catch (err) {
      throw wrapFsError(`Failed to list directory: ${dirPath}`, err);
    }
  }

  async stat(targetPath: string): Promise<FileSystemStat> {
    try {
      const s = await fsPromises.stat(targetPath);
      return { isFile: s.isFile(), isDirectory: s.isDirectory() };
    } catch (err) {
      throw wrapFsError(`Failed to stat path: ${targetPath}`, err);
    }
  }
}

function wrapFsError(message: string, cause: unknown): FsError {
  const detail = cause instanceof Error ? `: ${cause.message}` : '';
  return new FsError(message + detail);
}
