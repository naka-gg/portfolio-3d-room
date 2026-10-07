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
/** 尾の長さ(px)。軌道に沿って曲がる */
const TAIL_LENGTH = 320;
/** 先頭の太さ(px)。尾の先に向かって細くなる */
const THICKNESS = 3;
/** 軌道の曲がり具合(流れる距離に対する割合)。0で直線、大きいほど大きな弧を描く */
const CURVE = 0.3;
/** 尾を何分割して描くか(多いほど滑らかな曲線になる) */
const TAIL_STEPS = 40;
/** 部屋にズームインしすぎているとき(0=最大ズームアウト〜1=最大ズームイン)は出さない */
const ZOOM_LIMIT = 0.5;
/* ==================================================== */

/** 軌道を折れ線に区切る数(長さの計算用) */
const PATH_SAMPLES = 120;

interface Pt {
  x: number;
  y: number;
}

/** 1回分の飛行(軌道を細かく区切った点列と、始点からの累積距離) */
interface Flight {
  start: number;
  points: Pt[];
  cum: number[];
  total: number;
}

/** 弧の軌道を作る: 画面の中央寄りのランダムな点を通る、ランダムな向きの2次ベジェ曲線 */
function createFlight(): Flight {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const cx = vw * (0.2 + Math.random() * 0.6);
  const cy = vh * (0.2 + Math.random() * 0.6);
  const angle = Math.random() * Math.PI * 2;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const travel = Math.hypot(vw, vh) * TRAVEL_RATIO;
  const half = travel / 2;

  // 始点(p0)→終点(p2)を結ぶ線から、横にずらした点(p1)に引き寄せられる曲線
  const p0 = { x: cx - dx * half, y: cy - dy * half };
  const p2 = { x: cx + dx * half, y: cy + dy * half };
  // 進行方向に垂直な向きへ膨らませる(左右どちらに曲がるかはランダム)
  const side = Math.random() < 0.5 ? -1 : 1;
  const bend = side * travel * CURVE * (0.7 + Math.random() * 0.3);
  const p1 = { x: cx - dy * bend, y: cy + dx * bend };

  const points: Pt[] = [];
  const cum: number[] = [0];
  for (let i = 0; i <= PATH_SAMPLES; i++) {
    const t = i / PATH_SAMPLES;
    const u = 1 - t;
    const p = {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    };
    points.push(p);
    if (i > 0) cum.push(cum[i - 1] + Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y));
  }
  return { start: performance.now(), points, cum, total: cum[cum.length - 1] };
}

/** 始点から距離 s だけ進んだ軌道上の位置 */
function pointAt(f: Flight, s: number): Pt {
  const { points, cum } = f;
  if (s <= 0) return points[0];
  if (s >= f.total) return points[points.length - 1];
  let lo = 0;
  let hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= s) lo = mid;
    else hi = mid;
  }
  const seg = cum[hi] - cum[lo] || 1;
  const k = (s - cum[lo]) / seg;
  return {
    x: points[lo].x + (points[hi].x - points[lo].x) * k,
    y: points[lo].y + (points[hi].y - points[lo].y) * k,
  };
}

/**
 * 流れ星A: 画面全体に重ねる2Dの流れ星(Canvas)。
 * ロゴ・メニュー文字・部屋の前を、ランダムな位置・向きで、弧を描いて大きく横切る。
 * 尾も軌道に沿って曲がる。
 * (文字やボタンは3Dの上に重なるHTMLのため、3D空間内ではその前を通せないので、2D描画で重ねる)
 * 操作は妨げない(pointer-events: none)。
 */
export function ShootingStarA() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let flight: Flight | null = null;
    let timer: number | undefined;
    let raf: number | undefined;

    // 画面サイズ(と高解像度ディスプレイ)に合わせる。描画はCSSピクセル単位で行う
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!flight) return;

      const t = (now - flight.start) / DURATION_MS;
      if (t >= 1) {
        flight = null;
        return;
      }

      // 出始めと消え際は薄く
      const envelope = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1;
      // 先頭の位置(軌道上の距離)と、そこから尾の長さだけ戻った位置
      const head = flight.total * t;
      const tailStart = Math.max(0, head - TAIL_LENGTH);

      ctx.strokeStyle = "rgb(255, 250, 240)";
      ctx.lineCap = "butt";
      ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
      ctx.shadowBlur = 4;

      // 尾: 軌道に沿って小さな線分をつなぎ、先頭ほど太く・濃く
      let prev = pointAt(flight, tailStart);
      for (let i = 1; i <= TAIL_STEPS; i++) {
        const k = i / TAIL_STEPS;
        const cur = pointAt(flight, tailStart + (head - tailStart) * k);
        ctx.globalAlpha = Math.pow(k, 2.2) * envelope * 0.95;
        ctx.lineWidth = Math.max(0.6, THICKNESS * k);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(cur.x, cur.y);
        ctx.stroke();
        prev = cur;
      }

      // 先頭の光の点
      ctx.globalAlpha = envelope;
      ctx.fillStyle = "rgb(255, 252, 245)";
      ctx.beginPath();
      ctx.arc(prev.x, prev.y, THICKNESS * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      if (flight) raf = requestAnimationFrame(loop);
    };

    const fire = () => {
      flight = createFlight();
      raf = requestAnimationFrame(loop);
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

    return () => {
      window.clearTimeout(timer);
      if (raf !== undefined) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 23, // 右のメニュー(22)・情報パネル(20)より前面
        pointerEvents: "none",
      }}
    />
  );
}