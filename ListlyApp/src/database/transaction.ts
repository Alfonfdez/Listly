import type { DatabaseHandle } from './types';

// Single transaction authority: every write transaction is chained onto the
// previous one, so nothing can start a `BEGIN` while another transaction is
// open (web sql.js throws on nested transactions). Reads share the same chain
// so native databases never see concurrent queries/transactions on one handle
// (which can trigger the expo-modules-core shared-object race on Android).
let chain: Promise<unknown> = Promise.resolve();

export async function runSerialized<T>(task: () => Promise<T>): Promise<T> {
  let result!: T;
  const run = chain.then(async () => {
    result = await task();
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  await run;
  return result;
}

export async function runExclusive<T>(
  handle: DatabaseHandle,
  task: (handle: DatabaseHandle) => Promise<T>,
): Promise<T> {
  return runSerialized(async () => {
    let result!: T;
    await handle.withTransactionAsync(async () => {
      result = await task(handle);
    });
    return result;
  });
}
