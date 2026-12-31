import type { WorkRecord } from './schema';

export function sortByCreatedAtDesc(records: WorkRecord[]): WorkRecord[] {
  return [...records].sort(
    (a, b) =>
      Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

export function listTagsByWorkCount(works: WorkRecord[]): string[] {
  const counts = new Map<string, number>();
  for (const work of works) {
    for (const tag of work.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
}

export type RatingFilter = 'all' | 3 | 2 | 1 | 'unrated';

export function searchWorks(
  records: WorkRecord[],
  query: string,
  tag = '',
  rating: RatingFilter = 'all',
): WorkRecord[] {
  const normalized = query.trim().toLowerCase();
  if (normalized === '' && tag === '' && rating === 'all') return records;

  const expectedRating = rating === 'unrated' ? undefined : rating;
  return records.filter((record) => {
    if (rating !== 'all' && record.rating !== expectedRating) return false;
    if (tag !== '' && !record.tags.includes(tag)) return false;
    return (
      normalized === '' ||
      record.title.toLowerCase().includes(normalized) ||
      record.memo?.toLowerCase().includes(normalized)
    );
  });
}
