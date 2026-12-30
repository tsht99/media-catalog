import type { WorkRecord } from './schema';

export function sortByCreatedAtDesc(records: WorkRecord[]): WorkRecord[] {
  return [...records].sort(
    (a, b) =>
      Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
      a.id.localeCompare(b.id),
  );
}
