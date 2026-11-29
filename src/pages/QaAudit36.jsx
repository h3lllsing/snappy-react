import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident restore STEP 4 — production restore done, STEP 5 pending. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'STEP 4(a) — pre-checks', status: 'PASS',
    evidence: 'Dump `db_pre_audit32_tokens_20261129-020145.sql.gz` sha256 manifest se **match=yes**. `/etc/alphaspace/mysql-client.cnf` mode 600 masood:masood. `SELECT DATABASE()` → NULL (default DB nahi tha) par sab queries explicit `roundportal.*` se chalayi gayin. Production table count 35; sab row counts 0 **sivay login_audits=2** (wipe ke baad canary/parity events) — restore unhe replace karega. Processlist me sirf 1 Query (meri read-only), writer units khali. Command dikha kar chalayi: `mysql --defaults-extra-file=/etc/alphaspace/mysql-client.cnf roundportal < <(zcat .../db_pre_audit32_tokens_20261129-020145.sql.gz)` — **rc=0**. Is dauran koi aur command nahi chalayi.',
    next: 'STEP 5 tak koi artisan/service/config command nahi.',
  },
  {
    id: 2, title: 'STEP 4(c1) — counts + last migration', status: 'PASS',
    evidence: 'Production: users **6**, email_accounts **2**, emails **1035**, email_bodies **1035**, login_audits **35**, mailbox_activity **31**, personal_access_tokens **33**, webmail_sessions **22**, email_attachments **210**, migrations **36**. Last migration: `2026_11_29_012613_add_actor_email_to_audit_tables`. Sab scratch `roundportal_restore` ke barabar.',
    next: '—',
  },
  {
    id: 3, title: 'STEP 4(c2) — CHECKSUM TABLE', status: 'PASS',
    evidence: '`CHECKSUM TABLE` app user se denied tha → root (read-only, production) aur restore_agent (scratch) se compare kiya: users, email_accounts, emails, email_bodies, login_audits, mailbox_activity, personal_access_tokens, migrations — sab **match=yes**.',
    next: '—',
  },
  {
    id: 4, title: 'STEP 4(c3) — file counts', status: 'FAIL (minor)',
    evidence: '`bodies/` me **1046** `.gz` files vs `email_bodies` **1035** rows → **11 extra/orphan files** (koi missing nahi). `attachments/` me **198** files vs `email_attachments` **210** rows, `lazy_rows=0` → **12 attachment files missing**. Koi heal command nahi chalayi — plan: `bodies:heal` jaisa attachment heal (ijazat se). Ye DB restore ke baad bhi wahi imbalance hai; data rows restore ho gaye hain.',
    next: 'Aap attachment-heal approve karein to alag step.',
  },
  {
    id: 5, title: 'STEP 4(c4) — disk + binlog', status: 'PASS',
    evidence: '`/` 98G, **28G used / 66G avail (30%)** (restore se pehle 27G/67G tha). `binlog.000052` ab 107,330,233 bytes; saare binlogs total **6.7 G** (incident se pehle 5.2 G). Koi PURGE/FLUSH nahi kiya; binlog copies aur `docs/INCIDENT-20261129/`-safe hain.',
    next: '—',
  },
  {
    id: 6, title: 'STEP 5 — preview sirf ( chalana nahi )', status: 'PASS',
    evidence: '(i) `AppServiceProvider` me `DB::prohibitDestructiveCommands(isProduction)` + sqlite in-memory test: production env par `migrate:fresh`/`db:wipe` exception — .bak/git commit + php-fpm reload. (ii) clean shell (`env -i`, koi DB_DATABASE override nahi) se `config:clear`, `config:cache`, `config:show database.connections.mysql.database == roundportal`, `APP_ENV=production`, config.php 640 masood:www-data. (iii) Redis cache clear sirf cache prefix; queue/sessions ka haal pehle dekhna. (iv) services order: scheduler → queue → IDLE → fake IMAP → smtp-relay. (v) verify: `/api/health`, `audit:verify-chain`, SSO 803/804, BODY[] integrity 1035 (concurrent=0 par), sync_runs, alerts:watch, key parity. (vi) scratch DBs + restore_agent cleanup. (vii) naya dump + offbox copy script. (viii) `docs/INCIDENT-20261129.md` post-mortem. **Kuch bhi execute nahi kiya.**',
    next: 'Aapke "agla step" par hi STEP 5.',
  },
]

export default function QaAudit36() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 36 — Incident STEP 4' }]} />
      <PageHeader title="INCIDENT — STEP 4 (production restore)" subtitle="Mysql-only restore · counts + checksum match · file-count gaps · STEP 5 preview · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>STEP 4 complete. Context ~55%.</strong> Production data restore ho gaya (CHECKSUM sab match). Writers abhi bhi band, health 503 expected, koi artisan/config/service command nahi chalayi. **STEP 5 aapke "agla step" par hi.** Production GO nahi.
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
    </div>
  )
}
