export const ERROR_SCOPE = {
  loadLists: 'load lists',
  loadItems: 'load items',
  refreshLists: 'refresh lists',
  loadConfig: 'load config',
  saveConfig: 'save config',
  reloadConfig: 'reload config',
  saveDatabase: 'save database',
  initDatabase: 'initialize database',
  addItem: 'add item',
  toggleItem: 'toggle item',
  deleteItem: 'delete item',
  addPhoto: 'add photo',
  loadPhotos: 'load photos',
  deletePhotos: 'delete photos',
  deletePhotoFile: 'delete photo file',
  embedPhoto: 'embed photo in the backup',
  duplicatePhotos: 'duplicate photos',
  reorderLists: 'reorder lists',
  reorderItems: 'reorder items',
  reorderCollections: 'reorder collections',
  moveList: 'move list',
  deleteList: 'delete list',
  deleteCollection: 'delete collection',
  deleteSelectedItems: 'delete selected items',
  deleteSelectedCollections: 'delete selected collections',
  deleteSelection: 'delete selection',
  completeAllItems: 'complete all items',
  clearCompletedItems: 'clear completed items',
  uncompleteAllItems: 'uncomplete all items',
  pinLists: 'pin lists and collections',
  unpinLists: 'unpin lists and collections',
  duplicateList: 'duplicate list',
  copyItemsToList: 'copy items to another list',
  mergeLists: 'merge lists',
  copyToClipboard: 'copy to clipboard',
  lockList: 'lock list',
  unlockList: 'unlock list',
  removeLock: 'remove lock',
  saveLockedList: 'save locked list',
  changePassphrase: 'change passphrase',
  saveEntity: 'save entity',
  checkDuplicate: 'check duplicate name',
  exportBackup: 'export backup',
  importBackup: 'import backup',
  deleteAllData: 'delete all data',
  factoryReset: 'factory reset',
} as const;

export type ErrorScope = (typeof ERROR_SCOPE)[keyof typeof ERROR_SCOPE];

type ErrorListener = (scope: ErrorScope, error: unknown) => void;

/** Thrown by the file picker before a too-large backup is read into memory. */
export class BackupFileTooLargeError extends Error {
  constructor() {
    super('Backup file is too large to import');
    this.name = 'BackupFileTooLargeError';
  }
}

/** Thrown by the exporter when the embedded photos would exceed the cap. */
export class BackupTooLargeError extends Error {
  constructor(readonly estimatedBytes: number, readonly maxBytes: number) {
    super(`Backup would be larger than ${maxBytes} bytes`);
    this.name = 'BackupTooLargeError';
  }
}

/** Root cause of a wrapped error chain (Drizzle wraps SQLite errors in `cause`). */
export function describeError(error: unknown, depth = 3): string {
  let current = error;
  for (let i = 0; i < depth; i += 1) {
    const cause = current instanceof Error ? (current as Error & { cause?: unknown }).cause : undefined;
    if (cause === undefined || cause === null) break;
    current = cause;
  }
  if (current instanceof Error) return `${current.name}: ${current.message}`;
  return String(current);
}

let errorListener: ErrorListener | null = null;

export function subscribeToErrors(listener: ErrorListener): () => void {
  errorListener = listener;
  return () => {
    if (errorListener === listener) errorListener = null;
  };
}

export function logError(scope: ErrorScope, error: unknown): void {
  console.error(`Failed to ${scope}: ${describeError(error)}`);
  errorListener?.(scope, error);
}

export function runSafely(action: Promise<unknown>, scope: ErrorScope): void {
  void action.catch(error => logError(scope, error));
}

export async function runSafelyAsync(action: Promise<unknown>, scope: ErrorScope): Promise<void> {
  try {
    await action;
  } catch (error) {
    logError(scope, error);
  }
}
