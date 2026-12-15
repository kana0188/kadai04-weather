/**
 * かんたんなレート制限（サーバー専用）
 *
 * 同じ利用者から短時間に大量のリクエストが来ると、外部APIの料金が増えたり上限に達したりします。
 * そこで「1分間に◯回まで」という制限を、メモリ上で簡易的に行います。
 *
 * ⚠️ サーバーのメモリに保存するため、サーバーを再起動するとリセットされます。
 *    Vercel のように複数のインスタンスで動く環境では厳密な制限にはなりません（学習用の簡易実装）。
 */

const WINDOW_MS = 60_000;
const buckets = new Map<string, number[]>();

export function isRateLimited(key: string, limitPerMinute: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limitPerMinute) {
    buckets.set(key, recent);
    return true;
  }
  recent.push(now);
  buckets.set(key, recent);

  // メモリが増え続けないよう、古いキーをときどき掃除する
  if (buckets.size > 1000) {
    for (const [k, times] of buckets) {
      if (times.every((t) => now - t >= WINDOW_MS)) buckets.delete(k);
    }
  }
  return false;
}

/** リクエストから利用者を識別するキー（IPアドレス）を取り出す */
export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}
