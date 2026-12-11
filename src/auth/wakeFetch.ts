const WAIT_WINDOW_MS = 60_000;
const REQUEST_TIMEOUT_MS = 10_000;

const pause = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function wakeAwareFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const startedAt = Date.now();
  const originalRequest = input instanceof Request ? input : undefined;
  const method = (
    init?.method ||
    originalRequest?.method ||
    "GET"
  ).toUpperCase();

  while (Date.now() - startedAt < WAIT_WINDOW_MS) {
    const controller = new AbortController();
    const externalSignal = init?.signal || originalRequest?.signal;
    const abortFromCaller = () => controller.abort(externalSignal?.reason);
    externalSignal?.addEventListener("abort", abortFromCaller, { once: true });
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const requestInput = originalRequest ? originalRequest.clone() : input;
      const response = await fetch(requestInput, {
        ...init,
        signal: controller.signal,
      });
      if (![502, 503, 504].includes(response.status)) return response;
    } catch (error) {
      if (externalSignal?.aborted) throw error;
      if (method !== "GET") throw error;
      if (!(error instanceof TypeError) && !controller.signal.aborted)
        throw error;
    } finally {
      clearTimeout(timeout);
      externalSignal?.removeEventListener("abort", abortFromCaller);
    }

    const remaining = WAIT_WINDOW_MS - (Date.now() - startedAt);
    if (remaining > 0) await pause(Math.min(2_500, remaining));
  }

  throw new Error(
    "The store is taking longer than expected to wake up. Please try again.",
  );
}
