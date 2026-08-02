export type SafeResult<T> = [T, null] | [null, Error];

/**
 * Await a promise and always return a [data, error] tuple.
 * Callers never need their own try/catch.
 */
export async function safeAwait<T>(promise: Promise<T>): Promise<SafeResult<T>> {
  try {
    const data = await promise;
    return [data, null];
  } catch (error) {
    if (error instanceof Error) {
      return [null, error];
    }
    return [null, new Error(String(error))];
  }
}
