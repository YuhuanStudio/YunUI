/** A promise React's `use` reads without suspending once it is settled. */
type Settled<T> = Promise<T | undefined> & { status?: "fulfilled"; value?: T };

/**
 * A heavy module, fetched once when something needs it. Resolves `undefined` when it cannot be had, and stays so for
 * ten seconds, so that a render does not ask again and again; a later call tries once more. A server has no download
 * to spare: it starts at once, and what it renders from then on is complete in one pass.
 */
export function onDemand<T>(fetchIt: () => Promise<T>): () => Promise<T | undefined> {
  let pending: Settled<T> | undefined;
  const load = () => {
    if (pending) return pending;
    const next: Settled<T> = fetchIt().then(
      (value) => {
        next.status = "fulfilled";
        return (next.value = value);
      },
      () => {
        setTimeout(() => (pending = undefined), 10_000);
        return undefined;
      },
    );
    return (pending = next);
  };
  if (typeof window === "undefined") void load();
  return load;
}
