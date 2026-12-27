import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { Note, NoteStatus } from '../../api/notes'
import { Icon } from './Icon'

const TOPICS = ['ECHOTIDE', 'THUNDERSEED', 'THE LAST PRINT', 'Higgsfield', 'New Idea', 'General']
const MAX_TEXT = 1500
const TOAST_MS = 6000

const statusClass: Record<NoteStatus, string> = {
  New: 'new',
  'Picked up': 'picked-up',
  Shipped: 'shipped',
}

const pacificDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  month: 'short',
  day: 'numeric',
})
const pacificTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hour: 'numeric',
  minute: '2-digit',
})

function formatPacific(iso: string) {
  const date = new Date(iso)
  return `${pacificDate.format(date)} · ${pacificTime.format(date)} PT`
}

async function request<T>(init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch('/api/notes', { cache: 'no-store', ...init })
  } catch {
    throw new Error('Could not reach the notes board. Check your connection and try again.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'The notes board is not responding. Please try again.')
  }
  return data as T
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function NotesBoard() {
  /** Null until the first successful load. */
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [topic, setTopic] = useState('General')
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)
  const latestLoad = useRef(0)

  const load = useCallback(async () => {
    const id = ++latestLoad.current
    setLoading(true)
    try {
      const data = await request<{ notes: Note[] }>()
      if (id !== latestLoad.current) return
      setNotes(data.notes)
      setLoadError('')
    } catch (error) {
      if (id !== latestLoad.current) return
      setLoadError(messageOf(error))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!result?.ok) return
    const timer = setTimeout(() => setResult(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [result])

  const trimmed = text.trim()

  async function send() {
    if (!trimmed || sending) return
    setSending(true)
    setResult(null)
    try {
      const { note } = await request<{ note: Note }>({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: topic, text: trimmed, author: 'Mo' }),
      })
      setText('')
      setNotes((current) => [note, ...(current ?? [])])
      setResult({ ok: true, message: 'Sent! Guacamole will pick this up on the next hourly check-in.' })
      // Supersedes any load that started before this note existed.
      void load()
    } catch (error) {
      setResult({ ok: false, message: messageOf(error) })
    } finally {
      setSending(false)
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void send()
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      void send()
    }
  }

  return (
    <section id="notes" className="notes card" aria-labelledby="notes-title">
      <header className="notes-head">
        <h2 id="notes-title">
          Notes for Guacamole
          {notes && (
            <span className="count">
              {notes.length}
              <span className="sr-only"> {notes.length === 1 ? 'note' : 'notes'}</span>
            </span>
          )}
        </h2>
        <button
          type="button"
          className="btn refresh"
          onClick={() => void load()}
          disabled={loading}
          aria-label="Refresh notes"
        >
          <Icon name="refresh" size={16} />
          <span>Refresh</span>
        </button>
        <p className="summary">
          Drop an idea, tweak, or request from your phone — Guacamole checks this board every hour.
        </p>
      </header>

      <div className="notes-grid">
        <form className="composer" onSubmit={onSubmit}>
          <div className="pills" role="group" aria-label="What is this note about?">
            {TOPICS.map((t) => (
              <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>
                {t}
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            readOnly={sending}
            maxLength={MAX_TEXT}
            rows={5}
            placeholder="What should Guacamole build, tweak, or test next?"
            aria-label="Your note"
          />
          <button type="submit" className="btn primary" disabled={!trimmed || sending}>
            {sending ? <span className="spinner" aria-hidden="true" /> : <Icon name="send" size={16} />}
            {sending ? 'Sending…' : 'Send to Guacamole'}
          </button>
          <div role="status">
            {result && <p className={`toast ${result.ok ? 'ok' : 'error'}`}>{result.message}</p>}
          </div>
        </form>

        <div className="notes-recent" aria-busy={loading}>
          <h3>Recent notes</h3>
          {loadError && (
            <p className="toast error" role="alert">
              {loadError}
            </p>
          )}
          {!notes && loading && (
            <div className="skeletons">
              <span className="sr-only">Loading notes</span>
              <div />
              <div />
              <div />
            </div>
          )}
          {notes?.length === 0 && (
            <p className="notes-empty muted">No notes yet. Your first one will show up here.</p>
          )}
          {notes && notes.length > 0 && (
            <ul className="note-list" tabIndex={0} aria-label="Recent notes">
              {notes.map((note) => (
                <li key={note.id}>
                  <div className="note-meta">
                    <span className="tag">{note.game}</span>
                    <span className={`author ${note.author === 'Mo' ? 'mo' : 'guacamole'}`}>{note.author}</span>
                    <span className={`chip ${statusClass[note.status]}`}>{note.status}</span>
                    <time className="muted" dateTime={note.createdAt}>
                      {formatPacific(note.createdAt)}
                    </time>
                  </div>
                  <p className="note-text">{note.text}</p>
                  {note.reply && (
                    <div className="note-reply">
                      <h4>Guacamole reply</h4>
                      <p className="note-text">{note.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
