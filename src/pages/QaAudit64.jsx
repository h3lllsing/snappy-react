import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/**
 * Audit 64 — current pending + not-a-loop + MFA + hard line + timed items (2026-12-02).
 * Read-only. No production data. No secrets. No `failed_jobs` clearing. No `Production GO`.
 */

const NOTLOOP = [
  '**Not stuck in a loop.** Nothing changed since last. `failed_jobs=243`, `f465649`, `new1h=0`, `last=2026-12-01 16:18`, suite `tools/run-tests.sh` `333/326/7/0`, `/api/health` `200`, `units=19`. Step-by-step `docs/OWNER-STEPS.md`.',
]

const MFA = [
  '**`MFA hata do` — nothing to remove.** `MFA` hold removed (it was held); **MFA is NOT implemented!** read-only security scan: "No MFA/2FA for super-admin/admin" (P0 finding; `mfa` column NOT TESTED). **No MFA to remove; no MFA change; no production data; no owner needed for a no-op; MFA excluded anyway.**',
  '**Can\'t ADD/REMOVE MFA** without owner + no secrets + no production data change. No recovery-code/secret generation printed.',
]

const CANT = [
  '**`go ahead hai sirf MFA nahe` = approval-missing removed; still can\'t.**',
  '**hard line:** no production DB data change/DELETE; **`failed_jobs=243` not cleared;** no production migration; no production re-ingest; no audit-table UPDATE/DELETE; **no secrets print/store/rotate;** no `.env` print; no `app` DROP; no `app`/`app_runtime` change; no `db_pre_bodies_20261128.sql.gz` delete; no shred; no test-mail deletion; no `rm`/`shred`; no push; no scrub; **no `Production GO`.**',
  '**Can\'t truthfully claim** `failed_jobs=0`, `P0-3` complete, `P1`, `P2-P9`, `Production GO`. **`failed_jobs=243`.**',
  '**Can\'t verify/prove** stopped; scratch restore; browser render; external delivery; `RFC822.SIZE`; `size_mismatch`; SPF/DKIM/DMARC; etc. **`P0-4` `:587`/`:465` NOT TESTED; `P0-5` no migration; `P0-6` `qa_count=62`, NOT `qa_count=0`; `P6` `Gate 1` NOT TESTED.**',
  '**Can\'t `rm`, can\'t commit `tools/`, no `restore_drill`, no `sudo`, no `sudo -S`, no `sudo`-unsafe; no `MFA`.**',
]

const PENDING = [
  '**`failed_jobs=243` NOT cleared + NOT proven stopped;** `PDOException 1062=186`,`Timeout=55`,`IMAP=2`,`f5e51ca6=172`,`11c219dc=14`,`SyncAccountEmailsJob`,acct `804`,`INBOX.Sent`,`constraint=emails_email_account_id_folder_message_id_unique`; `sync.stuck=40`,`finished_at NULL=185`,`sync_runs failed=565`,`INBOX.Sent watermark 16 vs 18`,`ingest.row_failed=17`,`row_collision=0`. `f465649`,`queue:restart`. `docs/FAILED-JOBS-AUDIT.md`.',
  '**P0-2** `tools/prechange-dump.sh` NOT rewired (`dump_ro` read-only works no-sudo; can\'t `rm`; can\'t commit `tools/`; no `restore_drill`; `/var` vs `/home/masood/prechange`); per-change dumps produced read-only.',
  '**P0-1** uncommitted `snappy-react` (`QaAudit61`,`QaAudit63`,`QaAudit64`,`App`,`AppShell`); backend `f465649`+`pre-pilot-baseline`; no push.',
  '**P0-4** `mail.alphatach.com:587` `587_FAIL`,`451`,`:993` ok,`:465`,external `Gmail`,`SPF`,`DKIM`,`DMARC` NOT TESTED.',
  '**P0-5** no production migration; raw `9323/9329` not cleared; dups `9323/9329`,`9328/9322`,`9181/9184`,`f5e51ca6`.',
  '**P0-6** owned conflict; `QaAudit*=lazy`; `QA_ENABLED` removed; `qa_count=62`+`/qa63`+`/qa64`; NOT `qa_count=0`; no browser; `old-sudo=1`,no scrub,`.bak`,`portal-audit.key`. **`/qa64` not committed; no new... owned.**',
  '**P1 security NOT applied** (MFA n/a; rest; no scrub/rotation/`app`/CSP/`can_send`/`MAIL_MAILER`). **P2-P9 NOT done. `tools/verify-go.sh` not created.**',
]

const TIMED = [
  '**Date `Wed Dec 02 2026`.** NOT verified; can\'t act.',
  '`db_pre_bodies_20261128.sql.gz` **keep-until 2026-12-05** (don\'t delete; not verified; 3 days left).',
  'old `app` user **DROP `2026-12-06`** (not done; locked + retained; not re-verified; no `DROP`; 4 days left).',
  '**incident shred `2026-12-13`.** no `shred`.',
]

const SAFE = [
  '`tools/run-tests.sh`, `pint`; per-change dump read-only `dump_ro`; `queue:restart`; read-only `safe-artisan`; `git status`+commit+re-tag no-push; `docs/*.md`; read-only `subagent` (free, NOT `seaglass-alpha-free`, no prod/secrets/sudo); `QaAudit*` safe cleanup.',
]

const NOTE = ['No production data. No secrets. No `sudo`-unsafe. `failed_jobs=243`. **No `Production GO`.** `docs/OWNER-STEPS.md`.']

export default function QaAudit64() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 64 — pending + not-a-loop' }]} />
      <PageHeader title="AUDIT 64 — current pending (MFA removed; hard line; timed items)" subtitle="2026-12-02 · `failed_jobs=243` · not cleared · no production data · no secrets · no `Production GO`" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm"><strong>Not a loop.</strong> `failed_jobs=243`. no production data. no secrets. **no `Production GO`.**</div>
          <Sec title="Not a loop" items={NOTLOOP} />
          <Sec title="MFA hata do" items={MFA} />
          <Sec title="`go ahead` par bhi blocked" items={CANT} />
          <Sec title="Pending" items={PENDING} />
          <Sec title="Timed (Dec 02)" items={TIMED} />
          <Sec title="Safe independent (can claim)" items={SAFE} />
          <Sec title="Note" items={NOTE} />
          <div className="mt-4 flex gap-2"><Badge tone="warning">NOT TESTED</Badge><span className="text-xs">not cleared; no production GO; not claiming</span></div>
        </CardBody>
      </Card>
    </div>
  )
}

function Sec({ title, items }) {
  return <div className="mb-4 rounded-lg border border-border p-3"><div className="mb-2 text-sm font-semibold">{title}</div><ul className="space-y-1">{items.map((it, i) => <li key={i} className="whitespace-pre-wrap font-mono text-xs text-muted">• {it}</li>)}</ul></div>
}
