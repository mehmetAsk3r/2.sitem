import { fetchPostById, createComment, API_TIMEOUT_MS } from "./api";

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

test("yazma isteği (POST) 4 sn'de kesilmez; yinelenen kayıt riski yok", async () => {
  jest.useFakeTimers();
  let signal;
  let resolveFetch;
  global.fetch = jest.fn((url, opts = {}) => {
    signal = opts.signal;
    return new Promise((resolve) => { resolveFetch = resolve; });
  });
  const pending = createComment({ postId: 1, fullName: "A", content: "B" });
  jest.advanceTimersByTime(API_TIMEOUT_MS + 1);
  expect(signal ? signal.aborted : false).toBe(false);
  resolveFetch({ ok: true, json: () => Promise.resolve({ id: 1 }) });
  await expect(pending).resolves.toBeDefined();
});
