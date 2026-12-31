import { db } from './db';
import { parseBackup } from './schema';
import { listWorks } from './works';

export async function exportBackup(): Promise<string> {
  const works = await listWorks();
  return JSON.stringify({ version: 1, works }, undefined, 2);
}

export function prepareBackupRestore(text: string): () => Promise<void> {
  const backup = parseBackup(text);
  return () =>
    db.transaction('rw', db.works, async () => {
      await db.works.clear();
      await db.works.bulkAdd(backup.works);
    });
}
