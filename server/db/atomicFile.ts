import fs from 'node:fs';
import path from 'node:path';

/**
 * Async mutex queue to ensure serialized, atomic file operations.
 * Prevents concurrent writes from interleaving or corrupting JSON files.
 */
class WriteQueue {
  private queue: Promise<void> = Promise.resolve();

  public async run<T>(fn: () => Promise<T> | T): Promise<T> {
    const resultPromise = this.queue.then(async () => {
      return await fn();
    });
    this.queue = resultPromise.then(
      () => {},
      () => {}
    );
    return resultPromise;
  }
}

const fileQueue = new WriteQueue();

/**
 * Atomically writes data to a file by writing to a temporary file,
 * syncing to disk, and renaming over the target path.
 * Also maintains a safety backup before overwriting.
 */
export async function writeAtomicJson(filePath: string, data: any, backup = true): Promise<void> {
  return fileQueue.run(async () => {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const tempPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}`;
    const content = JSON.stringify(data, null, 2);

    try {
      // 1. Write to temporary file with synchronous fsync
      const fd = fs.openSync(tempPath, 'w');
      fs.writeSync(fd, content, 0, 'utf-8');
      fs.fsyncSync(fd);
      fs.closeSync(fd);

      // 2. Keep safe backup of existing file before replacing
      if (backup && fs.existsSync(filePath)) {
        const backupPath = `${filePath}.bak`;
        try {
          fs.copyFileSync(filePath, backupPath);
        } catch {
          // Backup copy failure is non-fatal
        }
      }

      // 3. Atomic rename replaces the target file atomically
      fs.renameSync(tempPath, filePath);
    } catch (err) {
      if (fs.existsSync(tempPath)) {
        try {
          fs.unlinkSync(tempPath);
        } catch {}
      }
      throw err;
    }
  });
}

/**
 * Reads JSON file safely, falling back to backup if corrupted.
 */
export function readSafeJson<T>(filePath: string, defaultValue: T): T {
  if (!fs.existsSync(filePath)) {
    return defaultValue;
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`[AtomicFile] Failed to parse ${filePath}:`, err);
    const backupPath = `${filePath}.bak`;
    if (fs.existsSync(backupPath)) {
      try {
        console.warn(`[AtomicFile] Attempting recovery from backup: ${backupPath}`);
        const rawBackup = fs.readFileSync(backupPath, 'utf-8');
        return JSON.parse(rawBackup) as T;
      } catch (backupErr) {
        console.error(`[AtomicFile] Backup file also invalid:`, backupErr);
      }
    }
    return defaultValue;
  }
}
