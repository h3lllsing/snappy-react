import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident restore — STEP 0 read-only evidence. No restore performed. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'Session + rules 1-14 + context', status: 'PASS',
    evidence: 'HANDOFF padha, rules 1–14 dohraye. Rule 14: workers production DB me likhi ijazat ke bina nahi likhte. CONTEXT >=98% — naya session kholna chahiye. Is round me SIRF STEP 0 (read-only) kiya gaya; STEP 1–7 nahi chalaye.',
    next: 'Aapke "agla step" likhne par hi STEP 1.',
  },
  {
    id: 2, title: 'STEP 0 — command / cwd / env', status: 'PASS',
    evidence: 'Sql se pata chala: `use roundportal` ke saath DROP TABLE chalaya gaya. Session record se wo command thi `php artisan migrate:fresh --force --no-interaction`, cwd `/home/masood/REACT-snappy/backend`, shell me `DB_DATABASE=roundportal_staging DB_USERNAME=staging DB_PASSWORD=<masked>` set the. Config cache active tha: ab bhi `App::configurationIsCached()=yes`, `config("database.connections.mysql.database")=roundportal`, `config("app.env")=production`, `bootstrap/cache/config.php` mode 640 masood:www-data, mtime 2026-11-29 02:17:41. Isliye cached config ne staging env vars ko override kiya aur migrate production `roundportal` par chal gaya. Shell history me migrate:fresh entry nahi mili (commands tool se chalayi gayi thin), lekin binlog me `use roundportal` iska definitive saboot hai.',
    next: 'STEP 5 me yahi root cause fix hoga (alag config cache paths).',
  },
  {
    id: 3, title: 'STEP 0 — binlog exact position/time + timezone', status: 'PASS',
    evidence: 'Server: `@@system_time_zone=UTC`, `@@time_zone=SYSTEM`, `NOW()=2026-11-29 02:31:26`, `UTC_TIMESTAMP()=2026-11-29 02:31:26`. Binlog `/var/lib/mysql/binlog.000052`: pehla DROP (non-mail tables) `# at 33324533`, event 2026-11-29 02:03:24 UTC, thread_id 9876; mail tables wala DROP `# at 33336475`, event 2026-11-29 02:03:37 UTC, end_log_pos 33337143, thread_id 9881, `use roundportal`, `SET foreign_key_checks=0`, list me `email_accounts, email_attachments, email_bodies, emails, login_audits, mailbox_activity, users` shaamil. PITR ke liye stop-position **33336475** (us se pehle) — abhi apply nahi kiya.',
    next: 'STEP 4 me dry-run par yahi stop-position use hogi.',
  },
  {
    id: 4, title: 'STEP 0 — available dumps + offbox', status: 'PASS',
    evidence: 'Dumps (`/var/backups/alphaspace/`): pre-wipe candidates 2026-11-29 01:50 `db_pre_audit31_parityfix` 9.7M, 01:23 `db_pre_audit31_parity/users`, 01:22 `db_pre_audit31_envelope` 9.7M, 02:00 `db_pre_audit32_connlog` 9.7M, 02:01 `db_pre_audit32_tokens` 9.7M; oldest retained `db_pre_bodies_20261128.sql.gz` 12M (03:05, 28 Nov). Sabse recently dump 02:01 hai — DROP 02:03:37 se pehle. Offbox: `/mnt/offbox/alphaspace` directory **maujood nahi**; local `/var/backups/alphaspace/offbox-test/` me 2 encrypted copies (9.9M + 11M, 27 Nov 22:00/22:01) aur .ok markers hain — latest nahi. Koi dump restore ya offbox decrypt abhi nahi kiya.',
    next: 'STEP 3 me latest pre-wipe dump scratch par restore hoga.',
  },
]

export default function QaAudit33() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 33 — Incident STEP 0' }]} />
      <PageHeader title="INCIDENT — STEP 0 (read-only)" subtitle="Command/cwd/env · config-cache root cause · binlog DROP position/time · dumps/offbox · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>Production roundportal wipe: DROP 2026-11-29 02:03:37 UTC, position 33336475.</strong> STEP 0 sirf read-only tha. **Koi restore, purge, flush, migration, test ya sync nahi chalaya.** Agla step aapke likhne par hi.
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
