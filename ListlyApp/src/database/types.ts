import type { z } from 'zod';

import { collectionSchema, configSchema, itemSchema, itemSearchRowSchema, listSchema, vaultSchema } from './schemas';
import type { ListKind } from '../constants/types';

export type List = z.infer<typeof listSchema>;
export type Item = z.infer<typeof itemSchema>;
export type ItemSearchRow = z.infer<typeof itemSearchRowSchema>;
export type Config = z.infer<typeof configSchema>;
export type Collection = z.infer<typeof collectionSchema>;
export type Vault = z.infer<typeof vaultSchema>;

export interface ListWithCounts {
  id: number;
  name: string;
  color: string;
  icon: string;
  created_at: string;
  updated_at?: string | null;
  position: number;
  pinned: 0 | 1;
  kind: ListKind;
  collection_id: number | null;
  currency?: List['currency'];
  amount_format?: List['amount_format'];
  total: number;
  completed: number;
}

export interface CollectionWithCounts {
  id: number;
  name: string;
  color: string;
  icon: string;
  created_at: string;
  updated_at?: string | null;
  position: number;
  pinned: 0 | 1;
  total: number;
  completed: number;
}

export type DatabaseBindValue = string | number | null | Uint8Array;

export interface DatabaseRunResult {
  lastInsertRowId: number;
  changes: number;
}

export interface DatabaseHandle {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, ...params: DatabaseBindValue[]): Promise<DatabaseRunResult>;
  getFirstAsync<T = unknown>(source: string, ...params: DatabaseBindValue[]): Promise<T | null>;
  getAllAsync<T = unknown>(source: string, ...params: DatabaseBindValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
