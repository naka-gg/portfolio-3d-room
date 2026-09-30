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
  const overviewZoomT = useSceneStore((s) => s.overviewZoomT);

  // 0〜1。この値以上ズームインしたら白文字に切り替え
  const WHITE_TEXT_THRESHOLD = 0.5;
  // deskモードは常に白文字(通常色に戻さない)。overviewモードはズーム進行度で判定。
  // 昼夜どちらでも同じ挙動にするため timeOfDay の分岐は行わない。
  const isCloseZoom = viewMode === "desk" || overviewZoomT >= WHITE_TEXT_THRESHOLD;

  if (isEditMode) return null;

  const handleNavClick = (id: NavId) => {
    // overview/desk どちらの状態からでも、デスクへズームインしつつ
    // 対応する詳細パネルを即座に開く
    goToDesk();
    openPanel(id);
  };

  return (
    <div
     className="title-overlay"
     data-time={timeOfDay}
     data-zoom={isCloseZoom ? "close" : "far"}
   >
      <div className="title-overlay__left">
        {/* ロゴ扱い: title-overlay__text のみ付与(クリック・ホバー演出なし) */}
        <h1 className="title-overlay__heading title-overlay__text">
          My
         <br />
          Room
        </h1>
        <p className="title-overlay__sub title-overlay__text">portfolio site</p>

        {/* Guide/Credit: About Me等と同じ扱いに title-overlay__link を追加 */}
        <button
          type="button"
          className="title-overlay__guide title-overlay__text title-overlay__link"
          onClick={() => openPanel("guide")}
        >
          Guide
        </button>
        <button
           type="button"
           className="title-overlay__credit title-overlay__text title-overlay__link"
           onClick={() => openPanel("credit")}
        >
          Credit
        </button>
      </div>

      <nav className="title-overlay__right">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="title-overlay__nav-item title-overlay__text title-overlay__link"
            onClick={() => handleNavClick(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}