import { useEffect, useMemo, useState } from 'react'
import { FileText, RefreshCw } from 'lucide-react'
import { Badge, Card, CardBody, EmptyState, PageHeader } from '../components/ui'
import api from '../lib/api'

const PINNED = 'EVIDENCE/agent-latest.md'

const formatBytes = (bytes) => {
  const n = Number(bytes || 0)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export default function QaDocs() {
  const [docs, setDocs] = useState([])
  const [selected, setSelected] = useState(null)
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [error, setError] = useState('')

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
      setError(err?.message || 'Could not load the QA docs index.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selected) return undefined
    let alive = true
    setLoadingDoc(true)
    setDoc(null)
    api.qaDoc(selected)
      .then(row => { if (alive) setDoc(row) })
      .catch(err => { if (alive) setError(err?.message || 'Could not load this document.') })
      .finally(() => { if (alive) setLoadingDoc(false) })
    return () => { alive = false }
  }, [selected])

  // Pinned latest agent report first, then newest evidence.
  const ordered = useMemo(() => {
    const pinned = docs.filter(row => row.path === PINNED)
    const rest = docs.filter(row => row.path !== PINNED)
    return [...pinned, ...rest]
  }, [docs])

  return (
    <div className="space-y-5">
      <PageHeader
        title="QA output"
        subtitle="Owner-only view of docs/EVIDENCE. The newest agent report is pinned; older evidence follows."
        actions={(
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )}
      />

      {error && (
        <div className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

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
                  <span className="text-xs text-slate-500">{formatDate(doc.modified_at)}</span>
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
    </div>
  )
}
