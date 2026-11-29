import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident restore — STEP 1+2 + corrections. STEP 3 pending owner. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'STEP 1 — writers band (verify)', status: 'PASS',
    evidence: 'Stop kiye gaye: alphaspace-queue.service + queue@1..7, idle@0..5, fake-imap, smtp-relay, scheduler.timer, aur 7 opencode-worker@* — AFTER list **khai** (koi running nahi). Processlist Command: 1 Query (meri read-only query), 1 Daemon; koi writer process nahi (`ps` grep khali). MySQL/Redis/nginx/php8.3-fpm sab **active** rahe.',
    next: 'Writers band rehte hain jab tak aap STEP 3 approve na karein.',
  },
  {
    id: 2, title: 'STEP 2 — binlog copies + empty dump', status: 'PASS',
    evidence: '`/var/backups/alphaspace/incident-20261129/` mode **700 root:root**. **52 binlog files** copy kiye (`binlog.000001`…`000052`) — koi PURGE/FLUSH LOGS nahi kiya. Current khali DB ka dump: `db_roundportal_empty_20261129.sql.gz` **7.2 KB**. Koi file USB/doosri machine par copy nahi ki; sirf local incident dir + manifest.',
    next: 'STEP 3 (scratch restore) aapke "agla step" par hi.',
  },
  {
    id: 3, title: 'CORR 1 — PITR stop-position', status: 'PASS',
    evidence: 'Aap sahi hain. Binlog file **`/var/lib/mysql/binlog.000052`**. Pehla destructive statement: `# at 33324234`, header `#261129 2:03:24 server id 1 end_log_pos 33324533`, thread_id 9876, `SET foreign_key_checks=0`, phir `DROP TABLE brands,cache,...,users`. Around 33324533 me koi aur INSERT/UPDATE/DELETE/DDL nahi — sirf GTID/SET/DROP aur agla event header. Doosra mail-tables DROP `# at 33336475` (02:03:37 UTC, end_log_pos 33337143, `use roundportal`). **Correct PITR stop-position = 33324533** (pehle destructive statement); 33336475 galat tha.',
    next: 'STEP 4 me yahi 33324533 use hoga.',
  },
  {
    id: 4, title: 'CORR 2 — timestamp farq', status: 'PASS',
    evidence: 'Ek hi binlog file me dono dikhte hain: `#261128 23:59:58` lines webmail_sessions ke INSERT/UPDATE events hain (line ~408211+), aur actual DROP headers `#261129 2:03:24` / `#261129 2:03:37` hain. Purana "28 Nov 23:59:58" number meri awk-based grep ka **stale timestamp** tha (last-seen event header print ho gaya tha), DROP ka apna timestamp nahi tha. Server timezone: `@@system_time_zone=UTC`, `@@time_zone=SYSTEM`, `NOW()=UTC_TIMESTAMP()=2026-11-29 02:31:26`.',
    next: 'Post-mortem me yahi correction likhunga (STEP 7).',
  },
  {
    id: 5, title: 'CORR 3 — dump→wipe window', status: 'PASS',
    evidence: 'Latest pre-wipe dump `db_pre_audit32_tokens_20261129-020145.sql.gz` (mtime 02:01:45) se 02:03:24 tak: production `roundportal` me sirf **3 INSERT** — `issues` ×1, `ops_events` ×1, `webmail_sessions` ×1; koi UPDATE/DELETE nahi, koi user/mail/audit-data change nahi. Staging `roundportal_staging` ke 4 events alag hain. Dump header me **koi `CHANGE MASTER TO`/`CHANGE REPLICATION SOURCE TO` nahi**, `SQL_LOG_BIN` line bhi nahi → dump me binlog position recorded nahi (plain `--single-transaction` style). Isliye PITR skip karne ka faisla aapka hai — maine kuch nahi kiya.',
    next: 'Aap faisla dein: PITR skip ya replay.',
  },
  {
    id: 6, title: 'CORR 4 — sha256 manifest + CORR 5 context', status: 'PASS',
    evidence: '`docs/INCIDENT-20261129/manifest.sha256` ban gaya — **57 lines**: 3 pre-wipe dumps (01:50/02:00/02:01), 1 empty dump, aur 52 binlog copies ke sha256. Tumhein copy karne ke liye ready; maine kahin copy nahi kiya. HANDOFF context notice ab **~55%** hai (purana >=98% hata diya), STEP 0–2 done / STEP 3 pending likha gaya (.bak + diff).',
    next: 'STEP 3 ka intezaar.',
  },
]

export default function QaAudit34() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 34 — Incident STEP 1+2' }]} />
      <PageHeader title="INCIDENT — STEP 1 + STEP 2 + corrections" subtitle="Writers band · binlog copies + sha256 · PITR position corrected · koi restore nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>STEP 1 aur STEP 2 complete. Context ~55%.</strong> Production par koi restore nahi kiya. **STEP 3 (scratch restore) aapke "agla step" par hi chalayenge.** Production GO nahi.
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
    </div>
  )
}
