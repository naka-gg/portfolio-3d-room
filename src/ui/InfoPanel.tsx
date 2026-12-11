import { useSceneStore } from "../store/useSceneStore";
import { aboutMe, skillList, works, contactLinks, guideContent, creditContent } from "../data/content";
import { MusicPlayerPanel } from "./MusicPlayerPanel";
import "./infoPanel.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";

export function InfoPanel() {
  const activePanel = useSceneStore((s) => s.activePanel);
  const closePanel = useSceneStore((s) => s.closePanel);

  if (!activePanel) return null;

  return (
    <div className="info-panel__backdrop" onClick={closePanel}>
      <aside className="info-panel" data-panel={activePanel} onClick={(e) => e.stopPropagation()}>
        <button className="info-panel__close" onClick={closePanel} aria-label="閉じる">
          ×
        </button>

        {activePanel === "about" && <AboutContent />}
        {activePanel === "skills" && <SkillsContent />}
        {activePanel === "works" && <WorksContent />}
        {activePanel === "contact" && <ContactContent />}
        {activePanel === "guide" && <GuideContent />}
        {activePanel === "credit" && <CreditContent />}
        {activePanel === "music" && <MusicContent />}
      </aside>
    </div>
  );
}

function PanelHeader({title}: {title: string}) {
  return (
    <header className="info-panel__header">
      <h2 className="info-panel__title">{title}</h2>
    </header>
  );
}

function AboutContent() {
  return (
    <>
      <PanelHeader title="About Me" />
      <MarkdownText>{aboutMe.intro}</MarkdownText>

      {/* <h3 className="info-panel__section-title">経歴</h3>
      <ul className="info-panel__timeline">
        {aboutMe.history.map((h) => (
          <li key={h.period}>
            <span className="info-panel__period">{h.period}</span>
            <span>{h.text}</span>
          </li>
        ))}
      </ul>

      <h3 className="info-panel__section-title">強み</h3>
      <ul className="info-panel__list">
        {aboutMe.strengths.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul> */}
    </>
  );
}

function SkillsContent() {
  return (
    <>
      <PanelHeader title="Skills" />
      <div className="info-panel__skills">
        {skillList.map((s) => (
          <div key={s.name} className="skill-item">
            <FontAwesomeIcon icon={s.icon} className="skill-item__icon" fixedWidth />
            <span className="skill-item__name">{s.name}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function WorksContent() {
  return (
    <>
      <PanelHeader title="Works" />
      <div className="info-panel__works">
        {works.map((w) => (
          <a
            key={w.title}
            className="work-card"
            href={w.url}
            target="_blank"
            rel="noreferrer"
          >
            <h4>{w.title}</h4>
            <p>{w.description}</p>
            <div className="work-card__tags">
              {w.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </a>
        ))}
      </div>
    </>
  );
}

function ContactContent() {
  return (
    <>
      <PanelHeader title="GitHub / SNS / Contact" />
      <div className="info-panel__contacts">
        {contactLinks.map((c) => (
          <a key={c.label} className="contact-row" href={c.url} target="_blank" rel="noreferrer">
            <span className="contact-row__label">{c.label}</span>
            <span className="contact-row__value">{c.value}</span>
          </a>
        ))}
      </div>
    </>
  );
}

function GuideContent() {
  return (
    <>
      <PanelHeader title={guideContent.title} />
      <p className="info-panel__intro">{guideContent.intro}</p>

      <h3 className="info-panel__section-title">▼使い方</h3>
      <ul className="info-panel__list">
        {guideContent.usage.map((u) => {
          // 文頭が空白（全角・半角）の項目は小項目として扱う
          const isSub = /^[\s　]/.test(u);
          return (
            <li
              key={u}
              className={isSub ? "info-panel__list-item--sub" : "info-panel__list-item--main"}
            >
              {u.replace(/^[\s　]+/, "")}
            </li>
          );
        })}
      </ul>

      <h3 className="info-panel__section-title">▼画面右下のボタン</h3>
      <ul className="info-panel__list info-panel__icon-list">
        {guideContent.buttons.map((b) => (
          <li key={b.text}>
            <FontAwesomeIcon icon={b.icon} fixedWidth />
            <span>{b.text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}


function CreditContent() {
  return (
    <>
      <PanelHeader title={creditContent.title} />

      <MarkdownText>{creditContent.intro}</MarkdownText>
    </>
  );
}

/** Markdown の文章を表示する（リンクは別タブで開く）。About Me と Credit で共用 */
function MarkdownText({ children }: { children: string }) {
  return (
    <div className="info-panel__intro credit-content">
      <ReactMarkdown
        remarkPlugins={[remarkBreaks]}
        components={{
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}


function MusicContent() {
  return (
    <>
      <PanelHeader title="Music" />
      <p>My Room内のBGMを選曲・操作できます。</p>
      <MusicPlayerPanel />
      <p>
  　　　使用楽曲：<a href="https://moerumusic.com/freebgm" target="_blank" rel="noopener noreferrer">MOERU MUSIC</a> 様
　　　</p>
    </>
  );
}