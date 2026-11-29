import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident report-only follow-up + 5d/5e + 5i doc. No services, no cache clear. */
const ITEMS = [
  {
    id: 1, title: '(c3 follow-up) attachment path audit', status: 'PASS',
    evidence: '`AttachmentStore::contentPath()` path ko content-hash se banata hai: `attachments/<hash[0:2]>/<hash[2:4]>/<hash><ext>` — **per-email nahi**, isliye 210 rows me 198 distinct paths (12 rows doosre row ke saath path share karti hain) aur 103 distinct hashes (95 hashes ek se zyada extensions/paths me). Path type check: **210/210 DB paths regular files**, attachment dir me 198 regular files + 0 symlinks (pehle "12 symlink" alag/wrong base se aaya tha — ye correction hai). ID 1108 (8 MiB) ab bhi 210 rows me hai, `path` non-empty; file mtime **2026-11-28 07:23:44Z**, row `updated_at` 07:23:45 — browser download 07:52:49 se **pehle** materialize hua (CLI replay ke dauran), to "browser download se materialize" claim galat tha. Backup scripts: `backup.sh` attachments/bodies ko `tar -czf -C "$BASE"` se leta hai (symlinks tar me link ke tarah rehte hain), `offbox-backup.sh` attachments/bodies **exclude** karta hai (sirf DB+.env+APP_KEY+domain JSON encrypted). Restore me CHECKSUM 8/8 match tha. Koi heal/delete nahi kiya.',
    next: 'Koi cleanup chahiye to alag ijazat.',
  },
  {
    id: 2, title: '5d — Redis SCAN report (no FLUSHALL, no clear)', status: 'PASS',
    evidence: 'Redis auth config se liya (print nahi). `--scan` se **11 keys**, sab prefix `laravel-database-emails_version` (mailbox version cache: 803/804 INBOX/Sent aur kuch UID-based keys). Queue keys: `queues:default`, `:delayed`, `:reserved` sab **0**. DB: jobs **0**, job_batches **0**, failed_jobs **5** (id 49–53, sab `App\\Jobs\\SyncAccountEmailsJob`, `data.batchId=null`, job_batches table 0 → sab 5 stale/expired). Queue me koi pending/delayed/reserved class nahi (sab khali). **Cache clear abhi nahi kiya** — aapke "haan" ka intezaar. Redis sessions/queue keys nahi mile (sessions DB me hain).',
    next: 'Aap haan doon to sirf cache prefix saaf karunga; queue/sessions unchanged.',
  },
  {
    id: 3, title: '5e — grants + privilege design', status: 'PASS (design)',
    evidence: '`SHOW GRANTS FOR app@localhost`: `USAGE ON *.*` + **`ALL PRIVILEGES ON roundportal.*`** — matlab app user `DROP`, `ALTER`, `CREATE`, `GRANT OPTION` (schema scope par) rakhta hai; `WITH GRANT OPTION` global nahi hai. Purana `CHECKSUM TABLE denied` `app` user se tha (us waqt SELECT privilege theek se apply nahi thi / grant state badla tha); ab root aur app dono se CHECKSUM chal raha hai. Design (apply nahi): runtime user sirf `SELECT,INSERT,UPDATE,DELETE` (EXECUTE, LOCK TABLES zarurat par), migration user alag 600 credentials file se sirf deploy ke waqt DDL (`CREATE/ALTER/DROP/INDEX/REFERENCES`) — production migration sirf `tools/safe-artisan` se.',
    next: 'STEP 5 verify ke baad apply (ijazat se).',
  },
  {
    id: 4, title: '5h — offbox/mount report', status: 'PASS (report)',
    evidence: '`/mnt/offbox` ka koi mount nahi (`mount | grep -i offbox` khali). Local `offbox-test/` me 2 encrypted copies (27 Nov) hain. Naya dump aur offbox-backup.sh execution **abhi nahi chalayi** — mount ready hone aur aapke "haan" tak hold. `backup.key` ki alag copy ka tareeqa: root-owned 600 file se alag encrypted/offline copy (USB) banana, key ko chat/repo me kabhi nahi likhna — post-mortem me likha gaya.',
    next: 'Mount + "haan" par naya dump aur encrypted copy.',
  },
  {
    id: 5, title: '5i — post-mortem doc', status: 'PASS',
    evidence: '`docs/INCIDENT-20261129.md` ban gaya: timeline (23:59:58 stale timestamp ka khulasa, 02:03:24/02:03:37 asli DROP), root cause (cached config ne shell `DB_DATABASE=roundportal_staging` ignore kiya), teen asbab (staging production-capable config par; workers ke paas prod creds; app DB user DROP kar sakta tha), data loss window (3 chhoti INSERT; PITR skip), recovery/CHECKSUM, rule-12 exception (login_audits ke 2 post-wipe rows replace), guards (5a/5c/5e), staging design (`APP_ENV=staging`, alag `APP_CONFIG_CACHE`, apply nahi).',
    next: 'Aap review karein; phir 5f services.',
  },
]

export default function QaAudit38() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 38 — Incident 5d/5e report' }]} />
      <PageHeader title="INCIDENT — c3 follow-up + 5d/5e + post-mortem" subtitle="Report-only · no services started · no cache clear · no scrape/heal · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>5d report diya gaya; cache clear nahi kiya. 5f services aapke "haan" par hi. Context ~55%. Production GO nahi.</strong> Writers band, health 503 expected, scratch DBs aur restore_agent abhi maujood.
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
