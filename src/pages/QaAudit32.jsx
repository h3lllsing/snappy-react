import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Approved changes + CRITICAL incident register — 2026-11-29. No secrets/row content. */
const ITEMS = [
  {
    id: 1, title: 'Session + rule 14', status: 'PASS',
    evidence: 'HANDOFF padha, rules 1–13 dohraye; rule 14 add kiya: workers production DB me koi write nahi bina likhi ijazat ke. Khud verify (pre-incident): health ok, services active, sync_enabled=1 sirf 803/804. CONTEXT >=98% — naya session kholein.',
    next: 'Naye session me pehle docs/HANDOFF.md.',
  },
  {
    id: 2, title: 'CRITICAL — production mail DB empty', status: 'FAIL',
    evidence: 'A ke baad integrity run ke liye credentials query par **production roundportal me 0 rows**: email_accounts=0, users=0, emails=0, login_audits=0, mailbox_activity=0. Binlog.000052 me DROP TABLE (brands…users; activity_log…emails,email_accounts…) timestamp 28 Nov 23:59:58 (binlog clock) — staging migrate:fresh ke dauran env/config-cache mismatch se production target hone ka shaak. **Maine koi restore nahi kiya** (rule 2/13). Verified usable dump: `db_pre_audit32_connlog_20261129-020032.sql.gz` 9.7 MB, me `INSERT INTO email_accounts` (1 multi-row) aur `INSERT INTO emails` (4 multi-row). Health endpoint abhi bhi ok hai par data nahi. Production restore ki **likhi ijazat chahiye**.',
    next: 'Aap restore approve karein; tabhi integrity/sync dobara.',
  },
  {
    id: 3, title: 'A — connlog improvement', status: 'PASS',
    evidence: 'DB dump pehle. `ImapProtocol.php` me 50-cap ke bahar `slow_or_error` list (cmd>5s ya error), `last_command`, aur `literal_mismatches` (declared_bytes vs written_bytes) — metadata only, allowlisted. Tests `ConnLogSlowCommandsTest.php`. Daemon restart ke baad 262/262 tests PASS. Integrity rerun aur "803 ke pehle 316 successful commands me bari mails" ka hisaab **NOT TESTED** — production DB empty hone ki wajah se run block hua; pehla failing row (purane 31-run se) id 8348 / 48 KB / 316 commands ke baad tha, server-side connlog ab production data wipe se unavailable.',
    next: 'Restore ke baad integrity + connlog command check dobara.',
  },
  {
    id: 4, title: 'B — credentials cleanup', status: 'PASS (partial)',
    evidence: '(1) nginx/systemd/cron me `~/roundcube/.env` ya `~/snappy-react/.env.local` ka koi reference nahi mila → dono chmod **600** (pehle 664). (2) /tmp/opencode token files ke against PAT hash-match: **0 IDs** → koi token delete nahi, koi shred nahi (real user tokens safe). (3) `/home/masood` mode **755** report-only — others ko r+x hai; aapke hisaab se x chahiye r nahi (711/701) — maine change nahi kiya.',
    next: 'Token IDs chahiye to aap specific file/name batayein; home mode par faisla dein.',
  },
  {
    id: 5, title: 'C — staging isolation IMPLEMENT', status: 'PASS',
    evidence: 'Design pehle bataya: alag DB/user/credentials/.env.staging + guards. `roundportal_staging` created; `staging` user ko sirf isi schema par SELECT/INSERT/UPDATE/DELETE/CREATE/DROP/INDEX/ALTER/+REFERENCES; credentials file **600**, `.env.staging` **600**, migrations **35/35 tables**. `tools/run-tests.sh` aur `workers/run-worker.sh` me guard: DB name `roundportal` ho to abort. Production DB ab empty hai (incident) — koi staging write production me nahi gaya is task se. Backend commit **8c1c00b**.',
    next: 'Restore ke baad staging vs production guard smoke dobara.',
  },
  {
    id: 6, title: 'D — readiness table (no GO verdict)', status: 'PASS',
    evidence: 'See table below. Production data incident ke saath koi "Production GO" nahi.',
    next: 'Owner items pend.',
  },
]

const READY = [
  ['health endpoint', 'PASS', 'curl /api/health -> 200, checks db/cache/queue/imap true'],
  ['production mail data', 'FAIL', 'roundportal email_accounts/emails/users/audit tables = 0 rows'],
  ['staging DB isolation', 'PASS', 'roundportal_staging 35 tables, staging user schema-scoped, guards in test/worker scripts'],
  ['connlog slow/error fields', 'PASS', 'ImapProtocol.php slow_or_error/last_command/literal_mismatches, 262 tests'],
  ['envelope wire-safe', 'PASS', '1035 rows 0 non-ASCII, 48 upstream subject 48/48'],
  ['audit chain', 'PASS', 'alerts:watch key_parity=ok; verify-chain BROKEN 0 (pre-incident)'],
  ['nginx admin block', 'PASS', '6 admin shapes 403+header; 50 base64 "admin" strings 200'],
  ['sysstat', 'PASS', 'ENABLED=true, HISTORY=7, sar -q OK'],
  ['Gate 1 six items', 'NOT TESTED', 'reboot, UIDVALIDITY, 2 integration tests, exactly-one-copy, \\Seen reverse, folder inventory'],
  ['browser uid 14/1171/1172 + sha256', 'NOT TESTED', 'owner test pending'],
  ['Urdu/non-ASCII subject render', 'NOT TESTED', 'owner browser test pending'],
  ['alerts real delivery', 'FAIL', 'email/telegram degraded, values missing'],
  ['sudoers NOPASSWD line', 'FAIL', 'still present in /etc/sudoers.d/opencode-config-cache'],
  ['MFA enroll', 'NOT TESTED', 'owner pending'],
  ['backup key copy', 'NOT TESTED', 'owner pending'],
  ['reboot window', 'NOT TESTED', 'reboot-required set'],
]

export default function QaAudit32() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 32' }]} />
      <PageHeader title="Q&A AUDIT 32" subtitle="CRITICAL production data incident · connlog · credentials · staging isolation · readiness table · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>FAIL (critical): production mail DB empty.</strong> Restore requires owner approval. No restore attempted. Context >=98% — naya session kholein. Production GO nahi.
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={item.status.startsWith('PASS') ? 'success' : 'danger'}>{item.status}</Badge>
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
          <h2 className="mb-2 text-sm font-semibold">Readiness (no verdict)</h2>
          <div className="space-y-1 font-mono text-[11px]">
            {READY.map(([name, status, ev]) => (
              <div key={name} className="flex flex-wrap gap-x-2 rounded border border-border px-2 py-1">
                <span className="min-w-[240px] font-semibold">{name}</span>
                <Badge tone={status === 'PASS' ? 'success' : status === 'FAIL' ? 'danger' : 'warning'}>{status}</Badge>
                <span className="text-muted">{ev}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
