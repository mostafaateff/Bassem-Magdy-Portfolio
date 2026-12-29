import { profile } from '../data/profile';

/** The programs, filed in folders. The lights under each show how much of the work happens in it. */
export function Software() {
  return (
    <div className="proof-card proof-tools">
      <div>
        <p className="proof-label">Software</p>
        <p className="tools-note">From the first model to the files the workshop builds from.</p>
      </div>
      <ul>
        {profile.tools.map((t) => (
          <li key={t.name}>
            <span className="folder" aria-hidden="true">
              <svg viewBox="0 0 88 72">
                <path className="folder-back" d="M2 12a8 8 0 0 1 8-8h20a8 8 0 0 1 5.7 2.4L41 12h37a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8z" />
                <path className="folder-paper" d="M9 20h70v14H9z" />
                <path className="folder-front" d="M2 30a6 6 0 0 1 6-6h44l7-6h21a6 6 0 0 1 6 6v38a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8z" />
              </svg>
              <b>{t.short}</b>
            </span>
            <span className="tool-text">
              <strong>{t.name}</strong>
              {t.with && <span>with {t.with}</span>}
              <span className="tool-level" role="img" aria-label={`${t.level} out of 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <i key={i} data-on={i < t.level} />
                ))}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
