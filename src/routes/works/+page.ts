import { error } from '@sveltejs/kit';

import { listWorks } from '#lib/data/works.js';

import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
  try {
    return { works: await listWorks() };
  } catch {
    error(500, '作品一覧の読み込みに失敗しました。');
  }
};
