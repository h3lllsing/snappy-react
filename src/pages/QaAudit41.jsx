import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Diagnosis + script-only integrity rerun + canary read-only. No rewrite, Redis untouched. */
const ITEMS = [
  {
    id: 1, title: '1 — id 9302 diagnosis (read-only)', status: 'PASS',
    evidence: 'Row: account **804**, folder **INBOX.Sent**, uid **3**, `sent_via_webmail=1`, `pushed_to_server_at=2026-11-28 07:06:10`, `emails.size=11,479,844`. `email_bodies`: raw gz decompressed **11,479,846**, stored `content_hash` = sha256(gz raw) **match=yes** — hash raw bytes par bana hai, normalize form par nahi. `body_structure` 268 chars, **application part present** (8 MiB attachment). Daemon: `BODY.PEEK[1]` = 44 bytes ("Audit16 lazy" text), `BODY.PEEK[2]` → **TimeoutError**, full `BODY[]` = **388 bytes** (stub-like), sha256 us 388 B ka stored hash se **match=no** — isi ne purane 1035-run me 1 mismatch diya. Pichhli "match=yes" wali report galat thi: usne DB/gz hash compare kiya tha (sha256(gz)==stored_hash), **daemon BODY[] se aaye 388 B ka hash nahi**. Koi rewrite/heal nahi kiya (aapka order). Sent-copy rows: **34** (`sent_via_webmail=1` ya Sent folder) — inhe 1035/1035 integrity claim se alag record karna chahiye: DB/gz side intact, daemon delivery side truncated for 9302.',
    next: 'Aap heal/re-sync ka faisla dein (abhi nahi).',
  },
  {
    id: 2, title: '1b — Sent attachment code path', status: 'PASS',
    evidence: 'Ingest path `SyncAccountEmailsJob` me 8 MiB attachment raw/gz ke saath store hoti hai (id 9303 INBOX, 9302 Sent copy). Sent copy ke liye `sent_via_webmail=1` aur `pushed_to_server_at` set hai. Daemon `getBodySectionResponse()` numeric part `2` ko streamed range se serve karta hai — yahi path uid 3 par timeout deta hai. Isliye "SnappyMail se attachment ke saath mail gayi to Sent copy me attachment rehti hai" — **DB/gz me haan**, par webmail me open karne par daemon part-stream fail hota hai. Koi fix nahi kiya.',
    next: 'Heal approval par alag round.',
  },
  {
    id: 3, title: '2 — canary key read-only', status: 'PASS (partial)',
    evidence: 'Redis SCAN se koi raw canary key nahi mila; par `Cache::has("alerts-watch:audit-canary-window")=yes` hai with `cache.default=redis` aur `cache.prefix` 14 chars (prefixed/hashed key). **TTL -1 nahi tha (key visible hi nahi)** → koi DEL nahi kiya, FLUSHALL nahi, Redis untouched. Scheduler `alerts:watch` **everyMinute** hai (`routes/console.php:22`), par har run 5-min window check par early return karta hai — isliye fresh `audit_canary`/`key_parity` line nahi aayi. Pehle path-fix ke baad `key_parity=ok` known-good hai; ab **NOT TESTED**. 10+ minute se zyada chal raha hai par "scheduler nahi chala" wali wajah nahi — scheduler chalta hai, window guard early return hai.',
    next: 'Aap Redis key (prefix ke saath) DEL karne ki ijazat doon to fresh parity.',
  },
  {
    id: 4, title: '3 — integrity script v2 + reruns', status: 'PASS',
    evidence: 'Script `/tmp/opencode/body-integrity-v2.py`: har 100 rows par sab connections band+naye, timeout/mismatch par us connection ko band karke next row par nayi connection (serial badhta hai). Production code untouched. Run1 `integrity-v2.20261129T065349Z.json`: ok **1033** (803 1013 + 804 20), timeout **1** (id 8775, 41 KB, serial 8, ok_before 31), mismatch **1** (id **9302**, 11,211 KB, serial 13, ok_before 20). Run2 `integrity-v2.20261129T065748Z.json`: ok **1032**, timeout **2** (ids 8776/8784, chhoti rows, serial 8/9), mismatch **1** (9302 again, serial 14, ok_before 20). Client-side timeouts reconnect se mitigate ho gaye; 9302 consistent mismatch. Har run ke dauran koi dump/backfill/phpunit nahi tha (concurrent grep bas khud hi tha).',
    next: '9302 heal approve karein ya accepted risk.',
  },
  {
    id: 5, title: 'HANDOFF update', status: 'PASS',
    evidence: 'HANDOFF me Audit-40 follow-up section: 9302 diagnosis, canary guard wajah, v2 results, 2026-12-06/2026-12-13 reminders, "no production GO" (.bak + diff). Secret count 0.',
    next: 'Final sign-off owner ke paas.',
  },
]

export default function QaAudit41() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 41 — 9302/canary/integrity' }]} />
      <PageHeader title="INCIDENT follow-up — 9302 diagnosis · canary read-only · integrity v2" subtitle="Koi rewrite/heal nahi · Redis untouched · script-only change · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>5 PASS · Context ~55%.</strong> id 9302 ka DB/gz hash theek hai par daemon ki 388-B delivery mismatch — heal/re-sync **abhi nahi**. Canary fresh parity NOT TESTED (Redis chhua nahi). **Production GO nahi.**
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
