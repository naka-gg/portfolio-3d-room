import { useSceneStore } from "../store/useSceneStore";
import "./titleOverlay.css";

type NavId = "about" | "works" | "skills" | "contact";

const NAV_ITEMS: { id: NavId; label: string }[] = [
  { id: "about", label: "About Me" },
  { id: "works", label: "Works" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/**
 * 画面左右に配置する大型テキストナビゲーション。
 * 右側の4項目は、デスク上の対応アイテム(書類/PCモニター/ノートPC/スマホ)を
 * クリックしたときと同じ挙動(overview中はズームイン、desk中はパネルを開く)。
 * 左側(My Room / portfolio site / Credit)は現状クリックしても変化なし。
 */
export function TitleOverlay() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToDesk = useSceneStore((s) => s.goToDesk);
  const openPanel = useSceneStore((s) => s.openPanel);
  const isEditMode = useSceneStore((s) => s.isEditMode);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);

  if (isEditMode) return null;

  const handleNavClick = (id: NavId) => {
    // overview/desk どちらの状態からでも、デスクへズームインしつつ
    // 対応する詳細パネルを即座に開く
    goToDesk();
    openPanel(id);
  };

  return (
    <div className="title-overlay" data-time={timeOfDay}>
      <div className="title-overlay__left">
        <h1 className="title-overlay__heading">
          My
          <br />
          Room
        </h1>
        <p className="title-overlay__sub">portfolio site</p>
        <span className="title-overlay__credit">Credit</span>
      </div>

      <nav className="title-overlay__right">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="title-overlay__nav-item"
            onClick={() => handleNavClick(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}