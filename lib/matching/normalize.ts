/**
 * 外部APIのレスポンス → アプリ共通の Restaurant 型 への変換（正規化）
 *
 * サービスごとに項目名や表記がバラバラなので、ここで1つの形にそろえます。
 * 取得できなかった項目は null にし、推測で埋めることはしません。
 */
import type { GooglePlace } from "@/lib/services/googlePlaces";
import type { HotpepperShop } from "@/lib/services/hotpepper";
import type { Budget, Fact, Restaurant } from "@/types/restaurant";

// ─────────────────────────────────────────────
// 共通ヘルパー
// ─────────────────────────────────────────────

/** 「東京都千代田区丸の内1-1」→「東京都千代田区」のように、住所からエリア名を取り出す */
export function areaFromAddress(address: string | undefined): string {
  if (!address) return "エリア未確認";
  const cleaned = address.replace(/^日本、?\s*/u, "").replace(/〒?\d{3}-\d{4}\s*/u, "");
  const match = cleaned.match(/^(.+?[都道府県])(.+?[市区町村])/u);
  return match ? `${match[1]}${match[2]}` : cleaned.slice(0, 12);
}

/** 「あり」「なし」などの表記を true / false / null（未確認）に変換する */
function parseYesNo(value: string | undefined): boolean | null {
  if (!value) return null;
  if (value.startsWith("あり") || value.startsWith("可")) return true;
  if (value.startsWith("なし") || value.startsWith("不可")) return false;
  return null;
}

function fact<T>(value: T | null | undefined, source: Fact<T>["source"], note?: string): Fact<T> | null {
  if (value === null || value === undefined) return null;
  return note ? { value, source, note } : { value, source };
}

// ─────────────────────────────────────────────
// ホットペッパー
// ─────────────────────────────────────────────

/** 「3001～4000円」「～1000円」「30001円～」などの予算表記を数値に変換する */
export function parseHotpepperBudget(name: string | undefined): Budget | null {
  if (!name) return null;
  const numbers = (name.match(/\d+/g) ?? []).map(Number);
  if (numbers.length === 0) return null;
  const startsWithTilde = /^[～~]/u.test(name);
  const endsWithTilde = /[～~]$/u.test(name);
  if (numbers.length >= 2) return { label: name, min: numbers[0], max: numbers[1] };
  if (startsWithTilde) return { label: name, min: 0, max: numbers[0] };
  if (endsWithTilde) return { label: name, min: numbers[0] };
  return { label: name, min: numbers[0], max: numbers[0] };
}

/** 禁煙情報：「全面禁煙」のみ true。「一部禁煙」「禁煙席なし」は false（全席禁煙ではない） */
function parseNonSmoking(value: string | undefined): Fact<boolean> | null {
  if (!value || value.includes("未確認")) return null;
  if (value.includes("全面禁煙")) return { value: true, source: "hotpepper", note: value };
  if (value.includes("一部禁煙") || value.includes("禁煙席なし") || value.includes("喫煙")) {
    return { value: false, source: "hotpepper", note: value };
  }
  return null;
}

/** 設備・サービス情報のうち「あり」「利用可」のものを一覧にする */
function hotpepperFeatures(shop: HotpepperShop): string[] {
  const candidates: [string | undefined, string][] = [
    [shop.card, "カード利用可"],
    [shop.course, "コースあり"],
    [shop.free_drink, "飲み放題あり"],
    [shop.wifi, "Wi-Fiあり"],
    [shop.parking, "駐車場あり"],
    [shop.barrier_free, "バリアフリー"],
    [shop.child, "お子さま連れ可"],
  ];
  return candidates
    .filter(([value]) => value !== undefined && (value.startsWith("あり") || value.startsWith("利用可") || value.startsWith("お子様連れ歓迎")))
    .map(([, label]) => label);
}

