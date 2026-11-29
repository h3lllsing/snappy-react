import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident restore STEP 3 — scratch restores only. No production restore. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'STEP 3 safety', status: 'PASS',
    evidence: 'Writers abhi bhi band (queue/idle/fake-imap/smtp-relay/scheduler/opencode-worker list khali). Scratch user `restore_agent` banaya — GRANTS sirf `roundportal_restore`, `roundportal_restore_b`, `roundportal_restore_c` par (SELECT/INSERT/UPDATE/DELETE/CREATE/DROP/INDEX/ALTER/REFERENCES, baad me LOCK TABLES bhi sirf inhi par). Credentials file `/tmp/opencode/restore-agent.cnf` mode **600 masood:masood**. Import sirf isi user se kiya, root se nahi. Import pehle LOCK TABLES privilege ki wajah se fail hua tha — grant ke baad teeno import OK; koi scratch DB drop nahi kiya, production ko haath nahi lagaya.',
    next: 'STEP 4 aapke "agla step" par hi.',
  },
  {
    id: 2, title: 'STEP 3(b) — dump check', status: 'PASS',
    evidence: 'Latest dump `db_pre_audit32_tokens_20261129-020145.sql.gz`: line-start `USE`=0, `CREATE DATABASE`=0, `DROP DATABASE`=0, line-start `CONNECT`=0 (29 substring thi — `COLLATION_CONNECTION`, `idle_connected_at`, data me word — koi SQL CONNECT nahi). Allowed: `DROP TABLE IF EXISTS`=35, `CREATE TABLE`=35, `INSERT INTO`=56, `LOCK TABLES`=70, `UNLOCK TABLES`=35, trigger/procedure/function=0. Dump safe tha.',
    next: '—',
  },
  {
    id: 3, title: 'STEP 3(c) — scratch counts', status: 'PASS',
    evidence: 'Counts niche table me hain (sirf mysql client, artisan nahi — config cache production par jami hai). Teeno scratch DBs me `migrations`=36 rows, last migration `2026_11_29_012613_add_actor_email_to_audit_tables`, max batch=15. Sab me active `webmail_sessions`=4. Mail/audit data sab me identical; sirf 01:50 wale dump me `webmail_sessions` 26 (baaki 22) — extra 4 expired the (active count same). Isliye **02:01 tokens dump sab se mukammal/latest hai** mail data ke liye; 01:50 me sirf 4 zyada expired sessions hain.',
    next: 'Aap confirm karein ki 02:01 dump use karna hai.',
  },
  {
    id: 4, title: 'STEP 3(d) — disk/RAM', status: 'PASS',
    evidence: 'Start: `/` 98G size, 24G used, 70G avail (26%). End (3 imports ke baad): 98G size, **27G used, 67G avail (29%)**. RAM 15Gi total, 9.0Gi available. Scratch DBs 3 × ~full dataset = ~3G growth. Koi disk pressure nahi.',
    next: '—',
  },
]

const COUNTS = [
  ['users', 6, 6, 6, '2026-11-28 00:59:54'],
  ['email_accounts', 2, 2, 2, '2026-11-26 01:24:52'],
  ['emails', 1035, 1035, 1035, '2026-11-28 19:26:11'],
  ['email_bodies', 1035, 1035, 1035, '2026-11-28 19:26:11'],
  ['login_audits', 35, 35, 35, '2026-11-29 01:24:54'],
  ['mailbox_activity', 31, 31, 31, '2026-11-29 01:24:55'],
  ['personal_access_tokens', 33, 33, 33, '2026-11-29 01:24:54'],
  ['webmail_sessions', 22, 22, 26, '2026-11-29 01:24:55'],
]

export default function QaAudit35() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 35 — Incident STEP 3' }]} />
      <PageHeader title="INCIDENT — STEP 3 (scratch restores)" subtitle="Dump check · 3 scratch DB counts · disk/RAM · PITR skip accepted · production untouched · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>STEP 3 complete. Context ~55%.</strong> Production par koi restore nahi, koi artisan nahi, koi service start nahi, koi purge nahi. Writers band rehte hain. **STEP 4 aapke "agla step" par hi.** Production GO nahi.
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone="success">{item.status}</Badge>
                  <span className="text-sm font-semibold">{item.id}. {item.title}</span>
                </div>
                <div className="whitespace-pre-wrap font-mono text-xs text-muted">Saboot: {item.evidence}</div>
                <div className="mt-1 text-xs">Agla qadam: {item.next}</div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <h2 className="mb-2 text-sm font-semibold">STEP 3(c) — counts (mysql client, no artisan)</h2>
          <div className="overflow-x-auto font-mono text-[11px]">
            <div className="grid grid-cols-[minmax(150px,1fr)_110px_110px_110px_minmax(140px,1fr)] gap-1 border-b border-border pb-1 font-semibold">
              <span>table</span><span>restore (02:01)</span><span>_b (02:00)</span><span>_c (01:50)</span><span>max(created_at)</span>
            </div>
            {COUNTS.map(([t, a, b, c, mx]) => (
              <div key={t} className="grid grid-cols-[minmax(150px,1fr)_110px_110px_110px_minmax(140px,1fr)] gap-1 border-b border-border/40 py-0.5">
                <span>{t}</span><span>{a}</span><span>{b}</span><span>{c}</span><span>{mx}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 font-mono text-[11px] text-muted">migrations: 36 rows · last=2026_11_29_012613_add_actor_email_to_audit_tables · max_batch=15 · active sessions (all): 4</p>
        </CardBody>
      </Card>
    </div>
  )
}
