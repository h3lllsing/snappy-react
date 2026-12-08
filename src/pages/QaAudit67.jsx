import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/**
 * Audit 67 — A3-3k data-only timing: queue restart, latest sync.timing,
 * imap_cmds.open_log, checkpoint gaps, gap_other.
 * Read-only evidence. No code change. No production data. No secrets.
 * No Production GO.
 */

const RUN = [
  ['b91186e commit', '2026-12-08 01:09:30 UTC'],
  ['alphaspace-queue.service ActiveEnterTimestamp', '2026-12-08 15:49:57 UTC'],
  ['Latest sync.timing id', '10790'],
  ['occurred_at', '2026-12-08 16:26:36 UTC'],
  ['Account / folder', '804 / "" (aggregate)'],
  ['run_ms', '24693.427'],
  ['sync.timing rows since restart', '4'],
  ['sync_runs id 3225', 'started 16:26:12 · finished 16:26:36 · duration_ms 24701 · success · fetched 0'],
]

const OPENS = [
  [1, ':157', 'connect', 'INBOX', '1882.397', 'ok · error=null'],
  [2, ':157', 'connect', 'INBOX.Archive', '1817.571', 'ok · error=null'],
  [3, ':157', 'connect', 'INBOX.Trash', '1816.006', 'ok · error=null'],
  [4, ':157', 'connect', 'INBOX.Sent', '1817.024', 'ok · error=null'],
  [5, ':157', 'connect', 'INBOX.Drafts', '1819.117', 'ok · error=null'],
  [6, ':157', 'connect', 'INBOX', '1709.225', 'ok · error=null'],
  [7, ':157', 'connect', 'INBOX.Archive', '1522.864', 'ok · error=null'],
  [8, ':157', 'connect', 'INBOX.Trash', '1226.886', 'ok · error=null'],
  [9, ':157', 'connect', 'INBOX.Sent', '1275.810', 'ok · error=null'],
  [10, ':157', 'connect', 'INBOX.Drafts', '1267.930', 'ok · error=null'],
]

const GAPS = [
  ['handle start', '0'],
  ['connect done', '1,960'],
  ['select/reconcile done', '2,561'],
  ['search done', '308'],
  ['storeEmails done', '0'],
  ['backfill done', '10,294'],
  ['finalize done', '1'],
  ['Sum of gaps', '15,124'],
  ['gap_other', '9,569.427'],
  ['gap_other %', '38.8%'],
  ['Check: 15,124 + 9,569.427', '24,693.427 = run_ms'],
]

const NOTES = [
  'Latest run me 10/10 imap_open successful (:157/connect), lekin 5 folders ka do baar connect = 16.15s, run_ms ka 65.4%; pehla pass 9.15s, doosra 7.00s.',
  'Sabse bada checkpoint gap backfill done 10,294 ms hai; backfill phase timer khud 0 hai, is liye doosre pass ke ~7.0s connects isi gap ke andar girte hain — baaki ~3.29s search/fetch/disconnect.',
  'gap_other 9,569.427 ms (38.8%) hai, par yeh clean "idle" bucket nahi: loop me repeat hone wale same-name checkpoints (select/reconcile done, search done, etc.) overwrite ho jaate hain, is liye unka pehla-pass time gap_other me chala jaata hai; arithmetic check exact hai.',
]

export default function QaAudit67() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 67 — A3-3k timing' }]} />
      <PageHeader
        title="AUDIT 67 — A3-3k sync.timing (data only)"
        subtitle="read-only · no code change · no production data · no secrets · no Production GO"
      />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-sm">
            <strong>Latest run 10790: 10 imap_open, 0 fail.</strong> Open total 16,154.830 ms (65.4% of run_ms). Biggest checkpoint gap: backfill done 10,294 ms. gap_other 9,569.427 ms (38.8%). No code change; no production data; no secrets; <strong>no Production GO.</strong>
          </div>

          <Sec title="1. Restart + latest sync.timing">
            <Table head={['Item', 'Value']} rows={RUN} />
          </Sec>

          <Sec title="2. imap_cmds.open_log — latest run">
            <div className="mb-2 flex flex-wrap gap-2">
              <Badge variant="success">10 opens</Badge>
              <Badge variant="success">0 failed</Badge>
              <Badge variant="info">16,154.830 ms · 65.4%</Badge>
            </div>
            <Table
              head={['#', 'site', 'caller', 'folder', 'ms', 'ok / error']}
              rows={OPENS}
              mono
            />
            <div className="mt-2 font-mono text-xs text-muted">
              First pass: 9,152.115 ms · Second pass: 7,002.715 ms · All ok=true, error=null
            </div>
          </Sec>

          <Sec title="3. Gaps (backfill done separately)">
            <Table head={['Checkpoint gap', 'ms']} rows={GAPS} mono />
          </Sec>

          <Sec title="Nateeja (3 lines)">
            <ul className="space-y-1">
              {NOTES.map((note, i) => (
                <li key={i} className="whitespace-pre-wrap font-mono text-xs text-muted">
                  {i + 1}. {note}
                </li>
              ))}
            </ul>
          </Sec>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="info">DATA ONLY</Badge>
            <Badge variant="warning">NO PRODUCTION GO</Badge>
            <span className="text-xs text-muted">A3-3k Step 1/2 evidence; no code change</span>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

function Sec({ title, children }) {
  return (
    <div className="mb-4 rounded-lg border border-border p-3">
      <div className="mb-2 text-sm font-semibold">{title}</div>
      {children}
    </div>
  )
}

function Table({ head, rows, mono = false }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="text-muted">
            {head.map((h) => (
              <th key={h} className="border-b border-border py-1 pr-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-border/50 last:border-0">
              {row.map((cell, j) => (
                <td key={j} className={`py-1 pr-3 ${mono ? 'font-mono' : ''}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
