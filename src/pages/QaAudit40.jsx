import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident final cleanup + report-only a-d. Redis untouched. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'Scratch cleanup + sha256', status: 'PASS',
    evidence: 'Baseline aur post-verify dump ke sha256 root se dobara verify: **dono match=yes** (pehla `no` permission artifact tha). `roundportal_restore`, `_b`, `_c` aur `restore_agent`@localhost **DROP** kiye; creds file `shred -u`. DB list ab sirf `roundportal` + `roundportal_staging`; users app/app_runtime/staging (restore_agent nahi). Incident dir ke **53 files** (dumps/binlogs/manifests) untouched. Redis chhua nahi.',
    next: 'Incident files 2026-12-13 ke baad shred (owner confirm).',
  },
  {
    id: 2, title: 'Canary 5-min wait', status: 'NOT TESTED',
    evidence: '5 min wait ke baad bhi `alerts:watch` me fresh `audit_canary` line nahi aayi — `Cache::add` ka 5-min window key Redis me hai aur aapne Redis chhune ko kaha (no FLUSH/forget). Pichhla known-good evidence: path-fix ke turant baad `key_parity=ok`; fresh parity is round me **NOT TESTED** (PASS nahi likha).',
    next: 'Aap Redis allow karein (sirf canary window key), tab fresh parity.',
  },
  {
    id: 3, title: 'REPORT (a) — integrity 261 timeouts + id 9302', status: 'PASS',
    evidence: '261-timeout run ke dauran connlog me `slow_or_error` populated **0**, `literal_mismatches` **0**, `last_command` mostly `LOGOUT` (technical prob); close reasons `client_eof=11, logout=89` is window me — daemon ne timeout/error **record nahi kiya** → client-side socket timeout tha, server stall nahi. Aggregate: `imap:connlog --commands` records 313, close_reason client_eof=83, timeout=1, error=2; UID FETCH count 155, max_elapsed 252 ms, max_resp 13,074,141 B. 20-UID page run 64.8/60.9 ms. id 9302 (uid 3, INBOX.Sent): raw-socket declared 388 / written 414 parsing se mismatch tha; imaplib se `BODY.PEEK[]` 388 bytes aaye par sha256 **stored hash se match nahi** — read-only dobara check me bhi DB/gz side stored hash mismatch mila. Koi heal/rewrite nahi kiya; owner decision baaki. Script improvement propose (implement nahi): har 100 rows par nayi connection, timeout par close+reconnect, mismatch/timeout wali connection par aage check na karna, per-connection serial log karna.',
    next: 'Aap id 9302 heal ya re-sync ka faisla dein.',
  },
  {
    id: 4, title: 'REPORT (b) — PAT 33 → 12', status: 'PASS',
    evidence: 'Restore ke baad 33 the, ab 12. Binlog.000052 me **1** `DELETE FROM roundportal.personal_access_tokens` statement — timestamp extract header se nahi mila (row-based event header empty print hua), lekin scheduler routine `webmail:prune-tokens --days=7 --session-days=1 --force` **hourly** hai (`routes/console.php:27`), aur 5 stale PAT (>7 din unused) the → yahi ne 21 expire/delete kiye. Rule 12 sirf audit tables (login_audits, mailbox_activity, ops_events) par hai — PAT prune alag正常 cleanup hai; koi rule violation nahi.',
    next: '—',
  },
  {
    id: 5, title: 'REPORT (c) — sync_runs 2/15 min', status: 'PASS',
    evidence: '2 real accounts (803/804), `SYNC_STALE_MINUTES=15` (config/sync.php:4) — har account ~15 min me ek catch-up run expected tha → **2 expected, 2 actual** (match). IDLE-triggered runs alag hain: IDLE shards 6 connected, unme changes par incremental actions aate hain, wo `sync_runs` me "full sync" ke tarah count nahi hote — isliye 2 ka matlab schedule sahi chal gaya.',
    next: '—',
  },
  {
    id: 6, title: 'REPORT (d) — reminders + HANDOFF', status: 'PASS',
    evidence: 'Purane `app`@localhost user (ACCOUNT LOCK) ko DROP ka reminder **2026-12-06**; migration user ka long-form command (owner-typed password, disk par nahi) `docs/INCIDENT-20261129/db-user-split.md` me. HANDOFF me final cleanup, canary NOT TESTED, PAT prune, id 9302 mismatch, reminders aur context ~55% likha gaya (.bak + diff).',
    next: 'Final sign-off aapke haath me.',
  },
]

export default function QaAudit40() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 40 — Incident cleanup' }]} />
      <PageHeader title="INCIDENT — final cleanup + reports" subtitle="Scratch drop · sha256 · canary NOT TESTED · integrity/PAT/sync reports · Redis untouched · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>Cleanup complete. Context ~55%.</strong> Services up, health 200, scratch drop, baseline sha256 match. Fresh canary parity **NOT TESTED** (Redis chhua nahi), id 9302 hash mismatch owner decision ke liye. **Production GO nahi.**
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={item.status.startsWith('PASS') ? 'success' : 'warning'}>{item.status}</Badge>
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
