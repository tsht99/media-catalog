import { db } from './db';
import {
  type WorkInput,
  workInputSchema,
  type WorkRecord,
  workRecordSchema,
} from './schema';
import { sortByCreatedAtDesc } from './search';

export class WorkNotFoundError extends Error {}

async function requireExisting(id: string): Promise<WorkRecord> {
  const existing = await db.works.get(id);
  if (!existing) throw new WorkNotFoundError('対象の作品が見つかりません');
  return existing;
}

export async function listWorks(): Promise<WorkRecord[]> {
  return sortByCreatedAtDesc(await db.works.toArray());
}

export async function getWork(id: string): Promise<WorkRecord | undefined> {
  return db.works.get(id);
}

export async function createWork(input: WorkInput): Promise<WorkRecord> {
  const record = workRecordSchema.parse({
    ...workInputSchema.parse(input),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  });
  await db.works.add(record);
  return record;
}

export async function updateWork(
  id: string,
  input: WorkInput,
): Promise<WorkRecord> {
  const normalizedInput = workInputSchema.parse(input);
  return db.transaction('rw', db.works, async () => {
    const existing = await requireExisting(id);
    const record = workRecordSchema.parse({
      ...normalizedInput,
      id,
      createdAt: existing.createdAt,
    });
    await db.works.put(record);
    return record;
  });
}

export async function deleteWork(id: string): Promise<void> {
  await db.transaction('rw', db.works, async () => {
    await requireExisting(id);
    await db.works.delete(id);
  });
}
