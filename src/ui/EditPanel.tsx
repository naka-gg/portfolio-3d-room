import { useMemo, useState } from "react";
import {
  useSceneStore,
  DESK_ITEM_LABELS,
  type DeskItemKey,
  type ItemTransform,
} from "../store/useSceneStore";
import "./editPanel.css";

const ITEM_KEYS: DeskItemKey[] = [
  "desk",
  "chair",
  "screen",
  "keyboard",
  "mouse",
  "paper",
  "laptop",
  "phone",
];

const rad2deg = (r: number) => (r * 180) / Math.PI;
const deg2rad = (d: number) => (d * Math.PI) / 180;
const round = (n: number, digits = 3) => Math.round(n * 10 ** digits) / 10 ** digits;

/**
 * デスク上の各素材を、コードを書き換えずに画面上のスライダーで
 * その場で動かして確認するための調整パネル。
 * 「コードをコピー」で、今の数値をDesk.tsx用のコード片として書き出せます。
 */
export function EditPanel() {
  const layout = useSceneStore((s) => s.deskLayout);
  const updateDeskItem = useSceneStore((s) => s.updateDeskItem);
  const deskScale = useSceneStore((s) => s.deskScale);
  const setDeskScale = useSceneStore((s) => s.setDeskScale);
  const resetDeskLayout = useSceneStore((s) => s.resetDeskLayout);
  const toggleEditMode = useSceneStore((s) => s.toggleEditMode);

  const [openKey, setOpenKey] = useState<DeskItemKey>("desk");
  const [copied, setCopied] = useState(false);

  const generatedCode = useMemo(() => generateCode(layout, deskScale), [layout, deskScale]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // クリップボードAPIが使えない場合は何もしない(下のテキストエリアから手動コピー可能)
    }
  };

  return (
    <div className="edit-panel">
      <div className="edit-panel__header">
        <span>🛠 配置調整モード</span>
        <button className="edit-panel__close" onClick={toggleEditMode} aria-label="閉じる">
          ×
        </button>
      </div>

      <div className="edit-panel__global">
        <label>
          全体の大きさ ({deskScale.toFixed(2)}x)
          <input
            type="range"
            min={0.5}
            max={3}
            step={0.02}
            value={deskScale}
            onChange={(e) => setDeskScale(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="edit-panel__tabs">
        {ITEM_KEYS.map((key) => (
          <button
            key={key}
            className={`edit-panel__tab ${openKey === key ? "is-active" : ""}`}
            onClick={() => setOpenKey(key)}
          >
            {DESK_ITEM_LABELS[key]}
          </button>
        ))}
      </div>

      <ItemEditor
        itemKey={openKey}
        transform={layout[openKey]}
        onChange={(patch) => updateDeskItem(openKey, patch)}
      />

      <div className="edit-panel__actions">
        <button className="edit-panel__btn edit-panel__btn--ghost" onClick={resetDeskLayout}>
          初期値に戻す
        </button>
        <button className="edit-panel__btn" onClick={handleCopy}>
          {copied ? "コピーしました ✓" : "コードをコピー"}
        </button>
      </div>

      <details className="edit-panel__code">
        <summary>コードを見る(コピーできない場合はここから手動で)</summary>
        <textarea readOnly value={generatedCode} onFocus={(e) => e.currentTarget.select()} />
      </details>
    </div>
  );
}

function ItemEditor({
  transform,
  onChange,
}: {
  itemKey: DeskItemKey;
  transform: ItemTransform;
  onChange: (patch: Partial<ItemTransform>) => void;
}) {
  const [x, y, z] = transform.position;
  const [rx, ry, rz] = transform.rotation;

  const setPos = (index: 0 | 1 | 2, value: number) => {
    const next: [number, number, number] = [...transform.position];
    next[index] = value;
    onChange({ position: next });
  };
  const setRotDeg = (index: 0 | 1 | 2, valueDeg: number) => {
    const next: [number, number, number] = [...transform.rotation];
    next[index] = deg2rad(valueDeg);
    onChange({ rotation: next });
  };

  return (
    <div className="edit-panel__grid">
      <fieldset>
        <legend>位置 (position)</legend>
        <NumberRow label="X" value={x} step={0.02} onChange={(v) => setPos(0, v)} />
        <NumberRow label="Y" value={y} step={0.02} onChange={(v) => setPos(1, v)} />
        <NumberRow label="Z" value={z} step={0.02} onChange={(v) => setPos(2, v)} />
      </fieldset>

      <fieldset>
        <legend>回転 (度) </legend>
        <NumberRow label="X" value={rad2deg(rx)} step={5} onChange={(v) => setRotDeg(0, v)} />
        <NumberRow label="Y" value={rad2deg(ry)} step={5} onChange={(v) => setRotDeg(1, v)} />
        <NumberRow label="Z" value={rad2deg(rz)} step={5} onChange={(v) => setRotDeg(2, v)} />
      </fieldset>

      <fieldset>
        <legend>この素材だけの倍率</legend>
        <NumberRow
          label="scale"
          value={transform.scale}
          step={0.01}
          onChange={(v) => onChange({ scale: v })}
        />
      </fieldset>
    </div>
  );
}

function NumberRow({
  label,
  value,
  step,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="edit-panel__row">
      <span className="edit-panel__row-label">{label}</span>
      <input
        type="range"
        min={value - 2}
        max={value + 2}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <input
        type="number"
        step={step}
        value={round(value, 3)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="edit-panel__number"
      />
    </div>
  );
}

function generateCode(layout: Record<DeskItemKey, ItemTransform>, deskScale: number): string {
  const lines = ITEM_KEYS.map((key) => {
    const t = layout[key];
    const pos = t.position.map((n) => round(n, 3)).join(", ");
    const rot = t.rotation.map((n) => round(n, 4)).join(", ");
    return `  ${key}: { position: [${pos}], rotation: [${rot}], scale: ${round(t.scale, 3)} },`;
  });

  return [
    `// DESK_SCALE (Deskコンポーネントを呼び出している側、または`,
    `// useSceneStore.ts の DEFAULT_DESK_SCALE に設定)`,
    `const DESK_SCALE = ${round(deskScale, 3)};`,
    "",
    "// useSceneStore.ts の DEFAULT_DESK_LAYOUT に丸ごと置き換えてください",
    "const DEFAULT_DESK_LAYOUT = {",
    ...lines,
    "};",
  ].join("\n");
}
