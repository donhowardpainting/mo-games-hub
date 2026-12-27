import { useState } from 'react'
import { CompactCard, FlagshipCard, Status } from './components/GameCards'
import { Icon } from './components/Icon'
import { NotesBoard } from './components/NotesBoard'
import { activeBuild, feed, filters, games, kpis, modelUsage, queue, site } from './data/projects'
import type { Filter, Game, QueueItem } from './data/projects'

/** Every word of the query must appear somewhere in the item's text. */
function matches(query: string, fields: (string | undefined)[]) {
  const text = fields.filter(Boolean).join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word))
}

const gameMatches = (game: Game, query: string) =>
  matches(query, [
    game.name,
    game.summary,
    game.model,
    game.status,
    ...game.changelog.flatMap((entry) => [entry.version, entry.state, ...entry.notes]),
  ])

const queueMatches = (item: QueueItem, query: string) =>
  matches(query, [item.name, item.summary, item.model, item.status])

const inFilter = (game: Game, filter: Filter) =>
  filter === 'All' || (filter === 'Active & Backlog' ? !!game.active : game.category === filter)

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`

export default function App() {
  const [filter, setFilter] = useState<Filter>('All')
  const [query, setQuery] = useState('')

  const trimmed = query.trim()
  const shown = games.filter((g) => inFilter(g, filter) && gameMatches(g, trimmed))
  const flagships = shown.filter((g) => g.kind === 'flagship')
  const compacts = shown.filter((g) => g.kind === 'compact')
  const activeView = filter === 'Active & Backlog'
  const queueShown =
    filter === 'All' || activeView ? queue.filter((item) => queueMatches(item, trimmed)) : []

  const queueSection = queueShown.length > 0 && (
    <section id="queue" aria-labelledby="queue-title">
      <h2 id="queue-title">Active &amp; Backlog</h2>
      <ul className="queue card">
        {queueShown.map((item) => (
          <li key={item.id}>
            <Status tone={item.tone}>{item.status}</Status>
            <div>
              <h3>{item.name}</h3>
              <p className="summary">{item.summary}</p>
              {item.model && <span className="tag">{item.model}</span>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <>
      <nav className="topnav" aria-label="Sections">
        <div className="wrap">
          <a href="#notes">Notes</a>
          <a href="#games">Games</a>
          {/* The queue is hidden under some filters, so reset them before jumping to it. */}
          <a
            href="#queue"
            onClick={(e) => {
              if (queueShown.length > 0) return
              e.preventDefault()
              setFilter('All')
              setQuery('')
              requestAnimationFrame(() => document.getElementById('queue')?.scrollIntoView())
            }}
          >
            Queue
          </a>
          <a href="#feed">Changelog</a>
          <a href="#usage">Usage</a>
        </div>
      </nav>

      <main className="wrap">
        <header className="hero">
          <div>
            <h1>{site.title}</h1>
            <p className="lede">{site.subtitle}</p>
          </div>
          <div className="hero-side">
            <a className="btn" href={site.missionControl.url} target="_blank" rel="noopener noreferrer">
              {site.missionControl.label}
              <Icon name="external" size={16} />
            </a>
            <p className="mono muted">Last updated {site.lastUpdated}</p>
          </div>
        </header>

        {activeBuild && (
          <section className="build card" aria-label="Active build">
            <div className="build-head">
              <span className="dot building big" aria-hidden="true" />
              <div>
                <h2>
                  {activeBuild.name} <span>— {activeBuild.status}</span>
                </h2>
                <p className="mono muted">{activeBuild.model}</p>
              </div>
            </div>
            <ul>
              {activeBuild.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>
        )}

        <dl className="kpis">
          {kpis.map((kpi) => (
            <div className="card" key={kpi.label}>
              <dt>
                {kpi.label}
                {kpi.detail && <span>{kpi.detail}</span>}
              </dt>
              <dd>{kpi.value}</dd>
            </div>
          ))}
        </dl>

        <NotesBoard />

        <div id="games" className="controls">
          <div className="pills" role="group" aria-label="Filter by category">
            {filters.map((f) => (
              <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
          <div className="search">
            <Icon name="search" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search games, models, changelogs"
              aria-label="Search games and active items"
              autoComplete="off"
              enterKeyHint="search"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <Icon name="close" size={16} />
              </button>
            )}
          </div>
        </div>
        <p className="sr-only" role="status">
          {plural(shown.length, 'game')} and {plural(queueShown.length, 'queue item')} shown
        </p>

        {activeView && queueSection}

        {flagships.length > 0 && (
          <section aria-labelledby="worlds-title">
            <h2 id="worlds-title">3D &amp; Scale Worlds</h2>
            <div className="flagships">
              {flagships.map((game) => (
                <FlagshipCard key={game.id} game={game} />
              ))}
            </div>
          </section>
        )}

        {compacts.length > 0 && (
          <section aria-labelledby="grocery-title">
            <h2 id="grocery-title">Grocery Games</h2>
            <div className="compacts">
              {compacts.map((game) => (
                <CompactCard key={game.id} game={game} />
              ))}
            </div>
          </section>
        )}

        {shown.length === 0 && queueShown.length === 0 && (
          <div className="empty card">
            <p>
              Nothing in {filter} matches “{trimmed}”.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setQuery('')
                setFilter('All')
              }}
            >
              Show everything
            </button>
          </div>
        )}

        {!activeView && queueSection}

        <div className="split">
          <section id="feed" aria-labelledby="feed-title">
            <h2 id="feed-title">Iteration &amp; Changelog Feed</h2>
            <ol className="feed card">
              {feed.map((entry) => (
                <li key={entry.id}>
                  <span className={`dot ${entry.tone}`} aria-hidden="true" />
                  <div>
                    <p className="mono muted">
                      {entry.label} · {entry.date}
                    </p>
                    <h3>
                      {entry.url ? (
                        <a href={entry.url} target="_blank" rel="noopener noreferrer">
                          {entry.title}
                          <Icon name="external" size={14} />
                        </a>
                      ) : (
                        entry.title
                      )}
                    </h3>
                    <p className="summary">{entry.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="usage" aria-labelledby="usage-title">
            <h2 id="usage-title">Model Usage &amp; Runway</h2>
            <ul className="usage card">
              {modelUsage.map((model) => (
                <li key={model.id}>
                  <div className="usage-head">
                    <h3>{model.name}</h3>
                    {model.role && <span className="muted">{model.role}</span>}
                  </div>
                  {model.meters.map((meter) => (
                    <div className="meter" key={meter.label}>
                      <p>
                        <span>{meter.label}</span>
                        <strong>{meter.value}</strong>
                      </p>
                      <div
                        className="track"
                        role="meter"
                        aria-label={`${model.name} ${meter.label} quota used`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={meter.usedPercent}
                      >
                        <div style={{ width: `${meter.usedPercent}%` }} />
                      </div>
                      {meter.note && <p className="muted">{meter.note}</p>}
                    </div>
                  ))}
                  {model.statusText && <Status tone="queued">{model.statusText}</Status>}
                  {model.detail && <p className="summary">{model.detail}</p>}
                </li>
              ))}
            </ul>
            <p className="footnote muted">Bars show quota used, as of {site.lastUpdated}.</p>
          </section>
        </div>
      </main>
    </>
  )
}
