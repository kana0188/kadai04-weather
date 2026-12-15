/**
 * 同一店舗の照合（ライブモード用）
 *
 * Google Places とホットペッパーでは店舗IDが異なるため、
 * 「店名が似ている」かつ「位置が十分に近い」場合のみ、同じ店舗とみなします。
 *
 * 誤って別の店舗の情報を混ぜてしまうことの方が問題が大きいため、判定は厳しめにしています。
 * - 候補が2件以上あり、どれか決められない場合は統合しない
 * - 統合しても、各項目は Fact の source で「どこから来た情報か」を区別したまま保持する
 */
import type { Restaurant } from "@/types/restaurant";

/** 店名を比較しやすくする（空白・記号・全角半角の違いを取り除く） */
export function normalizeName(name: string): string {
  return name
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･\-‐ー－'’"“”()（）【】「」\[\]&＆.,、。!！?？]/gu, "");
}

/** 2文字ずつの組（bigram）の一致率で、文字列の似ている度合いを 0〜1 で返す */
export function nameSimilarity(a: string, b: string): number {
  const x = normalizeName(a);
  const y = normalizeName(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.includes(y) || y.includes(x)) return 0.9;
  const bigrams = (s: string) => {
    const set = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) {
      const bg = s.slice(i, i + 2);
      set.set(bg, (set.get(bg) ?? 0) + 1);
    }
    return set;
  };
  const bx = bigrams(x);
  const by = bigrams(y);
  let overlap = 0;
  for (const [bg, count] of bx) overlap += Math.min(count, by.get(bg) ?? 0);
  const total = Math.max(x.length - 1, 0) + Math.max(y.length - 1, 0);
  return total === 0 ? 0 : (2 * overlap) / total;
}

/** 2地点間の距離（メートル）。ハバーサインの公式 */
export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const digits = (s?: string) => (s ?? "").replace(/\D/g, "");

/** 同一店舗とみなせるか */
export function isSameRestaurant(hp: Restaurant, gp: Restaurant): boolean {
  // 電話番号が両方あり一致すれば、同一店舗とみなす
  if (hp.phone && gp.phone && digits(hp.phone).length >= 10 && digits(hp.phone) === digits(gp.phone)) return true;
  // 位置情報がない場合は判断できないので統合しない
  if (!hp.location || !gp.location) return false;
  const distance = distanceMeters(hp.location, gp.location);
  const similarity = nameSimilarity(hp.name, gp.name);
  return distance <= 80 && similarity >= 0.6;
}

/** ホットペッパーの店舗を基本に、Google の評価・写真・リンクを追加する */
export function mergePair(hp: Restaurant, gp: Restaurant): Restaurant {
  return {
    ...hp,
    id: `${hp.id}~${gp.id}`,
    // 予算・営業時間はホットペッパーにない場合のみ Google の値を使う（取得元は Fact に残る）
    budget: hp.budget ?? gp.budget,
    openingHours: hp.openingHours ?? gp.openingHours,
    rating: gp.rating,
    photos: [...hp.photos, ...gp.photos],
    links: { ...hp.links, googleMaps: gp.links.googleMaps, website: gp.links.website },
    location: hp.location ?? gp.location,
    phone: hp.phone ?? gp.phone,
    sources: ["hotpepper", "google"],
  };
}

/**
 * 2つのサービスの候補を照合して1つのリストにする
 * - 確信を持って一致した組だけを統合する
 * - 統合できなかった店舗は、それぞれ単独の候補として残す
 */
export function mergeCandidates(hotpepper: Restaurant[], google: Restaurant[]): Restaurant[] {
  const usedGoogle = new Set<string>();
  const merged: Restaurant[] = [];

  for (const hp of hotpepper) {
    const matches = google.filter((gp) => !usedGoogle.has(gp.id) && isSameRestaurant(hp, gp));
    if (matches.length === 1) {
      usedGoogle.add(matches[0].id);
      merged.push(mergePair(hp, matches[0]));
    } else {
      // 一致なし、または複数候補で決められない場合は統合しない
      merged.push(hp);
    }
  }
  for (const gp of google) {
    if (!usedGoogle.has(gp.id)) merged.push(gp);
  }
  return merged;
}
