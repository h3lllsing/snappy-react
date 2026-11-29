import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report + approved canary register — 2026-11-29. No secrets/hashes/row content. */
const ITEMS = [
  {
    id: 1, title: 'Session + rules + state', status: 'PASS',
    evidence: 'HANDOFF padha, rules 1–13 dohraye. Khud verify: health ok (db/cache/queue/imap true, queue 0); df 98G/20G used/74G avail; nginx/mysql/redis/php-fpm + fake-imap/queue/smtp active; sync_enabled=1 sirf 803/804, koi cap override nahi. Concurrent jobs check: mysqldump/backfill/phpunit = 0. CONTEXT >=98% — naya session kholein.',
    next: 'Naye session me pehle docs/HANDOFF.md.',
  },
  {
    id: 2, title: 'REPORT (1) — previous keys ka use', status: 'PASS',
    evidence: 'PORTAL_AUDIT_PREVIOUS_KEYS sirf `app/Console/Commands/VerifyAuditChain.php:28` aur `config/services.php:9,65` me use hota hai. `WebmailActivityController::store()` ab `AuditSignature::verify()` se **sirf current key** verify karta hai (line 121) — purane compromised key se forged activity event **accept nahi hoga**. Control path: hash_equals(current HMAC, provided) → 403 bad par.',
    next: '—',
  },
  {
    id: 3, title: 'REPORT (2) — actor_id 454 + users gaps', status: 'PASS',
    evidence: '454 ek **users.id** hai (users ids 2,11,423,424,425,454; with_trashed 6), mailbox_activity me is actor ki 1 row. `mailbox_activity.actor_id` par koi FK nahi. Binlog `DELETE FROM users`: binlog.000003=14, .000004=1, .000006=2, .000007=3 → total **20** delete statements; auto-increment gaps (3–10, 12–422, 426–453) inhi se. Koi email/IP/hash/content print nahi.',
    next: '—',
  },
  {
    id: 4, title: 'REPORT (3) — ENVELOPE farq ki qism', status: 'PASS',
    evidence: '48 real upstream UIDs me subject **4/48** farq: dono me RFC2047 encoded-word nahi tha column taraf; upstream taraf **4/4 me encoded-word** tha — RFC 2047 ke mutabiq display ke liye decode zaroori hai, isliye **column side sahi** aur user-visible improvement (SnappyMail decoded subject dikhaega). Address-only diffs 0/48, date 0/48. Independent CLI parser ke saath 50 rows par: subject/cc/bcc/in_reply_to/message_id 50/50, date 37/50, from/sender/reply_to 40/50, to 37/50 — farq parser-side name/folding/date handling ke the, koi address-set gap nahi. Koi content nahi likha.',
    next: 'Envelope subject fix sirf report — plan aapke likhne par.',
  },
  {
    id: 5, title: 'REPORT (4) — 789-Timeout window', status: 'PASS',
    evidence: 'Window 2026-11-28 **17:15–17:25**: connlog 20 records — logout 15, client_eof 5, **daemon timeout 0**. 5 client_eof sab `commands=[]`, bytes_out 113, timestamps 17:19:31 (×4) aur 17:20:59 — concurrent `run-tests.sh` ke health-probe TCP close se match. imap_busy=0, established=0, workers=4. MySQL processlist: 16 Sleep / 1 Query / 1 Daemon. Daemon journal me koi entry nahi. Historical CPU/IO **NOT TESTED** (koi sar/telemetry nahi). Matlab client-side Python timeout tha, daemon/DB/host failure nahi — Q1 (804 transient) ke saath yahi class (client timeout), dono me daemon timeout nahi. Retry 1032/1032, 0 failures.',
    next: 'Heavy script tab chalayein jab dump/backfill/tests na chal rahe — ab concurrent=0.',
  },
  {
    id: 6, title: 'REPORT (5) — staged keyword files + .git', status: 'PASS',
    evidence: 'Git index me keyword-wali 9 files (sirf naam): `.agents/skills/laravel-best-practices/rules/config.md`, `.claude/skills/laravel-best-practices/rules/config.md`, `deploy/backup.sh`, `deploy/bench-large-fetch.php`, `deploy/load-smoke.sh`, `deploy/provision-mysql-redis.sh`, `deploy/smoke-webmail-activity.sh`, `deploy/test-fake-imap-fork.sh`, `tests/Feature/RotateSecretsTest.php` — values nahi. Scan ke hisaab se ye placeholder/doc patterns hain; real-secret value files 0.',
    next: '—',
  },
  {
    id: 7, title: 'APPROVED A — audit activity canary', status: 'PASS',
    evidence: 'DB dump pehle; .bak + diff. `AuditSignature::sign/verify` shared by controller aur canary; `AlertsWatch::checkAuditActivityCanary()` har 5 min dry-run (kisi bhi mailbox_activity/login_audits me row nahi), nginx activity log se 403/5xx ratio; fail par ops_event + alert. `alerts.audit_canary.force_bad_signature` config diff ke saath add, runbook step add. Test: good → `audit_canary=ok`, alerts_delta **0**; forced bad → `audit_canary=fail`, alerts_delta **1**; dono me activity/login_audits delta **0**. Tests 235/235.',
    next: '—',
  },
  {
    id: 8, title: 'APPROVED B + D — .git mode + HANDOFF', status: 'PASS',
    evidence: 'B: `.git` mode 775 → **700** verified. D: HANDOFF.md me rules/state, report 1–5, approved canary/.git, open items aur concurrent-jobs note add kiye (.bak + diff). Backend commit **a9b0d56**, secret scan 0, health ok.',
    next: 'Gate 1 window tak open items wait.',
  },
]

export default function QaAudit29() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 29' }]} />
      <PageHeader title="Q&A AUDIT 29" subtitle="Report 1–5 + approved audit canary + .git 700 · koi secret/hash/row content nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <strong>8 PASS · Context >=98% — naya session kholein.</strong> Canary good/bad verified, 235 tests, .git 700. Production GO nahi — Gate 1 abhi NOT TESTED.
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
