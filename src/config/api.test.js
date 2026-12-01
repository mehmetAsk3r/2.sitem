import { fetchPostById, API_TIMEOUT_MS } from "./api";

// Yanıt vermeyen API: istek ancak iptal sinyali gelince düşer.
const hangingFetch = (url, opts = {}) =>
  new Promise((_, reject) => {
    if (opts.signal) opts.signal.addEventListener("abort", () => reject(new Error("aborted")));
  });

afterEach(() => {
  jest.useRealTimers();
  delete global.fetch;
});

test("yanıt vermeyen API isteği zaman aşımında düşer, yedek içerik devreye girebilir", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn(hangingFetch);
  const pending = fetchPostById(1);
  jest.advanceTimersByTime(API_TIMEOUT_MS + 1);
  await expect(pending).rejects.toThrow();
  expect(API_TIMEOUT_MS).toBeLessThanOrEqual(5000);
});
