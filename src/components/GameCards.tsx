import type { ChangelogEntry, CompactGame, FlagshipGame, Game, Tone } from '../data/projects'
import { Carousel } from './Carousel'
import { Icon } from './Icon'

export function Status({ tone, children }: { tone: Tone; children: string }) {
  return (
    <span className="status">
      <span className={`dot ${tone}`} aria-hidden="true" />
      {children}
    </span>
  )
}

function Actions({ game }: { game: Game }) {
  return (
    <div className="actions">
      <a className="btn primary" href={game.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Play ${game.name} live`}>
        <Icon name="play" size={16} />
        Play Live
      </a>
      <a className="btn" href={game.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${game.name} on GitHub`}>
        <Icon name="code" size={16} />
        GitHub
      </a>
    </div>
  )
}

function Changelog({ entries }: { entries: ChangelogEntry[] }) {
  const latest = entries[0]
  return (
    <details className="changelog">
      <summary>
        <span>Changelog</span>
        <span className="mono muted">
          {latest.version} {latest.state.toLowerCase()}
        </span>
        <Icon name="down" size={16} />
      </summary>
      <ol>
        {entries.map((entry) => (
          <li key={entry.version}>
            <h4>
              <span className="mono">{entry.version}</span>
              <span className="muted">
                {entry.state} · {entry.date}
              </span>
            </h4>
            <ul>
              {entry.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </details>
  )
}

export function FlagshipCard({ game }: { game: FlagshipGame }) {
  const specs = [
    ['Model', game.model],
    ['Playwright', game.playwright],
    ['Bundle', game.bundle],
    ['Build time', game.buildTime],
  ]
  return (
    <article className="flagship card">
      <div className="flagship-inner">
        <Carousel name={game.name} shots={game.screenshots} />
        <div className="flagship-body">
          <div className="card-head">
            <h3>{game.name}</h3>
            <Status tone={game.tone}>{game.status}</Status>
          </div>
          <p className="summary">{game.summary}</p>
          <dl className="specs">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Actions game={game} />
          <Changelog entries={game.changelog} />
        </div>
      </div>
    </article>
  )
}

export function CompactCard({ game }: { game: CompactGame }) {
  const [from, to] = game.gradient
  return (
    <article className="compact card">
      <div className="banner" style={{ background: `linear-gradient(115deg, ${from}, ${to})` }}>
        <Icon name={game.icon} size={36} />
        <Status tone={game.tone}>{game.status}</Status>
      </div>
      <div className="compact-body">
        <h3>{game.name}</h3>
        <p className="summary">{game.summary}</p>
        <span className="tag">{game.model}</span>
        <Actions game={game} />
        <Changelog entries={game.changelog} />
      </div>
    </article>
  )
}
