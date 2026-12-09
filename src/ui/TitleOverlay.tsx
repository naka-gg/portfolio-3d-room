import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useSceneStore, type PanelId } from "../store/useSceneStore";
import { MQ_COMPACT, useMediaQuery } from "../hooks/useMediaQuery";
import "./titleOverlay.css";

type NavId = "about" | "works" | "skills" | "contact";

const NAV_ITEMS: { id: NavId; label: string }[] = [
  { id: "about", label: "About Me" },
  { id: "works", label: "Works" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/** ハンバーガーメニュー(スマホ・タブレット)に並べる項目。deskはデスクへのズームインを伴う項目 */
const MENU_ITEMS: { id: Exclude<PanelId, null>; label: string; desk: boolean }[] = [
  ...NAV_ITEMS.map((n) => ({ ...n, desk: true })),
  { id: "music", label: "Music", desk: false },
  { id: "guide", label: "Guide", desk: false },
  { id: "credit", label: "Credit", desk: false },
];

/* ============ ロゴのフェード(スマホ・タブレット) ============ */
/** ズーム進行度(0=最大ズームアウト〜1=最大ズームイン)がこの値を超えたら薄くし始める */
const LOGO_FADE_START = 0.15;
/** この値で完全に消える */
const LOGO_FADE_END = 0.5;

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
  const isCompact = useMediaQuery(MQ_COMPACT);

  if (isEditMode) return null;

  if (isCompact) {
    return <CompactOverlay isCloseZoom={isCloseZoom} />;
  }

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

/**
 * スマホ・タブレット用の表示。
 * - 左上: ロゴ(My Room / portfolio site)。ズームインに合わせて薄くなり、一定地点で消える
 * - 右上: ハンバーガーメニュー。About Me〜Creditの各メニューはここにまとめる
 */
function CompactOverlay({ isCloseZoom }: { isCloseZoom: boolean }) {
  const viewMode = useSceneStore((s) => s.viewMode);
  const goToDesk = useSceneStore((s) => s.goToDesk);
  const openPanel = useSceneStore((s) => s.openPanel);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const overviewZoomT = useSceneStore((s) => s.overviewZoomT);
  const [menuOpen, setMenuOpen] = useState(false);

  const fade = Math.min(
    Math.max((overviewZoomT - LOGO_FADE_START) / (LOGO_FADE_END - LOGO_FADE_START), 0),
    1
  );
  const logoOpacity = viewMode === "desk" ? 0 : 1 - fade;

  const handleSelect = (item: (typeof MENU_ITEMS)[number]) => {
    if (item.desk) goToDesk();
    openPanel(item.id);
    setMenuOpen(false);
  };

  return (
    <div
      className="title-overlay title-overlay--compact"
      data-time={timeOfDay}
      data-zoom={isCloseZoom ? "close" : "far"}
    >
      <div
        className="title-overlay__logo"
        style={{ opacity: logoOpacity, visibility: logoOpacity <= 0 ? "hidden" : "visible" }}
        aria-hidden={logoOpacity <= 0}
      >
        <h1 className="title-overlay__heading title-overlay__text">
          My
          <br />
          Room
        </h1>
        <p className="title-overlay__sub title-overlay__text">portfolio site</p>
      </div>

      <button
        type="button"
        className={`title-overlay__burger ${menuOpen ? "is-open" : ""}`}
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
        aria-expanded={menuOpen}
        aria-controls="compact-menu"
      >
        <FontAwesomeIcon icon={menuOpen ? faXmark : faBars} fixedWidth />
      </button>

      {menuOpen && (
        <div className="title-overlay__menu-backdrop" onClick={() => setMenuOpen(false)}>
          <nav
            id="compact-menu"
            className="title-overlay__menu"
            onClick={(e) => e.stopPropagation()}
          >
            {MENU_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="title-overlay__menu-item"
                onClick={() => handleSelect(item)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}