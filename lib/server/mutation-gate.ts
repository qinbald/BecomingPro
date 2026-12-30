export class WriteBusyError extends Error {}

const shared = globalThis as typeof globalThis & {
  netPathWriteQueue?: { tail: Promise<void>; pending: number };
};
const queue = shared.netPathWriteQueue ??= { tail: Promise.resolve(), pending: 0 };

export async function withWriteGate<T>(write: () => Promise<T>): Promise<T> {
  if (queue.pending >= 16) throw new WriteBusyError();
  queue.pending++;
  const previous = queue.tail;
  const slot = Promise.withResolvers<void>();
  queue.tail = previous.then(() => slot.promise);
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    await Promise.race([
      previous,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new WriteBusyError()), 2_000);
      }),
    ]);
    clearTimeout(timer);
    return await write();
  } finally {
    clearTimeout(timer);
    queue.pending--;
    slot.resolve();
  }
}
