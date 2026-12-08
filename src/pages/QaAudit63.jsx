import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/**
 * Audit 63 — `failed_jobs=243` proper audit (what · how · problems · how to fix).
 * Read-only. No production data change. No `failed_jobs` deletion/clearing. No prod migration. No prod re-ingest.
 * No secrets. PASS/FAIL/NOT TESTED. No Production GO; Gate 1 NOT TESTED.
 */

const FACTS = [
  '`failed_jobs=243`, first `2026-11-30 05:32`, last `2026-12-01 16:18`. `new_last_1h=0`, `new_last_24h=80`. `queue=sync`. `App\\Jobs\\SyncAccountEmailsJob`. **acct `804` only**, `INBOX.Sent`. **not cleared.**',
  '`PDOException SQLSTATE[23000] 1062` = 186 (`emails_email_account_id_folder_message_id_unique`); `TimeoutExceededException` = 55; `RuntimeException` `IMAP connection failed for account 804` = 2.',
  '`f5e51ca6…@alphatach.com` = 172; `11c219dc…@alphatach.com` = 14. `sync_runs` success=548 / failed=565 / running=32; `finished_at NULL`=185; `sync.stuck`=40; `sync_enabled=1`. **`INBOX.Sent` watermark `16 vs max_uid 18`.** `ingest.row_failed=17`, `ingest.row_collision=0`. `failed_jobs=243`.',
]

const KAISE = [
  '`storeEmails` `SyncAccountEmailsJob.php:608`. `findExistingEmail` `(account,folder,uid)` `:677`; `:683`; **`Email::upsert(...,["email_account_id","folder","uid"],...)` `:728`.**',
  '**DB unique `emails_email_account_id_folder_message_id_unique` `UNIQUE(account,folder,message_id)` + `…uid_unique`.** MySQL `INSERT…ON DUPLICATE KEY UPDATE` collides on **any** unique, not just `(account,folder,uid)`.',
  '**Exact string + Message-ID variants.** pre-fix `where message_id=` exact; `<raw>` vs `raw`; domain case. `UpstreamImapService` strips `<>` `:497`,`:641`. `ImapProtocol::normalizeMessageId`. `<f5e51ca6…>` + normalized stored.',
  '**Which inserts first vs duplicate.** `ImapProtocol.php:2336-2371` fake-IMAP APPEND inserts first (`<…>` before `c5fea2b5`; raw=NULL); `SyncAccountEmailsJob::storeEmails` `:728` inserts stripped duplicate; `PushSentEmailsToServerJob` + `append_idempotent`.',
  '**Concrete pairs (ids; msgid truncated; no secrets/content; no mail).** `9328`(`<f5e51ca6…>`,uid12,rawNULL,sent_via_webmail)+`9329`(norm,uid13,`raw=2870442`); `9322`+`9323 b2334721`; `9323`+`9329 raw=2870442`; `9181/9184 acct803`.',
  '**Historical.** pre-fix no normalizer + no per-row catch → rethrow → `tries=3` retry → `failed_jobs`. `failed=565`. `sync.stuck`. `finished_at NULL`. timeouts + IMAP upstream.',
]

const PROBLEMS = [
  'duplicate `(account,folder,message_id)`.', 'conflict-key mismatch `(account,folder,uid)`.', 'exact-string + variant Message-ID.', '`failed_jobs` backlog not cleared; retry noise.', 'watermark lag `INBOX.Sent 16 vs 18`.', '`finished_at NULL`.', '`sync.stuck`.',
]

const FIX = [
  '**Applied `f465649`:** one normalizer; `messageIdVariants`+`whereIn`; per-row `catch UniqueConstraintViolationException`; **23000/1062 -> already ingested**; **(a) size+content_hash compare** (equal→`uid`=upstream; not→keep+quarantine+`ingest.row_collision`); **(b) advance watermark**; `ingest.row_failed` byte-only+quarantine; `continue`+job success; no blind retry; no `failed_jobs` deletion; `queue:restart`. suite `333/326/7/0`.',
  '**NOT applied (approval + per-change dump + no prod-data):** `failed_jobs` backlog NOT cleared/deleted (after 24h clean + proven + summary + owner); **P0-5 normalized-unique migration** (P2 + migration user + scratch + window); duplicate reconcile + raw clear (`9323/9329`,`9322/9328`,`9181/9184`,`f5e51ca6`); `sync.stuck`/`finished_at NULL` cleanup; timeout/IMAP pacing; **P5 re-ingest**; no production migration; no production re-ingest; no `app`; no `sync_enabled`.',
]

const EVIDENCE = [
  'read-only `safe-artisan`/`tinker` `failed_jobs` counts/class/first/last; `SHOW INDEX FROM emails`.', '`f465649` `git show`.', '`app/Jobs/SyncAccountEmailsJob.php:608,677,683,728,731,733,755,776,794,921,935,977,982`.', '`app/Services/UpstreamImapService.php:497,641,1220,1241,1297,1327,1282`.', '`imap-server/ImapProtocol.php:2336,2421,2441`.', '`docs/FAILED-JOBS-AUDIT.md` + `docs/FINDINGS-AUDIT.md` + `docs/CLAIM.md`.',
]

export default function QaAudit63() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 63 — failed_jobs=243 audit' }]} />
      <PageHeader title="AUDIT 63 — `failed_jobs=243` proper audit" subtitle="kia hua · kaise hua · kia maslay · kaise sahe · read-only · no production data · no `failed_jobs` clearing · no Production GO" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>`failed_jobs=243`.</strong> PDOException-1062=186 + Timeout=55 + IMAP=2. `SyncAccountEmailsJob` + acct 804 `INBOX.Sent`. <strong>not cleared; no `failed_jobs` deletion; no production data change; no production migration; no production re-ingest; no secrets; no `Production GO`; Gate 1 NOT TESTED.</strong> `f465649`.
          </div>
          <Sec title="1. Kia hua — what happened" items={FACTS} />
          <Sec title="2. Kaise hua — how it happened (root cause; file:line)" items={KAISE} />
          <Sec title="3. Kia maslay — what problems" items={PROBLEMS} />
          <Sec title="4. Kaise sahe kar sakte hain — how to fix" items={FIX} />
          <Sec title="5. Evidence (read-only; no secrets; no mail)" items={EVIDENCE} />
          <div className="mt-4 flex flex-col gap-2"><div className="flex gap-2"><Badge tone="warning">NOT TESTED</Badge><span className="text-xs">not cleared; not proven stopped; not production-GO</span></div><div className="rounded border border-border p-2 text-xs text-muted">CLEARING `failed_jobs` NOT performed (`failed_jobs=243`, `new_last_1h=0`, not proven stopped, no prod data, hard-line, no `queue:flush`, no owner+dump). See `docs/FAILED-JOBS-FIX-CLEAR-REPORT.md`. Fix applied `f465649`. Path-to-clear listed. NOT `failed_jobs=0`. No `Production GO`.</div></div>
        </CardBody>
      </Card>
    </div>
  )
}

function Sec({ title, items }) {
  return <div className="mb-4 rounded-lg border border-border p-3"><div className="mb-2 text-sm font-semibold">{title}</div><ul className="space-y-1">{items.map((it, i) => <li key={i} className="whitespace-pre-wrap font-mono text-xs text-muted">• {it}</li>)}</ul></div>
}
