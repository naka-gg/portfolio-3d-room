import { useSceneStore } from "../store/useSceneStore";
import { aboutMe, skillList, works, contactLinks } from "../data/content";
import "./infoPanel.css";

export function InfoPanel() {
  const activePanel = useSceneStore((s) => s.activePanel);
  const closePanel = useSceneStore((s) => s.closePanel);

  if (!activePanel) return null;

  return (
    <div className="info-panel__backdrop" onClick={closePanel}>
      <aside className="info-panel" onClick={(e) => e.stopPropagation()}>
        <button className="info-panel__close" onClick={closePanel} aria-label="閉じる">
          ×
        </button>

        {activePanel === "about" && <AboutContent />}
        {activePanel === "skills" && <SkillsContent />}
        {activePanel === "works" && <WorksContent />}
        {activePanel === "contact" && <ContactContent />}
      </aside>
    </div>
  );
}

function PanelHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="info-panel__header">
      <span className="info-panel__eyebrow">{eyebrow}</span>
      <h2 className="info-panel__title">{title}</h2>
    </header>
  );
}

function AboutContent() {
  return (
    <>
      <PanelHeader eyebrow="📄 書類" title="About Me" />
      <p className="info-panel__intro">{aboutMe.intro}</p>

      <h3 className="info-panel__section-title">経歴</h3>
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
      </ul>
    </>
  );
}

function SkillsContent() {
  return (
    <>
      <PanelHeader eyebrow="💻 PC" title="Skills" />
      <div className="info-panel__skills">
        {skillList.map((s) => (
          <div key={s.name} className="skill-bar">
            <div className="skill-bar__label">
              <span>{s.name}</span>
              <span>{s.level}%</span>
            </div>
            <div className="skill-bar__track">
              <div className="skill-bar__fill" style={{ width: `${s.level}%` }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function WorksContent() {
  return (
    <>
      <PanelHeader eyebrow="📚 本・ファイル" title="Works" />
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
      <PanelHeader eyebrow="📱 スマホ" title="GitHub / SNS / Contact" />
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
