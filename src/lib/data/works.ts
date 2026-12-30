import { db } from './db';
import {
  type WorkInput,
  workInputSchema,
  type WorkRecord,
  workRecordSchema,
} from './schema';
import { sortByCreatedAtDesc } from './search';

export class WorkNotFoundError extends Error {}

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
