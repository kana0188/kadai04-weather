/**
 * 環境変数の読み込み（サーバー専用）
 *
 * ⚠️ このファイルは Route Handler やサーバー側のサービス層からのみ import してください。
 *    クライアントコンポーネント（"use client"）から import してはいけません。
 *
 * Next.js では `NEXT_PUBLIC_` で始まる環境変数だけがブラウザ向けのコードに埋め込まれます。
 * APIキーには `NEXT_PUBLIC_` を付けていないため、ブラウザには送られません。
 */
import type { ApiMode } from "@/types/api";

/**
 * Gemini のモデルが未指定のときに使う既定値。
 * 公式ドキュメント（https://ai.google.dev/gemini-api/docs/models）で、
 * 開発時点で一般提供（GA）されている軽量モデルを確認して設定しています。
 * モデルは更新されるため、利用時に最新のモデル一覧を確認し、GEMINI_MODEL で変更してください。
 */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export interface ServerConfig {
  mode: ApiMode;
  googlePlacesApiKey: string | null;
  hotpepperApiKey: string | null;
  geminiApiKey: string | null;
  geminiModel: string;
}

/** 空文字や空白だけの値は「未設定」として扱う */
function readEnv(name: string): string | null {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : null;
}

export function getServerConfig(): ServerConfig {
  // API_MODE が "live" のときだけライブモード。それ以外（未設定・誤字を含む）は安全側のモックモード。
  const mode: ApiMode = readEnv("API_MODE") === "live" ? "live" : "mock";

  return {
    mode,
    googlePlacesApiKey: readEnv("GOOGLE_PLACES_API_KEY"),
    hotpepperApiKey: readEnv("HOTPEPPER_API_KEY"),
    geminiApiKey: readEnv("GEMINI_API_KEY"),
    geminiModel: readEnv("GEMINI_MODEL") ?? DEFAULT_GEMINI_MODEL,
  };
}
