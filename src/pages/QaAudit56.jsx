import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Audit 56: A/B/C report, D apply, E/F evidence discipline. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'A — SnappyMail end-to-end (804→803)', status: 'PASS (partial)',
    evidence: 'SSO token → relay 127.0.0.1:2525 SMTP AUTH **235** (9.75 s, 2 MiB PDF+text) → fake IMAP 1143 `INBOX.Sent` APPEND **OK** (0.22 s). Immediate daemon open: `BODY.PEEK[]` **2,870,442 B / 33 ms** sha `24034c7a…`, `BODY.PEEK[2]` 2,869,802 B, `BODYSTRUCTURE` byte-count 0 (structure NOT TESTED). Message-ID `f5e51ca6…`. **Do local Sent rows:** 9328 (0 attachments, has_att=0, no gz) + 9329 (1 attachment, no gz); recipient mirror 9330 (803 INBOX) gz 2,871,130 sha `03a295b48b676106`, body row same second. 3 assignee notifications. Push APPENDed upstream Sent uid11 **256 B text-only, no PDF**. Sab raw outputs `docs/EVIDENCE/audit56/A00…A04`.',
    next: 'P0 fix alag ijazat.',
  },
  {
    id: 2, title: 'A — $mail->raw accessor answer', status: 'PASS',
    evidence: 'Koi accessor nahi: `getRawAttribute` count **0**, `app/Models/Email.php:27` me sirf fillable `raw`. Nayi rows ka raw column NULL → `PushSentEmailsToServerJob.php:74-88` fallback se `\RawMessageBuilder::build($mail, $attachments, storage_path(\'app/private\'))` — **rebuild, stored bytes nahi**. Evidence `A02`.',
    next: 'P0 design me stored bytes APPEND.',
  },
  {
    id: 3, title: 'B — SendController references + design', status: 'PASS (design)',
    evidence: 'Refs: `routes/api.php:93-94`, WebmailActivityController, SmtpGuard, RetryPushSent, tests, 9 FE pages — FE me **koi active compose screen nahi**. Design (APPLY nahi): `ALLOW_PORTAL_SEND=false` → HTTP 410/403; push sirf `sent_via_webmail=1` rows ke liye; rollback = flag flip. Fail-first `SentPathDesignTest` placeholder.',
    next: 'Ijazat par flag + test activate.',
  },
  {
    id: 4, title: 'C — BODYSTRUCTURE semantic', status: 'NOT TESTED',
    evidence: '`/tmp/opencode/bs-semantic.py` (ek paced connection, 50 attachment-bearing 803 INBOX mails): `rows 50, part_count_mismatch 50` — naive splitter, counts unreliable. Purana tree-diff bhi overlapping categories deta hai. Isliye per-part field comparison par **bharosa nahi** — semantic equality NOT TESTED. Browser test aap karenge.',
    next: 'Owner browser test / focused parser.',
  },
  {
    id: 5, title: 'D — NOTIFICATION GATING APPLIED', status: 'PASS',
    evidence: 'Fail-first pehle: `NotificationGatingTest` 3/4 fail. Apply: `config/services.php` `only_after_connect` (default true), naya `app/Support/NotificationGate.php` (INTERNALDATE >= connected_at AND recent window), `SyncAccountEmailsJob.php` `storeEmails(..., bool $notify=true)`; recent=true, **backfill/re-ingest=false**; sirf notification loop gated. `.bak.20261130-052130`. Commits **e3d63b5** + **da84a97**. Tests: 4/4 gate, **1000 onboarding mails → 0 notifications**, 2 assignees → 2 notifications, full suite **333 / 326 passed / 7 skipped / 0 failed**. `tools/deploy-restart`: 18 units, 4 transient FAIL → FPM sudo se restart, health **200**, SSO smoke PASS. Backup service failure pre-existing (old `app` user locked). Config cache ownership `640 masood:www-data` restore.',
    next: 'Deployed ✅. Monitoring owner.',
  },
  {
    id: 6, title: 'E — evidence discipline (rule 17)', status: 'PASS',
    evidence: 'Rule 17 HANDOFF me: har register ke saath raw outputs `docs/EVIDENCE/audit56/`, har claim ka `file:line`, 3 sabse bade claims **alag script** `/tmp/opencode/audit56-verify.sh` (direct mysql + grep) se dobara verify; original + re-verification dono save. Secret scan 0.',
    next: '—',
  },
  {
    id: 7, title: 'F — 7 skipped tests', status: 'PASS',
    evidence: '`DuplicateMessageIdDesignTest.php:32` ingest normalization, `:42` canary; `DuplicateResolutionDesignTest.php:27` marker/daemon, `:44` canary config; `SentPathDesignTest.php:14/:20/:26` P0Sent fix/gz+attachment/immediate-open. **skipped = executed assertion se covered nahi.** Koi naya placeholder nahi — sirf HANDOFF tracking line.',
    next: 'Owner approval par activate.',
  },
  {
    id: 8, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me rule 17 + Audit 56 A–F likhe. Health 200, config cache 640 masood:www-data, secret count 0. **Production GO nahi** — Gate 1 NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit56() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 56 — SnappyMail + gating' }]} />
      <PageHeader title="AUDIT 56 — SnappyMail E2E · SendController · notification gating APPLIED" subtitle="A/B/C report · D apply (approved) · E/F evidence · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>D applied (sirf D):</strong> notification gating live, 1000 backfill mails → 0 notifications. A/B/C report/design, koi P0 fix nahi. <strong>Production GO nahi.</strong>
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={item.status === 'NOT TESTED' ? 'warning' : 'success'}>{item.status}</Badge>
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
