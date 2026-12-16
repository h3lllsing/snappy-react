import { useEffect, useMemo, useState } from 'react'
import { FileText, RefreshCw } from 'lucide-react'
import { Badge, Card, CardBody, EmptyState, PageHeader, Select, Tabs } from '../components/ui'
import api, { describeApiError } from '../lib/api'

const PINNED = 'EVIDENCE/agent-latest.md'

const formatBytes = (bytes) => {
  const n = Number(bytes || 0)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

const formatWhen = (value) => {
  if (!value) return '—'
  const ms = typeof value === 'number' && value < 1_000_000_000_000 ? value * 1000 : new Date(value).getTime()
  if (!Number.isFinite(ms)) return '—'
  const date = new Date(ms)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export default function QaDocs() {
  const [tab, setTab] = useState('chat')
  const [docs, setDocs] = useState([])
  const [selected, setSelected] = useState(null)
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [error, setError] = useState('')

  const [entries, setEntries] = useState([])
  const [feedLoading, setFeedLoading] = useState(true)
  const [feedError, setFeedError] = useState('')
  const [lastSync, setLastSync] = useState(null)
  const [sessionFilter, setSessionFilter] = useState('auto')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const rows = await api.qaDocs()
      setDocs(rows)
      if (!selected && rows.length) {
        setSelected(rows.find(row => row.path === PINNED)?.path || rows[0].path)
      }
    } catch (err) {
      setError(describeApiError(err, 'Could not load the QA docs index.'))
    } finally {
      setLoading(false)
    }
  }

  const loadFeed = async () => {
    setFeedLoading(true)
    try {
      const data = await api.qaChatFeed()
      setEntries(Array.isArray(data?.entries) ? data.entries : [])
      setFeedError('')
      setLastSync(data?.generated_at || new Date().toISOString())
    } catch (err) {
      setFeedError(describeApiError(err, 'Could not load the live chat feed.'))
    } finally {
      setFeedLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadFeed()
    const timer = setInterval(loadFeed, 5000)
    return () => clearInterval(timer)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selected) return undefined
    let alive = true
    setLoadingDoc(true)
    setDoc(null)
    api.qaDoc(selected)
      .then(row => { if (alive) setDoc(row) })
      .catch(err => { if (alive) setError(describeApiError(err, 'Could not load this document.')) })
      .finally(() => { if (alive) setLoadingDoc(false) })
    return () => { alive = false }
  }, [selected])

  // Pinned latest agent report first, then newest evidence.
  const ordered = useMemo(() => {
    const pinned = docs.filter(row => row.path === PINNED)
    const rest = docs.filter(row => row.path !== PINNED)
    return [...pinned, ...rest]
  }, [docs])

  const sessions = useMemo(() => {
    const map = new Map()
    for (const entry of entries) {
      if (!entry.session) continue
      const current = map.get(entry.session)
      const ts = Number(entry.ts || 0)
      if (!current) {
        map.set(entry.session, {
          id: entry.session,
          title: entry.title || entry.session,
          ts,
          count: 1,
        })
        continue
      }
      current.count += 1
      if (ts > current.ts) {
        current.ts = ts
        current.title = entry.title || current.title
      }
    }
    return [...map.values()].sort((a, b) => b.ts - a.ts)
  }, [entries])

  const latestSession = sessions[0]?.id || 'all'
  const mainSession = [...sessions].sort((a, b) => (b.count - a.count) || (b.ts - a.ts))[0]?.id || 'all'
  const activeSession = sessionFilter === 'auto'
    ? mainSession
    : sessionFilter === 'latest'
      ? latestSession
      : sessionFilter
  const visibleEntries = useMemo(
    () => (activeSession === 'all' ? entries : entries.filter(entry => entry.session === activeSession)),
    [entries, activeSession]
  )

  const refreshAll = () => {
    load()
    loadFeed()
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="QA live chat + docs"
        subtitle="Owner-only view of your prompts, agent replies, and docs/EVIDENCE. Secrets are redacted before they reach this page."
        actions={(
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading || feedLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )}
      />

      <Tabs
        tabs={[
          { key: 'chat', label: 'Live chat', count: entries.length },
          { key: 'docs', label: 'Docs', count: docs.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {error && (
        <div className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {tab === 'chat' && (
        <Card>
          <CardBody>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-100">Live conversation</div>
                <div className="text-xs text-slate-400">You + agent · sanitized · newest first · polls every 5s</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={sessionFilter}
                  onChange={(event) => setSessionFilter(event.target.value)}
                  className="max-w-xs"
                  aria-label="Filter by session"
                >
                  <option value="auto">Main session (most messages)</option>
                  <option value="latest">Latest session</option>
                  <option value="all">All sessions</option>
                  {sessions.map(session => (
                    <option key={session.id} value={session.id}>
                      {session.title} · {formatWhen(session.ts)}
                    </option>
                  ))}
                </Select>
                <Badge variant="info">{visibleEntries.length} messages</Badge>
                <span className="text-xs text-slate-500">Synced {lastSync ? formatWhen(lastSync) : '—'}</span>
              </div>
            </div>

            {feedError && (
              <div className="mb-4 rounded-lg border border-amber-900/60 bg-amber-950/40 px-4 py-3 text-sm text-amber-200">
                {feedError}
              </div>
            )}

            {!feedError && !visibleEntries.length && (
              <div className="rounded-lg border border-slate-800 px-4 py-6 text-sm text-slate-400">
                No messages captured yet. Your prompts and agent replies appear here automatically after the next turn.
              </div>
            )}

            <div className="space-y-3">
              {visibleEntries.map(entry => {
                const isUser = entry.role === 'user'
                return (
                  <div
                    key={entry.id || `${entry.session}-${entry.ts}-${entry.ordinal}`}
                    className={`rounded-xl border p-4 ${isUser ? 'border-indigo-800/60 bg-indigo-950/20' : 'border-slate-800 bg-slate-900/40'}`}
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge variant={isUser ? 'info' : 'success'}>{isUser ? 'You' : 'Agent'}</Badge>
                      <span className="text-xs font-semibold text-slate-300">{entry.title || 'Untitled session'}</span>
                      <span className="font-mono text-[11px] text-slate-500">{formatWhen(entry.ts)}</span>
                      {!isUser && entry.model && (
                        <span className="font-mono text-[11px] text-slate-500">{entry.model}</span>
                      )}
                    </div>
                    <pre className="max-h-[46vh] overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-slate-950/70 p-3 font-sans text-xs leading-relaxed text-slate-200">
                      {entry.text}
                    </pre>
                  </div>
                )
              })}
            </div>
          </CardBody>
        </Card>
      )}

      {tab === 'docs' && (
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          <Card className="overflow-hidden">
            <div className="border-b border-slate-800 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Documents · {docs.length}
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-2">
              {!loading && ordered.length === 0 && (
                <p className="px-3 py-6 text-sm text-slate-400">No documents are available.</p>
              )}
              {ordered.map(row => {
                const active = row.path === selected
                return (
                  <button
                    key={row.path}
                    type="button"
                    onClick={() => setSelected(row.path)}
                    className={`mb-1 flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left ${active ? 'bg-indigo-600/20 text-indigo-100' : 'text-slate-300 hover:bg-slate-800/70'}`}
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{row.name}</span>
                      <span className="block truncate text-xs text-slate-500">{row.path}</span>
                    </span>
                    {row.path === PINNED && <Badge variant="success">latest</Badge>}
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            <CardBody>
              {loadingDoc && <p className="text-sm text-slate-400">Loading document…</p>}
              {!loadingDoc && !doc && (
                <EmptyState icon={FileText} title="Select a document" message="The report body appears here." />
              )}
              {!loadingDoc && doc && (
                <>
                  <div className="mb-4 flex flex-wrap items-center gap-3 border-b border-slate-800 pb-3">
                    <h2 className="text-lg font-semibold text-slate-100">{doc.name}</h2>
                    <Badge variant="info">{formatBytes(doc.size)}</Badge>
                    <span className="text-xs text-slate-500">{formatWhen(doc.modified_at)}</span>
                    <span className="ml-auto font-mono text-xs text-slate-500">{doc.path}</span>
                  </div>
                  <pre className="max-h-[68vh] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-200">
                    {doc.content}
                  </pre>
                </>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  )
}
