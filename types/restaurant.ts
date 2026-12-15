/**
 * 店舗データの型定義
 *
 * Google Places・ホットペッパー・モックデータでは、APIのレスポンスの形がそれぞれ異なります。
 * そこで、どのデータ源から来た店舗でも画面側が同じように扱えるよう、
 * アプリ共通の「Restaurant」型に変換（正規化）してから使います。
 *
 * また、ライブモードでは「どの情報がどのサービスから来たか」を区別して表示する必要があるため、
 * 主要な項目は Fact<T>（値＋取得元）の形で保持します。
 * 値が取得できない項目は null とし、画面では「未確認」と表示します。
 */
import type { Axis, PreferenceId, SceneId, TimeSlot } from "./search";

/** 情報の取得元 */
export type DataSource = "mock" | "google" | "hotpepper";

/** 取得元つきの値 */
export interface Fact<T> {
  value: T;
  source: DataSource;
  /** 補足（例：「一部禁煙」「個室は4名から」など、元データの表記） */
  note?: string;
}

/** 写真 */
export interface RestaurantPhoto {
  url: string;
  alt: string;
  source: DataSource;
  /** モック用のイラストかどうか（実在店舗の写真と誤認させないための表示に使う） */
  isIllustration?: boolean;
  /** Google の写真に必須の帰属表示（撮影者名とリンク） */
  attributions?: { name: string; uri?: string }[];
}

/** 予算 */
export interface Budget {
  label: string; // 表示用の文字列（例：「8,000〜10,000円」）
  min?: number;
  max?: number;
}

/**
 * モック店舗だけが持つ架空のプロフィール
 * ライブモードではこの情報は存在しません（＝独自評価の数値は出しません）。
 */
export interface MockProfile {
  /** 評価軸ごとの架空の値（1〜5） */
  axes: Record<Axis, number>;
  /** 特に向いているシーン */
  goodFor: SceneId[];
  /** 向いていないシーン（検索結果から除外する） */
  notFor: SceneId[];
  /** この店舗に当てはまる特徴（重視する条件と照合する） */
  tags: PreferenceId[];
  /** 営業している時間帯 */
  timeSlots: TimeSlot[];
  /** 受け入れ可能な最大人数 */
  maxPeople: number;
  /** エリア検索で一致させるキーワード */
  areaKeywords: string[];
  /** 店舗紹介文 */
  description: string;
  /** お店ならではの魅力 */
  highlights: string[];
  /** お店固有の注意点 */
  cautions: string[];
  /** 架空の Google 口コミ評価（モック表示用） */
  sampleRating: { rating: number; count: number };
}

/** アプリ共通の店舗データ */
export interface Restaurant {
  /** アプリ内ID（例：mock-001 / hp-J000000000 / gp-ChIJ... / hp-J000~gp-ChIJ...） */
  id: string;
  kind: "mock" | "live";
  name: string;
  /** 一覧で表示するエリア名（例：「東京・銀座」） */
  area: string;
  genre: Fact<string> | null;
  address: Fact<string> | null;
  budget: Fact<Budget> | null;
  lunchBudget: Fact<Budget> | null;
  privateRoom: Fact<boolean> | null;
  nonSmoking: Fact<boolean> | null;
  /** ランチ営業の有無 */
  lunch: Fact<boolean> | null;
  access: Fact<string> | null;
  openingHours: Fact<string[]> | null;
  holidays: Fact<string> | null;
  /** 設備・サービス（例：「カード可」「飲み放題あり」） */
  features: Fact<string[]> | null;
  catchCopy: Fact<string> | null;
  /** Google の口コミ評価（モックでは架空値） */
  rating: Fact<{ rating: number; count: number }> | null;
  photos: RestaurantPhoto[];
  links: {
    googleMaps?: string;
    website?: string;
    hotpepper?: string;
  };
  location?: { lat: number; lng: number };
  /** 電話番号（店舗の照合に使う。取得できた場合のみ） */
  phone?: string;
  /** この店舗の情報を提供したサービス一覧 */
  sources: DataSource[];
  /** モック店舗の場合のみ存在 */
  mock?: MockProfile;
}
