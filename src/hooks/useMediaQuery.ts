import { useSyncExternalStore } from "react";

/**
 * レスポンシブ判定用のブレークポイント(CSS側の @media と同じ値を使うこと)
 * - COMPACT: スマホ・タブレット。右側の大きなメニュー文字をハンバーガーメニューにまとめる
 * - PHONE:   スマホ(縦/横)。情報パネルを画面いっぱいに表示する
 */
export const MQ_COMPACT = "(max-width: 1024px), (max-height: 500px)";
export const MQ_PHONE = "(max-width: 767px), (max-height: 500px)";

/** メディアクエリに一致しているかを返す(画面回転・リサイズに追従) */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}