export function normalizeHotpepperShop(shop: HotpepperShop): Restaurant {
  const src = "hotpepper" as const;
  const privateRoom = parseYesNo(shop.private_room);
  const lat = Number(shop.lat);
  const lng = Number(shop.lng);
  const features = hotpepperFeatures(shop);
  const photoUrl = shop.photo?.pc?.l ?? shop.photo?.pc?.m;

  return {
    id: `hp-${shop.id}`,
    kind: "live",
    name: shop.name,
    area: areaFromAddress(shop.address),
    genre: fact(shop.genre?.name, src),
    address: fact(shop.address, src),
    budget: fact(parseHotpepperBudget(shop.budget?.name), src, shop.budget?.average || undefined),
    lunchBudget: null,
    privateRoom: fact(privateRoom, src, shop.private_room),
    nonSmoking: parseNonSmoking(shop.non_smoking),
    lunch: fact(parseYesNo(shop.lunch), src),
    access: fact(shop.access, src),
    openingHours: fact(shop.open ? [shop.open] : null, src),
    holidays: fact(shop.close, src),
    features: fact(features.length ? features : null, src),
    catchCopy: fact(shop.genre?.catch || shop.catch, src),
    rating: null, // ホットペッパーからは口コミ評価を取得しない
    photos: photoUrl ? [{ url: photoUrl, alt: `${shop.name}の写真`, source: src }] : [],
    links: { hotpepper: shop.urls?.pc },
    location: Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined,
    sources: [src],
  };
}

// ─────────────────────────────────────────────
// Google Places
// ─────────────────────────────────────────────

const PRICE_LEVEL_LABELS: Record<string, string> = {
  PRICE_LEVEL_FREE: "無料",
  PRICE_LEVEL_INEXPENSIVE: "お手頃（Google の価格帯）",
  PRICE_LEVEL_MODERATE: "普通（Google の価格帯）",
  PRICE_LEVEL_EXPENSIVE: "やや高め（Google の価格帯）",
  PRICE_LEVEL_VERY_EXPENSIVE: "高め（Google の価格帯）",
};

function googleBudget(place: GooglePlace): Budget | null {
  const start = Number(place.priceRange?.startPrice?.units);
  const end = Number(place.priceRange?.endPrice?.units);
  if (Number.isFinite(start) && start > 0) {
    const hasEnd = Number.isFinite(end) && end > 0;
    return {
      label: hasEnd ? `${start.toLocaleString("ja-JP")}〜${end.toLocaleString("ja-JP")}円` : `${start.toLocaleString("ja-JP")}円〜`,
      min: start,
      max: hasEnd ? end : undefined,
    };
  }
  // 価格帯（$〜$$$$）しかない場合は、金額での比較はできないので label だけ持つ
  const label = place.priceLevel ? PRICE_LEVEL_LABELS[place.priceLevel] : undefined;
  return label ? { label } : null;
}

export function normalizeGooglePlace(place: GooglePlace): Restaurant {
  const src = "google" as const;
  const name = place.displayName?.text ?? "名称未確認";
  const rating =
    typeof place.rating === "number" ? { rating: place.rating, count: place.userRatingCount ?? 0 } : null;

  return {
    id: `gp-${place.id}`,
    kind: "live",
    name,
    area: areaFromAddress(place.formattedAddress),
    genre: fact(place.primaryTypeDisplayName?.text, src),
    address: fact(place.formattedAddress?.replace(/^日本、?\s*/u, ""), src),
    budget: fact(googleBudget(place), src),
    lunchBudget: null,
    privateRoom: null, // Google Places からは個室の有無を取得できない
    nonSmoking: null,
    lunch: null,
    access: null,
    openingHours: fact(place.regularOpeningHours?.weekdayDescriptions, src),
    holidays: null,
    features: null,
    catchCopy: null,
    rating: fact(rating, src),
    // 写真は最大3枚。APIキーを隠すため、自前の /api/photos を経由して表示する
    photos: (place.photos ?? []).slice(0, 3).map((photo) => ({
      url: `/api/photos?name=${encodeURIComponent(photo.name)}`,
      alt: `${name}の写真`,
      source: src,
      attributions: (photo.authorAttributions ?? [])
        .filter((a) => a.displayName)
        .map((a) => ({ name: a.displayName!, uri: a.uri })),
    })),
    links: { googleMaps: place.googleMapsUri, website: place.websiteUri },
    location: place.location ? { lat: place.location.latitude, lng: place.location.longitude } : undefined,
    phone: place.nationalPhoneNumber,
    sources: [src],
  };
}
