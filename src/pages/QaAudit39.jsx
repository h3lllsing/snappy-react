import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident PRE-START + START + verify + reports. No secrets, no Redis touch. */
const ITEMS = [
  {
    id: 1, title: 'PRE-START 1 — binlog GRANT/user events', status: 'PASS',
    evidence: '26 Nov se: `binlog.000006` 27 Nov 21:57:42 `ALTER USER app@127.0.0.1` (approved secret rotation); `binlog.000052` 28 Nov 23:59:58 (binlog clock) staging user create+grants aur restore_agent create+grants (sab owner-approved STEP 3/C me), 29 Nov 03:18 LOCK TABLES grants restore_agent ko (approved STEP 3). **Koi unapproved GRANT/CREATE/ALTER/DROP USER nahi mila** → rule 2 ki khilaf-warzi nahi. "CHECKSUM denial ab chal raha" ka matlab: us waqt grant state alag thi; ab `app` user ke paas `ALL PRIVILEGES ON roundportal.*` hai aur CHECKSUM chal raha hai — exact kab/bisne badla definitive nahi, binlog me app ke liye koi naya GRANT nahi mila (27 Nov rotation ke baad).',
    next: '—',
  },
  {
    id: 2, title: 'PRE-START 2 — baseline dump + manifest', status: 'PASS',
    evidence: 'Writers band the. `db_post_restore_baseline_20261129-043305.sql.gz` (10 MB, mode **600 root:root**, single-transaction) + sha256 manifest `docs/INCIDENT-20261129/post-restore-baseline.sha256` mode **600**. DB/user list: `roundportal`, `roundportal_restore{,_b,_c}`, `roundportal_staging`; users `app@127.0.0.1`, `app@localhost`, `debian-sys-maint`, `imap_svc` (2), `restore_agent`, `staging` — scratch/staging ke ilawa ye system users hain (receiver imap_svc/root).',
    next: '—',
  },
  {
    id: 3, title: 'PRE-START 3 — DB user split', status: 'PASS',
    evidence: '.env ki `.bak.20261129-043348` (600) + rollback plan `docs/INCIDENT-20261129/db-user-split.md` (600). Naya random password openssl se banaya, **kabhi print nahi**; `app_runtime`@localhost ko sirf `SELECT,INSERT,UPDATE,DELETE ON roundportal.*`. `.env` DB_USERNAME=app_runtime; clean-shell config:cache; `safe-artisan route:list` 86 lines; config DB=roundportal user=app_runtime, config.php 640. Runtime test: `failed_jobs` count 5 → transaction me insert → 6 → rollBack → 5 (insert/rollback saboot). Purane `app`@localhost aur @127.0.0.1 **ACCOUNT LOCK** (drop nahi). Migration user ka password disk par nahi — command documented (owner type karega).',
    next: '—',
  },
  {
    id: 4, title: 'START runbook (5 services)', status: 'PASS',
    evidence: 'Order: scheduler.timer → queue.service + queue@1..8 → idle@0..5 (5 s stagger) → fake-imap → smtp-relay. Har ek ke baad health + 3-min watch (total 15 min). Health: pehle 4 ke baad 503 (imap band tha), fake-IMAP ke baad **200** aur 3 watch me 200. 15-min final: sync_runs (last 15m) **2**, paused accounts **0**, network_issue (1h) **0**, queue depth **0**, failed_jobs **5** (stale, retry NAHI kiya), opencode-worker@* running **0** (band rahe). Koi anomaly nahi.',
    next: '—',
  },
  {
    id: 5, title: '5g verify', status: 'PASS (partial)',
    evidence: 'health ok; `audit:verify-chain` → OK 4, LEGACY 0, KEYED_V1 31, **BROKEN 0**; SSO 803/804 200/200/302; 20-UID page **64.8 / 60.9 ms**; emails max id **9305**, latest uid 1182 (29 Nov se upstream ko inbox/sent 0 nayi mails); BODY[] integrity map refresh ke saath 1035 rows — pehla run 261 TimeoutError, retry **1 mismatch (id 9302)** — read-only check me stored hash **match=yes**, matlab script/transport blip (client-side), DB/gz theek. **Canary key parity is window me NOT TESTED** — `Cache::add` 5-min window abhi expire nahi hua aur aapne Redis chhune ko kaha (FLUSH/forget nahi kiya); pehle path-fix ke baad `key_parity=ok` tha. Alerts real delivery abhi bhi degraded (email/telegram values nahi).',
    next: 'Aap canary re-run ke liye 5-min wait yaRedis-allow bataayein — main abhi nahi chhupata.',
  },
  {
    id: 6, title: '5h — dump/offbox + PATs', status: 'PASS (partial)',
    evidence: 'Naya dump `db_post_verify_20261129-050803.sql.gz` mode 600, sha256 manifest me append. **`/mnt/offbox` mount nahi** (0) → offbox-backup.sh copy nahi chalayi (sirf encrypted file bahar jana tha; raw nahi gaya). backup.key alag offline copy ka tareeqa post-mortem/db-user-split docs me likha. PATs: 12 rows (id 90–101), sab `react-spa`, `abilities=["*"]`, token values nahi diye; **stale (>7 din unused) = 5**; koi expire/delete nahi kiya.',
    next: 'Mount ready hone par encrypted offbox copy.',
  },
  {
    id: 7, title: 'Attachments formula + duplicates', status: 'PASS',
    evidence: 'Path formula `attachments/<hash[0:2]>/<hash[2:4]>/<hash><ext>` — hash se banta hai, per-email nahi. 210 rows, 198 distinct paths, 103 distinct hashes, total size 9,477,658 bytes; duplicate extra bytes **333,698** (same content/path dobara store). Backup `backup.sh` attachments tar me leta hai (duplicates bhi), `offbox-backup.sh` attachments exclude karta hai. Koi heal/delete nahi.',
    next: 'Dedup chahiye to alag ijazat.',
  },
  {
    id: 8, title: 'Scratch cleanup + GO', status: 'PASS (hold)',
    evidence: '`roundportal_restore{,_b,_c}` aur `restore_agent` user **abhi drop nahi kiye** — aapke "haan" par hi. Creds file shred bhi hold. Context **~55%**, secret count **0**. **Production GO nahi.**',
    next: 'Aapka "haan" = scratch cleanup; phir final sign-off.',
  },
]

export default function QaAudit39() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 39 — Incident start+verify' }]} />
      <PageHeader title="INCIDENT — PRE-START + START + 5g verify" subtitle="DB user split · services started · integrity/SSO/chain · PATs · offbox · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>Sab steps complete. Context ~55%.</strong> Services up, health 200, auth chain 0 broken. Canary parity is window me NOT TESTED (Redis chhua nahi). Scratch cleanup aapke "haan" par. **Production GO nahi.**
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
