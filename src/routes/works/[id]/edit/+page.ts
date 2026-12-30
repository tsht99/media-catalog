import { loadWork } from '../../../load-work.js';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => ({
  work: await loadWork(params.id),
});
