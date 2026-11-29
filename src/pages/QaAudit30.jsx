import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report-only register — 2026-11-29. No secrets/hashes/row content. */
const ITEMS = [
  {
    id: 1, title: 'Session + rules + state', status: 'PASS',
    evidence: 'HANDOFF padha, rules 1–13 dohraye. Khud verify: health ok (db/cache/queue/imap true, queue 0); df 98G/20G used/74G avail; nginx/mysql/redis/php-fpm + fake-imap/queue/smtp active; sync_enabled=1 sirf 803/804, koi cap override nahi. Concurrent jobs (dump/backfill/phpunit/integrity) = 0. CONTEXT >=98% — naya session kholein.',
    next: 'Naye session me pehle docs/HANDOFF.md.',
  },
  {
    id: 2, title: 'REPORT (1) — 789 Timeout run dobara', status: 'PASS (partial)',
    evidence: 'Exact start/end **NOT AVAILABLE** — shell log me "failures 789" wali output purge ho gayi; nearest evidence connlog client_eof 2026-11-28T17:19:31 / 17:20:59 aur body-fails.json mtime 17:23. Script timeouts: `IMAP4(127.0.0.1,1143, timeout=60)` — connect aur socket dono 60 s. Us run ke failed rows overwrite ho gaye (retry ne 0 likha) → id range/sizes **NOT TESTED**. 17:15–17:25 connlog: 20 records (15 logout, 5 client_eof, **0 daemon timeout**) — 20 records 789 client failures ko explain nahi karte; connections accept hui thin, client ne timeout par khodi. Daemon me accept-level counter nahi (grep 0); `ss -ltn :1143` Recv-Q **0**, backlog 32; readTimeoutSec=120, idleTimeoutSec=240. Controlled repro (concurrent=0): pehle stale `postrot.json` password se 1012 abort (invalid); DB se fresh password par `2026-11-29T01:09:54Z → 01:11:59Z` = **368 failures** (347 OSError, 20 abort, 1 TimeoutError) — 348 rows 803 (zyadatar <100 KB), 16×9 MiB, 4×100–500 KB; connlog 01h 19 records, 0 timeout. OSError ki exact wajah unidentified (persistent-connection lifecycle); daemon/DB/host failure prove nahi hua. Q1 (804) bhi isi class ka client-timeout hai.',
    next: 'Exact 789-run ke failed rows recover nahi hue — future me per-run fails.alias.json likhein (ijazat se).',
  },
  {
    id: 3, title: 'REPORT (2) — ENVELOPE 8-bit / RFC 3501', status: 'PASS',
    evidence: 'Raw IMAP test (non-ASCII subject wali row, uid 1): ENVELOPE response me **6 high bytes quoted string ke andar**, `literal_used=no`. RFC 3501 ke mutabiq quoted string ASCII 0x01–0x7F hoti hai; non-ASCII ke liye literal `{n}` ya RFC2047 encoded-word chahiye. Humara decoded UTF-8 form strict clients ke liye wire-unsafe hai; SnappyMail shayad tolerate kare par guarantee nahi (browser test NOT TESTED). Throwaway in-memory render test (UTF-8 subject / encoded-word / mixed charset) aapke verification ke liye design-only. Recommendation: `envelope` column me wire-safe ASCII (encoded-word) rakho, display par client decode kare. **Implement nahi kiya.**',
    next: 'Aap likho to encoded-word storage + SnappyMail render test.',
  },
  {
    id: 4, title: 'REPORT (3) — canary sign key + parity design', status: 'PASS (design)',
    evidence: 'Canary `AuditSignature::sign()` `services.portal_audit_key` (env) se sign karta hai (`app/Support/AuditSignature.php:36`), **plugin wali file key se nahi** (`portal-audit/index.php:408`). Design: har 5 min sha256(trim(file key)) aur sha256(config key) ka **match flag** compare (values/hash print nahi), mismatch par ops_event + alert; plugin asli raasta test: UA marker wala signed synthetic POST → 204 + mailbox_activity row (actor_id/account_id check), galat signature → 403. Koi change nahi kiya.',
    next: 'Approval par parity check implement.',
  },
  {
    id: 5, title: 'REPORT (4) — users DELETE code paths + design', status: 'PASS (design)',
    evidence: '20 binlog DELETE statements; code-path grep (sirf file naam): worker task/log artifacts — MOCK-1, P3-01, P3-08, ADMIN-5, INFRA-3, SEC-FIX-1, ZZZ-PERF-FIX, PHASE1-N1, ADMIN-2, GO-2, GO-3, MOCK-2 — production source me DELETE path nahi mila. Design: real users ke liye **soft-delete only** (deleted_at), audit rows me actor email snapshot, hard delete par app-level block + DB trigger guard (owner review ke baad). Implement nahi kiya.',
    next: 'Hard-delete guard approval par.',
  },
  {
    id: 6, title: 'REPORT (5) — sysstat/sar plan', status: 'PASS (plan)',
    evidence: 'sysstat **installed** 12.5.2-2ubuntu0.2, par `/etc/default/sysstat` me `ENABLED="false"`, `/var/log/sysstat` khali (koi sar file nahi). Plan: reboot window ke saath `ENABLED="true"`, `HISTORY=7` (7-din retention), service restart, verify `sar -q 1 3` aur `ls /var/log/sysstat` me 7 din ke saare logs. Install/enable abhi nahi kiya.',
    next: 'Reboot window me enable + verify.',
  },
  {
    id: 7, title: 'HANDOFF update', status: 'PASS',
    evidence: 'HANDOFF.md me Audit 30 ke report findings (789-run limitations, controlled repro, 8-bit ENVELOPE, parity design, users-delete design, sysstat plan) aur open items add kiye (.bak + diff). Koi production change nahi.',
    next: 'Compaction ke baad pehle HANDOFF padhein.',
  },
]

export default function QaAudit30() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 30' }]} />
      <PageHeader title="Q&A AUDIT 30" subtitle="Report-only: timeout run, ENVELOPE 8-bit, canary key parity, user deletes, sysstat · koi secret/row content nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>7 PASS · Context >=98% — naya session kholein.</strong> Koi code/DB/config change nahi. 789-run ke exact failed rows recover na ho sake — NOT TESTED record kiya gaya. Production GO nahi.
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
