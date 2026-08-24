import { useMemo, useState } from "react";
import {
  useSceneStore,
  DESK_ITEM_LABELS,
  type DeskItemKey,
  type ItemTransform,
} from "../store/useSceneStore";
import { FURNITURE_REGISTRY } from "../data/furniture";
import "./editPanel.css";

const DESK_KEYS: DeskItemKey[] = [
  "desk",
  "chair",
  "screen",
  "keyboard",
  "mouse",
  "paper",
  "laptop",
  "phone",
];

type Group = "desk" | "furniture";

const rad2deg = (r: number) => (r * 180) / Math.PI;
const deg2rad = (d: number) => (d * Math.PI) / 180;
const round = (n: number, digits = 3) => Math.round(n * 10 ** digits) / 10 ** digits;

/**
 * デスク一式・その他の家具の両方を、コードを書き換えずに画面上のスライダーで
 * その場で動かして確認するための調整パネル。
 * 「コードをコピー」で、今の数値をコード片として書き出せます。
 */
export function EditPanel() {
  const deskLayout = useSceneStore((s) => s.deskLayout);
  const updateDeskItem = useSceneStore((s) => s.updateDeskItem);
  const deskScale = useSceneStore((s) => s.deskScale);
  const setDeskScale = useSceneStore((s) => s.setDeskScale);
  const resetDeskLayout = useSceneStore((s) => s.resetDeskLayout);

  const furnitureLayout = useSceneStore((s) => s.furnitureLayout);
  const updateFurnitureItem = useSceneStore((s) => s.updateFurnitureItem);
  const resetFurnitureLayout = useSceneStore((s) => s.resetFurnitureLayout);

  const toggleEditMode = useSceneStore((s) => s.toggleEditMode);

  const [group, setGroup] = useState<Group>("desk");
  const [openDeskKey, setOpenDeskKey] = useState<DeskItemKey>("desk");
  const [openFurnitureId, setOpenFurnitureId] = useState<string>(FURNITURE_REGISTRY[0]?.id ?? "");
  const [copied, setCopied] = useState(false);

  const deskCode = useMemo(() => generateDeskCode(deskLayout, deskScale), [deskLayout, deskScale]);
  const furnitureCode = useMemo(() => generateFurnitureCode(furnitureLayout), [furnitureLayout]);
  const code = group === "desk" ? deskCode : furnitureCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // クリップボードAPIが使えない場合は下のテキストエリアから手動コピー
    }
  };

  const currentTransform =
    group === "desk" ? deskLayout[openDeskKey] : furnitureLayout[openFurnitureId];
  const handleChange = (patch: Partial<ItemTransform>) => {
    if (group === "desk") updateDeskItem(openDeskKey, patch);
    else updateFurnitureItem(openFurnitureId, patch);
  };

  return (
    <div className="edit-panel">
      <div className="edit-panel__header">
        <span>🛠 配置調整モード</span>
        <button className="edit-panel__close" onClick={toggleEditMode} aria-label="閉じる">
          ×
        </button>
      </div>

      <div className="edit-panel__group-switch">
        <button
          className={group === "desk" ? "is-active" : ""}
          onClick={() => setGroup("desk")}
        >
          デスク類
        </button>
        <button
          className={group === "furniture" ? "is-active" : ""}
          onClick={() => setGroup("furniture")}
        >
          その他の家具
        </button>
      </div>

      {group === "desk" && (
        <div className="edit-panel__global">
          <label>
            デスク一式 全体の大きさ ({deskScale.toFixed(2)}x)
            <input
              type="range"
              min={0.5}
              max={4}
              step={0.02}
              value={deskScale}
              onChange={(e) => setDeskScale(Number(e.target.value))}
            />
          </label>
        </div>
      )}

      <div className="edit-panel__tabs">
        {group === "desk"
          ? DESK_KEYS.map((key) => (
              <button
                key={key}
                className={`edit-panel__tab ${openDeskKey === key ? "is-active" : ""}`}
                onClick={() => setOpenDeskKey(key)}
              >
                {DESK_ITEM_LABELS[key]}
              </button>
            ))
          : FURNITURE_REGISTRY.map((item) => (
              <button
                key={item.id}
                className={`edit-panel__tab ${openFurnitureId === item.id ? "is-active" : ""}`}
                onClick={() => setOpenFurnitureId(item.id)}
              >
                {item.label}
              </button>
            ))}
      </div>

      {currentTransform && <ItemEditor transform={currentTransform} onChange={handleChange} />}

      <div className="edit-panel__actions">
        <button
          className="edit-panel__btn edit-panel__btn--ghost"
          onClick={group === "desk" ? resetDeskLayout : resetFurnitureLayout}
        >
          初期値に戻す
        </button>
        <button className="edit-panel__btn" onClick={handleCopy}>
          {copied ? "コピーしました ✓" : "コードをコピー"}
        </button>
      </div>

      <details className="edit-panel__code">
        <summary>コードを見る(コピーできない場合はここから手動で)</summary>
        <textarea readOnly value={code} onFocus={(e) => e.currentTarget.select()} />
      </details>
    </div>
  );
}

function ItemEditor({
  transform,
  onChange,
}: {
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
        <legend>この素材の倍率</legend>
        <NumberRow
          label="scale"
          value={transform.scale}
          step={0.05}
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

function generateDeskCode(layout: Record<DeskItemKey, ItemTransform>, deskScale: number): string {
  const lines = DESK_KEYS.map((key) => {
    const t = layout[key];
    const pos = t.position.map((n) => round(n, 3)).join(", ");
    const rot = t.rotation.map((n) => round(n, 4)).join(", ");
    return `  ${key}: { position: [${pos}], rotation: [${rot}], scale: ${round(t.scale, 3)} },`;
  });

  return [
    "// src/store/useSceneStore.ts の DEFAULT_DESK_SCALE に設定",
    `export const DEFAULT_DESK_SCALE = ${round(deskScale, 3)};`,
    "",
    "// src/store/useSceneStore.ts の DEFAULT_DESK_LAYOUT に丸ごと置き換え",
    "export const DEFAULT_DESK_LAYOUT: Record<DeskItemKey, ItemTransform> = {",
    ...lines,
    "};",
  ].join("\n");
}

function generateFurnitureCode(layout: Record<string, ItemTransform>): string {
  const lines = FURNITURE_REGISTRY.map((item) => {
    const t = layout[item.id];
    if (!t) return "";
    const pos = t.position.map((n) => round(n, 3)).join(", ");
    const rot = t.rotation.map((n) => round(n, 4)).join(", ");
    return (
      `  {\n` +
      `    id: "${item.id}",\n` +
      `    label: "${item.label}",\n` +
      `    path: "${item.path}",\n` +
      `    defaultPosition: [${pos}],\n` +
      `    defaultRotation: [${rot}],\n` +
      `    defaultScale: ${round(t.scale, 3)},\n` +
      `  },`
    );
  });

  return [
    "// src/data/furniture.ts の FURNITURE_REGISTRY に丸ごと置き換え",
    "export const FURNITURE_REGISTRY: FurnitureConfig[] = [",
    ...lines,
    "];",
  ].join("\n");
}
