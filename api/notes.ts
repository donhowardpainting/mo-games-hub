import { del, list, put } from '@vercel/blob'
import type { ListBlobResultBlob } from '@vercel/blob'
import type { VercelRequest, VercelResponse } from '@vercel/node'

export type NoteStatus = 'New' | 'Picked up' | 'Shipped'
export type NoteAuthor = 'Mo' | 'Guacamole'
export interface Note {
  id: string
  game: string
  text: string
  author: NoteAuthor
  status: NoteStatus
  reply?: string
  createdAt: string
  updatedAt?: string
}

const PREFIX = 'notes/'
const MAX_TEXT = 1500
const STATUSES: readonly unknown[] = ['New', 'Picked up', 'Shipped'] satisfies NoteStatus[]

const isStatus = (value: unknown): value is NoteStatus => STATUSES.includes(value)
const pathFor = (id: string) => `${PREFIX}${id}.json`

class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function readBody(req: VercelRequest): Record<string, unknown> {
  let body: unknown
  try {
    // Vercel parses req.body lazily, so malformed JSON throws on access.
    body = req.body
    if (typeof body === 'string') body = JSON.parse(body)
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON.')
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object.')
  }
  return body as Record<string, unknown>
}

function requireId(value: unknown): string {
  if (typeof value !== 'string' || !/^[\w-]+$/.test(value)) {
    throw new HttpError(400, 'A valid note id is required.')
  }
  return value
}

function isNote(value: unknown): value is Note {
  if (typeof value !== 'object' || value === null) return false
  const note = value as Partial<Note>
  return (
    typeof note.id === 'string' &&
    typeof note.game === 'string' &&
    typeof note.text === 'string' &&
    typeof note.createdAt === 'string' &&
    !Number.isNaN(Date.parse(note.createdAt)) &&
    (note.author === 'Mo' || note.author === 'Guacamole') &&
    isStatus(note.status) &&
    (note.reply === undefined || typeof note.reply === 'string')
  )
}

async function readNote(blob: ListBlobResultBlob): Promise<Note> {
  // The version param keeps the blob CDN from serving a copy from before an overwrite.
  const response = await fetch(`${blob.url}?v=${blob.uploadedAt.getTime()}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`${blob.pathname} returned ${response.status}`)
  const note: unknown = await response.json()
  if (!isNote(note)) throw new Error(`${blob.pathname} is not a valid note`)
  return note
}

async function findBlob(id: string): Promise<ListBlobResultBlob> {
  const pathname = pathFor(id)
  const { blobs } = await list({ prefix: pathname })
  const blob = blobs.find((b) => b.pathname === pathname)
  if (!blob) throw new HttpError(404, 'Note not found.')
  return blob
}

async function saveNote(note: Note) {
  await put(pathFor(note.id), JSON.stringify(note), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  })
}

async function listNotes(req: VercelRequest): Promise<Note[]> {
  const blobs: ListBlobResultBlob[] = []
  let cursor: string | undefined
  do {
    const page = await list({ prefix: PREFIX, cursor })
    blobs.push(...page.blobs)
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)

  const loaded = await Promise.all(
    blobs.map((blob) =>
      readNote(blob).catch((error: unknown) => {
        console.warn('Skipping unreadable note:', error)
        return null
      }),
    ),
  )

  const matches = (param: string | string[] | undefined, value: string) => {
    const wanted = (Array.isArray(param) ? param[0] : param)?.trim().toLowerCase()
    return !wanted || value.toLowerCase() === wanted
  }
  return loaded
    .filter((note) => note !== null)
    .filter((note) => matches(req.query.status, note.status) && matches(req.query.game, note.game))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

async function createNote(req: VercelRequest): Promise<Note> {
  const body = readBody(req)
  const text = typeof body.text === 'string' ? body.text.trim() : ''
  if (!text || text.length > MAX_TEXT) {
    throw new HttpError(400, `Note text must be 1–${MAX_TEXT} characters.`)
  }
  const game = typeof body.game === 'string' ? body.game.trim().slice(0, 40) : ''
  const reply = typeof body.reply === 'string' ? body.reply.trim() : ''
  const note: Note = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    game: game || 'General',
    text,
    author: body.author === 'Guacamole' ? 'Guacamole' : 'Mo',
    status: isStatus(body.status) ? body.status : 'New',
    ...(reply && { reply }),
    createdAt: new Date().toISOString(),
  }
  await saveNote(note)
  return note
}

async function updateNote(req: VercelRequest): Promise<Note> {
  const body = readBody(req)
  const id = requireId(body.id)
  const { status, reply } = body
  if (status === undefined && reply === undefined) {
    throw new HttpError(400, 'Provide a status or reply to update.')
  }
  if (status !== undefined && !isStatus(status)) {
    throw new HttpError(400, 'Status must be New, Picked up, or Shipped.')
  }
  if (reply !== undefined && typeof reply !== 'string') {
    throw new HttpError(400, 'Reply must be a string.')
  }

  const note = await readNote(await findBlob(id))
  if (status !== undefined) note.status = status
  if (reply !== undefined) note.reply = reply.trim() || undefined
  note.updatedAt = new Date().toISOString()
  await saveNote(note)
  return note
}

async function deleteNote(req: VercelRequest): Promise<string> {
  const id = requireId(req.query.id ?? readBody(req).id)
  const blob = await findBlob(id)
  await del(blob.url)
  return id
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  try {
    switch (req.method) {
      case 'OPTIONS':
        res.status(204).end()
        return
      case 'GET':
        res.status(200).json({ notes: await listNotes(req) })
        return
      case 'POST':
        res.status(201).json({ note: await createNote(req) })
        return
      case 'PATCH':
        res.status(200).json({ note: await updateNote(req) })
        return
      case 'DELETE':
        res.status(200).json({ deleted: await deleteNote(req) })
        return
      default:
        res.setHeader('Allow', 'GET, POST, PATCH, DELETE, OPTIONS')
        res.status(405).json({ error: 'Method not allowed.' })
    }
  } catch (error) {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message })
      return
    }
    console.error('Notes API failed:', error)
    res.status(500).json({ error: 'Notes storage is unavailable right now. Please try again.' })
  }
}
