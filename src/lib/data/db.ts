import Dexie, { type Table } from 'dexie';

import type { WorkRecord } from './schema';

class MediaCatalogDb extends Dexie {
  works!: Table<WorkRecord, string>;

  constructor() {
    super('media-catalog');
    this.version(1).stores({ works: 'id' });
  }
}

export const db = new MediaCatalogDb();
