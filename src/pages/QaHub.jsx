import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'
import { api, describeApiError } from '../lib/api'
import { QA_GROUPS, QA_PAGES } from '../lib/qaAuditPages'

/**
 * Q&A Audit hub: one index for every audit page plus the automatic assistant
 * output feed. The feed is written by the OpenCode plugin outside the web root
 * and read through the super-admin-only /api/qa/chat-feed endpoint.
 * No secrets, credentials, mail content, or production data.
 */
export default function QaHub() {
  const [search, setSearch] = useState('')
  const [entries, setEntries] = useState([])
  const [feedError, setFeedError] = useState('')
  const [feedLoading, setFeedLoading] = useState(true)
  const [lastSync, setLastSync] = useState(null)

  const loadFeed = async () => {
    try {
      const data = await api.qaChatFeed()
      setEntries(Array.isArray(data?.entries) ? data.entries : [])
      setFeedError('')
      setLastSync(data?.generated_at || new Date().toISOString())
    } catch (err) {
      setFeedError(describeApiError(err, 'Live feed load nahi hua.'))
    } finally {
      setFeedLoading(false)
    }
  }

  useEffect(() => {
    loadFeed()
    const timer = setInterval(loadFeed, 5000)
    return () => clearInterval(timer)
  }, [])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return QA_PAGES
    return QA_PAGES.filter((page) =>
      `${page.n} ${page.title} ${page.group}`.toLowerCase().includes(term)
    )
  }, [search])

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit Hub' }]} />
      <PageHeader
        title="Q&A AUDIT HUB"
        subtitle="all audit pages in one place + automatic assistant output feed · super-admin · no secrets · no Production GO"
      />

      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-sm">
            <strong>One place for every Q&A page.</strong> Page index neeche hai. Live feed OpenCode ke
            <span className="font-mono"> session.text.ended </span>
            events se automatic update hota hai; plugin sirf assistant prose capture karta hai (tool output/commands nahi), redact + cap karta hai, aur page har 5s me poll karta hai.
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <Stat label="Audit pages" value={QA_PAGES.length} />
            <Stat label="Live entries" value={entries.length} />
            <Stat label="Last sync" value={lastSync ? new Date(lastSync).toLocaleTimeString() : '—'} />
          </div>

          <div className="mb-2 flex flex-wrap items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit number, title, group..."
              className="w-full max-w-sm rounded-xl border border-app bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
            <Badge variant="info">{filtered.length} pages</Badge>
            <span className="text-xs text-muted">Page 62 removed; slots 61, 63–67 current.</span>
          </div>

          <div className="space-y-4">
            {QA_GROUPS.map((group) => {
              const pages = filtered.filter((page) => page.group === group)
              if (!pages.length) return null
              return (
                <div key={group}>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{group}</div>
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {pages.map((page) => (
                      <Link
                        key={page.path}
                        to={page.path}
                        className="rounded-lg border border-border bg-surface/40 p-3 transition hover:border-indigo-400/60 hover:bg-surface"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold">{page.title}</span>
                          <Badge variant="default">#{page.n}</Badge>
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-muted">{page.path}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })}
            {!filtered.length && <div className="rounded-lg border border-border p-3 text-sm text-muted">Koi page match nahi hua.</div>}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold">Live assistant output</div>
              <div className="text-xs text-muted">Automatic · sanitized · newest first · polls every 5s</div>
            </div>
            <Button variant="outline" size="sm" onClick={loadFeed} loading={feedLoading}>Refresh</Button>
          </div>

          {feedError && (
            <div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
              {feedError} — backend deploy hone tak feed 404 de sakta hai.
            </div>
          )}

          {!feedError && !entries.length && (
            <div className="rounded-lg border border-border p-4 text-sm text-muted">
              Abhi koi captured output nahi. Plugin load hone ke baad next assistant message yahan automatic aayega.
            </div>
          )}

          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id || `${entry.session}-${entry.ordinal}-${entry.ts}`} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="success">{entry.model || 'model?'}</Badge>
                  <span className="text-xs font-semibold">{entry.title || 'Untitled session'}</span>
                  <span className="font-mono text-[11px] text-muted">{formatWhen(entry.ts)}</span>
                  <span className="font-mono text-[11px] text-muted">#{entry.ordinal ?? 0}</span>
                </div>
                <pre className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs text-muted">{entry.text}</pre>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Badge variant="info">Q&A AUDIT</Badge>
        <Badge variant="warning">NO PRODUCTION GO</Badge>
        <span className="text-xs text-muted">FE super-admin route; backend endpoint super-admin only</span>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="text-[11px] uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  )
}

function formatWhen(ts) {
  if (!ts) return '—'
  const ms = ts < 1_000_000_000_000 ? ts * 1000 : ts
  const date = new Date(ms)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}
