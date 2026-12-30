import { error } from '@sveltejs/kit';

import type { WorkRecord } from '#lib/data/schema.js';
import { getWork } from '#lib/data/works.js';

export async function loadWork(id: string): Promise<WorkRecord> {
  let work: WorkRecord | undefined;
  try {
    work = await getWork(id);
  } catch {
    error(500, '作品の読み込みに失敗しました。');
  }
  if (!work) error(404, '対象の作品が見つかりません。');
  return work;
}
