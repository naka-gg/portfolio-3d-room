import { useEffect, useRef } from "react";
import { useSceneStore } from "../store/useSceneStore";

/* ================= 調整用パラメータ ================= */
/** 読み込み後、最初に流れるまでの秒数 */
const FIRST_DELAY = 8;
/** 出現間隔(秒)。この範囲でランダムに決まる(平均45秒) */
const INTERVAL: [number, number] = [40, 50];
/** 流れる時間(ミリ秒) */
const DURATION_MS = 1400;
/** 流れる距離(画面の対角線に対する割合)。大きいほど画面を大きく横切る */
const TRAVEL_RATIO = 0.9;
/** 尾を含めた長さ / 太さ(px) */
const TAIL_LENGTH = 320;
const THICKNESS = 3;
/** 部屋にズームインしすぎているとき(0=最大ズームアウト〜1=最大ズームイン)は出さない */
const ZOOM_LIMIT = 0.5;
/* ==================================================== */

/**
 * 流れ星A: 画面全体に重ねる2Dの流れ星。
 * ロゴ・メニュー文字・部屋の前を、ランダムな位置・向きで大きく横切る。
 * (文字やボタンは3Dの上に重なるHTMLのため、3D空間内ではその前を通せないので、HTMLで描く)
 * 操作は妨げない(pointer-events: none)。
 */
export function ShootingStarA() {
  const starRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: number | undefined;

    const fire = () => {
      const el = starRef.current;
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // 画面の中央寄りのランダムな点を通る、ランダムな向きの直線
      const cx = vw * (0.2 + Math.random() * 0.6);
      const cy = vh * (0.2 + Math.random() * 0.6);
      const angle = Math.random() * Math.PI * 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const travel = Math.hypot(vw, vh) * TRAVEL_RATIO;

      // t(0〜1)での位置。要素の中心が (x, y) に来るよう、尾の長さ・太さの半分だけずらす
      const at = (t: number) => {
        const x = cx + dx * travel * (t - 0.5) - TAIL_LENGTH / 2;
        const y = cy + dy * travel * (t - 0.5) - THICKNESS / 2;
        return `translate(${x}px, ${y}px) rotate(${angle}rad)`;
      };

      el.animate(
        [
          { transform: at(0), opacity: 0 },
          { transform: at(0.15), opacity: 1, offset: 0.15 },
          { transform: at(0.8), opacity: 1, offset: 0.8 },
          { transform: at(1), opacity: 0 },
        ],
        { duration: DURATION_MS, easing: "linear" }
      );
    };

    const schedule = (seconds: number) => {
      timer = window.setTimeout(tick, seconds * 1000);
    };

    const tick = () => {
      const s = useSceneStore.getState();
      const canShow =
        s.viewMode === "overview" &&
        !s.activePanel &&
        !s.isEditMode &&
        s.overviewZoomT < ZOOM_LIMIT &&
        document.visibilityState === "visible";

      if (!canShow) {
        schedule(3); // 条件を満たすまで、3秒ごとに再確認
        return;
      }
      fire();
      schedule(INTERVAL[0] + Math.random() * (INTERVAL[1] - INTERVAL[0]));
    };

    schedule(FIRST_DELAY);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 23, // 右のメニュー(22)・情報パネル(20)より前面
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        ref={starRef}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: TAIL_LENGTH,
          height: THICKNESS,
          borderRadius: 999,
          opacity: 0,
          background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,250,240,0.95))",
          filter: "drop-shadow(0 0 4px rgba(255,255,255,0.8))",
        }}
      />
    </div>
  );
}