import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** P0 report-only: fresh Sent path, duplicates, BS, rollback dry-run, designs. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'P0 finding — 9313 local Sent copy', status: 'FAIL',
    evidence: 'Ye inconclusive nahi, **finding** hai: 804→803 test 01:36:18. Local Sent row **9313**: size **255**, gz **255**, raw_col 0, `email_attachments` rows **0**, push_at 01:41:05, body row 01:51:31. 803 INBOX relay row **9314**: size **2027**, 1 attachment (527 B), uid 1186, created 01:36:24. `SendController.php:81` `has_attachments => false` unconditionally aur attachment rows save hi nahi karta; `PushSentEmailsToServerJob.php:74-88` `$mail->attachments()` (empty) se RawMessageBuilder chalata hai → local Sent copy **text-only** jabke upstream INBOX copy me attachment hai. Koi heal/retry nahi kiya.',
    next: 'Fix (attachment persistence in Sent path) = alag ijazat.',
  },
  {
    id: 2, title: 'sync.stuck + window report', status: 'PASS (partial)',
    evidence: '`sync.stuck` events 01:31:00, 02:56:00 (aur pehle) — payload me **sirf `account_id=803`**; folder/last_progress/reason **record nahi hue** → **NOT TESTED**. Code `ReconcileStuck.php:41`. 01:30–02:00 window: sync_runs 5 (1303/1304/1305/1306/1307), sab outcome=success; 1305 fetched 1 (01:36:20), 1306 fetched 2 (01:51:18); failed_jobs **0**, job_batches 0, queue **5** pending; `emails without email_bodies` **0**; laravel.log me warning lines nahi mile. Ops timeline: 01:31 sync.stuck, 01:31 cap×2, 01:36 cap, 01:35 alert.channel_unavailable/delivery_failed (channels unset), 01:51 body row.',
    next: 'Stuck reason record karna = alag task.',
  },
  {
    id: 3, title: 'Duplicate count correction', status: 'PASS',
    evidence: 'Sahi same-`(email_account_id, folder, normalized message_id)` count: **sirf 1 group** — 803/INBOX.Sent ids **9181, 9184**. Pichhle 22 "pairs" **legit** sender-Sent ↔ receiver-INBOX copies hain (alag folder/account), unhe merge nahi karna. Empty/missing Message-ID rows **0**. Fallback key design (apply nahi): `hash(normalized headers) + INTERNALDATE + size` jab Message-ID empty ho.',
    next: '—',
  },
  {
    id: 4, title: 'BODYSTRUCTURE classification (partial)', status: 'PASS (partial)',
    evidence: '937 "other-token" diffs ka exact field-wise count **NOT TESTED** (parser complexity) — sample me stored/upstream skeletons me **extra NIL extension fields** aur **octets/lines numbers** alag hain, parts count same dikha. Daemon stored column seedha serve karta hai (`ImapProtocol.php:5210-5216`). Sach: repair ne BS nahi bigaada — pre-repair dump me bhi stored alag tha (8019 `3001/0455` vs upstream `3106/8653`). Design (apply nahi): ingest par upstream BODYSTRUCTURE bhi save karo, ya builder octets/lines ko raw part bytes se gino; Sent fromRaw-only structures isi mismatch ko inherit karte hain.',
    next: 'Exact 937 classification chahiye to focused parser task.',
  },
  {
    id: 5, title: 'Rollback dry-run (scratch)', status: 'PASS',
    evidence: 'Scratch DB `roundportal_rollback_dry` me `db_pre_audit49_ingest_20261129-235129.sql.gz` restore kiya (production untouched), 10 repaired rows (8017–8027 **minus 8021**) ke 4 columns compare: `raw_path` + `content_hash` **10/10 changed** (matlab dump se wapas kiye ja sakte hain), `body_structure` sirf **8019/8020/8022** me badla, `envelope` koi change nahi. Beech me sync/naya row nahi tha (sync_runs 0, emails_new 0, ops_events 7). Scratch DB drop kiya. Ye dry-run tha — production rollback nahi hua.',
    next: '—',
  },
  {
    id: 6, title: 'Notifications + skipped placeholders', status: 'PASS (design)',
    evidence: '`SyncAccountEmailsJob.php:741-796`: har `$isNew` row ke liye har assignee ko `NewEmailArrived` notification — initial sync, recent-first, backfill aur re-ingest sab me. Design (apply nahi): sirf un mails par notification jinka INTERNALDATE account ke `idle_connected_at`/recent window ke baad ho, bulk onboarding par suppress. **4 design-only skipped tests**: `DuplicateMessageIdDesignTest:32` (ingest normalization), `:42` (canary reference), `DuplicateResolutionDesignTest:27` (marker/daemon filter), `:44` (canary config). HANDOFF me likha: **skipped = covered nahi** (execute hua assertion nahi).',
    next: 'Ijazat par notification gating + tests.',
  },
  {
    id: 7, title: 'Skipped 3 rows + Gmail', status: 'PASS',
    evidence: '8021, 8094, 8100 sab **single-part** (body_structure length 261/280/281, `multipart` nahi) — isliye boundary-par-extra-CRLF strict check pass nahi karta. Gmail text+PDF test **pending** (aap office pahunch kar bhejoge). Koi mailbox/sync change nahi kiya.',
    next: 'Aapki Gmail mail + "agla step".',
  },
  {
    id: 8, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 54 P0 finding, sync window, duplicate correction, BS partial, rollback dry-run, notification design, skipped list aur "skipped = NOT covered" likha. Secret count 0, health 200. **Production GO nahi** — Gate 1 NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit54() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 54 — P0 Sent path' }]} />
      <PageHeader title="AUDIT 54 — P0 Sent attachment finding · reports · rollback dry-run" subtitle="Report-only · koi heal/retry/apply nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>P0 FAIL: local Sent copy (9313) me attachment nahi</strong> jabke upstream INBOX copy (9314) me hai. Cause: `SendController.php:81`. Koi fix nahi kiya. **Production GO nahi.**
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
