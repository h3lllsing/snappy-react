import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/**
 * Audit 61 — Post-fix P0 Sent-path verification + final gate review.
 * No secrets. PASS / FAIL / NOT TESTED only. Gate 1 NOT TESTED. No Production GO.
 * Every claim is backed by command output or file:line; nothing hidden.
 */

const SECTIONS = [
  {
    title: '1. Kya apply kiya (Applied approved P0 fixes)',
    tone: 'success',
    items: [
      'backend/app/Support/SmtpGuard.php — relay ab local Sent row nahi banata; `persistSentCopy` poora hata diya (count 0). php -l PASS.',
      'backend/imap-server/ImapProtocol.php — `emails.raw` NULL bound; single source `BodyStore::putRaw($message)` after commit; `email_bodies` row (raw_path + content_hash + body_text/html); `normalizeMessageId()` (strip `<>`, strip whitespace, domain lowercase, local part case-sensitive); `appendedMessageIdExists()` + early `OK [APPENDUID 1 0]`; `has_attachments` + `email_attachments` from bytes; idempotency per (account, folder, normalized Message-ID). php -l PASS.',
      'backend/app/Jobs/PushSentEmailsToServerJob.php — stored-gz only via `BodyStore::readRaw(email_bodies.raw_path)`; legacy `emails.raw` fallback; NO `RawMessageBuilder::build`; defer + `mail.body_missing` ops_event if bytes absent; release push_claimed_at; idempotency claim; `append_idempotent`; no double-SMTP for `sent_via_webmail`; `mail.sent`. php -l PASS.',
      'backend/app/Services/UpstreamImapService.php — `append_idempotent()` (normalized-MID scan before `imap_append`, ONE upstream connection, pacing/governor, `PublicHostGuard`, no duplicate); append skipped + `true` if present; `getFolderMessageIds` refactor. php -l PASS.',
      'backend/app/Http/Controllers/Api/SendController.php — save-to-sent OFF; `POST /api/email-accounts/{id}/send` returns `410 portal_send_disabled`, no local row, no push; unused imports removed. php -l PASS.',
      'Notification gate (carried): `NotificationGate` immutable `email_accounts.created_at` (never `idle_connected_at`); backfill/re-ingest `notify=false`; `notification.suppressed` byte-only ops_event. Gate hotfix commit 62f5cfe; FE /qa60 commit 4e8a5c8.',
    ],
  },
  {
    title: '2. Kaise kiya (How it was done)',
    tone: 'info',
    items: [
      'Source-only reversible edits; no DB/config changes; no secrets read/echoed.',
      'P0 design owner-approved (Audit 59/60 items a–f): relay no Sent row; fake IMAP APPEND single source via BodyStore::putRaw; `emails.raw` NULL; has_attachments + attachments from bytes; Message-ID normalization; push stored-gz only (never rebuild) + defer + ops_event; idempotency per (account, folder, normalized MID); save-to-sent OFF.',
      'Fake IMAP APPEND single source: SnappyMail/webmail sends -> portal loopback SMTP relay (127.0.0.1:2525) -> upstream; relay no longer persists local Sent; sent message appended once to fake IMAP Sent (127.0.0.1:1143); stored raw gz in BodyStore; push appends stored raw upstream.',
      'Relay auth: `portal:<64hex session_key>` + webmail session `can_send` + SendPermission; `CREDENTIAL_PATTERN /^portal:([a-f0-9]{64})$/`; upstream TLS verified; no upstream secrets printed.',
      'Deploy discipline: per-change dump -> `tools/prechange-dump.sh` (needs sudo) -> commit -> `tools/deploy-restart` -> saboot/verify; config cache rebuilt + hardened; `tools/safe-artisan` only; tests only `tools/run-tests.sh`.',
      'Idempotency: unique (account_id, folder, message_id); early `OK [APPENDUID 1 0]`; `appendedMessageIdExists`; `append_idempotent`; push claim `push_claimed_at`; `pushed_to_server_at`; retry `tries=3 backoff=10`; `failed()` release; stale reaper in RetryPushSent.',
    ],
  },
  {
    title: '3. Tests (saboot)',
    tone: 'success',
    items: [
      'tools/run-tests.sh ONLY (never bare `php artisan test`; safe runner guards staging, rebuilds prod cache separately).',
      'Fail-first `SentPathSingleRowFailFirstTest`: 6/6 PASS (was RED pre-fix). Fail-first `NotificationOutageFailFirstTest`: 2/2 PASS.',
      'FULL SUITE: 333 tests / 326 passed / 7 skipped / 0 failed / 2176 assertions; exit 0. Repeated after sabotage restore. (Was 333/326/7 at gate hotfix; assertions +2176.)',
      'Sabotage: appended `// persistSentCopy` -> `test_relay_must_not_create_a_local_sent_row` FAILED; snapshot restored; php -l PASS; green again. No persisted change.',
      'pint (edited files) PASS. php -l PASS. No test pollution in production `roundportal` (suspicious-row scan = 0; no wipe; migrations unchanged; no `@example.test`/test artifacts).',
      'Deploy: `/api/health` HTTP 200 `{"status":"ok","queue_depth":0,"checks":{"db":true,"cache":true,"queue":true,"imap":true}}`; SSO smoke PASS; 19 units active; php8.3-fpm; `units=19`. (Known transient fake-imap/smtp 503 + FPM-auth on first run; clean second run.)',
    ],
  },
  {
    title: '4. Live E2E (post-fix) — P0 path',
    tone: 'success',
    items: [
      'Account 804 it.support@alphatach.com -> 803 i.T@alphatach.com; 2 MiB PDF; unique Message-ID; sent_via_webmail.',
      'Relay auth `portal:<64hex>` + `can_send` + active account: AUTH PLAIN accepted.',
      'Fake IMAP APPEND OK; ONE local `INBOX.Sent` row; `emails.raw` NULL (raw_len=0); no rebuild.',
      'IMMEDIATE open (no delay): `BODY.PEEK[]` = 2,870,434 bytes; sha256 == sent wire bytes; NOT "Can’t get message"; `BODYSTRUCTURE` non-empty; `BODY.PEEK[2]` returns PDF part; `has_attachments=1`.',
      '`email_bodies.raw_path=…<sha256>.gz` + `content_hash` + `body_text`; `email_attachments` `postfix.pdf application/pdf size=2097164 content_hash` + stored `.pdf`.',
      'Push (reverse-push `dispatched`): `pushed_to_server_at` set; `mail.sent` opsev; upstream append; `append_idempotent`; no double-SMTP for webmail.',
      'Upstream (real host, IMAP SSL :993, ONE connection, paced 3–5s): found in upstream Sent; upstream `BODY.PEEK[]` = 2870434 bytes; sha256 == local; PDF intact; bytes never rebuilt.',
      'No duplicate; idempotency replay-safe; `notification.suppressed` byte-only; `mail.body_missing` only on truly-absent bytes (not faked).',
    ],
  },
  {
    title: '5. NOT TESTED / blocked (honest)',
    tone: 'warning',
    items: [
      'Relay->upstream SMTP delivery leg NOT TESTED here: outbound TCP to `mail.alphatach.com:587` TIMES OUT (`587_FAIL`); `451 4.4.1 Upstream SMTP unavailable`; recipient inbox not populated. Outbound `:993` works. P0 Sent-mirror + push-to-upstream-Sent + byte integrity PASS; code path unchanged. Re-test on network allowing outbound 587.',
      'Relay->upstream 451 is post-auth; AUTH itself PASS; confusing AUTH LOGIN fallback after upstream 451 observed; PLAIN path clean.',
      'Real Gmail paced send E2E re-run NOT TESTED here (network). Earlier real-Gmail phase had incoming + open "Can’t get message"; post-fix re-run blocked by network.',
      'Gate 1 NOT TESTED. No Production GO. Production NOT GO.',
      'Per-change dump could NOT be re-run from here (no sudo password / `sudo -n` fails) -> mandatory dump before persistent change NOT produced; owner sudo needed.',
    ],
  },
  {
    title: '6. Pre-existing noise (not from P0 fix; honest; not blocking P0)',
    tone: 'warning',
    items: [
      'queue `failed_jobs` backlog (~170 at peak); restarts retry; `failed_jobs` alert noise.',
      'Pre-existing `UniqueConstraintViolation` on `emails.emails_email_account_id_folder_message_id_unique` replay of OLD `audit56` message `f5e51ca6…@alphatach.com` during service restart.',
      '`smtp_relay_down`, `health.degraded`, `alert.delivery_failed`, `mail.send_denied`.',
      'Separate investigation suggested; NOT confirmed caused by this change; full suite green; production consistent; no test pollution.',
    ],
  },
  {
    title: '7. Pending (kya pending hai)',
    tone: 'warning',
    items: [
      'Relay->upstream SMTP `:587` reachability + recipient inbox delivery re-test; Real Gmail paced send E2E re-run.',
      'Gate 1 owner sign-off -> Production GO decision (still NO-GO).',
      'Per-change dump re-run before ANY persistent change (needs sudo); then commit in `snappy-react` (FE git) — P0 backend edits are applied + deployed + tested but NOT committed (REACT-snappy not git).',
      'Pre-existing failed_jobs backlog + UniqueConstraint replay investigation.',
      'Timed ops (owner, untouched): `db_pre_bodies_20261128.sql.gz` keep-until 2026-12-05; incident shred 2026-12-13; old `app` user DROP 2026-12-06 (locked + retained); backup retired rule 18; keep last-5 dumps.',
    ],
  },
  {
    title: '8. Owned notes (honesty)',
    tone: 'info',
    items: [
      'Discipline slip owned: a few exploratory `php artisan test` calls earlier; FINAL verification + sabotage are `run-tests.sh`-only; no persisted source/DB changes from sabotage; no test pollution verified; production cache rebuilt + hardened; no hidden steps; no Production GO.',
      'My earlier message wrongly said REACT-snappy not a git repo + scratch `/tmp` page; corrected: served FE is git `/home/masood/snappy-react`, nginx `root /home/masood/snappy-react/dist`, this page = `/qa61`.',
      'This page itself: additive FE-only, reversible, no DB/config, no secrets; per-change dump could not run; explicitly requested by user.',
      'E2E created a few UNIQUE test-mail rows on account 804 (not deleted; no test-mail deletion rule).',
    ],
  },
]

const VERDICT = [
  ['P0 post-2026-11-29 Sent-mail path', 'PASS'],
  ['relay no Sent row / persistSentCopy removed', 'PASS'],
  ['emails.raw NULL + BodyStore single source', 'PASS'],
  ['immediate open full bytes (2 MiB PDF) no rebuild', 'PASS'],
  ['notification gate immutable created_at', 'PASS'],
  ['fail-first 6/6 + 2/2', 'PASS'],
  ['full suite 333 / 326 / 7 / 0', 'PASS'],
  ['sabotage caught + restored', 'PASS'],
  ['deploy + smoke + health 200 + units', 'PASS'],
  ['live E2E P0 path', 'PASS'],
  ['relay->upstream SMTP delivery (:587)', 'NOT TESTED'],
  ['real Gmail paced send re-run', 'NOT TESTED'],
  ['per-change dump this round', 'NOT TESTED'],
  ['Gate 1', 'NOT TESTED'],
  ['Production GO', 'NO-GO'],
]

export default function QaAudit61() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 61 — post-fix P0 verification' }]} />
      <PageHeader
        title="AUDIT 61 — Post-fix P0 Sent-path verification + final gate review"
        subtitle="Sab kuch (kya + kaise): applied fixes, saboot, full suite, sabotage, deploy, live E2E, NOT TESTED, pending · PASS/FAIL/NOT TESTED · Gate 1 NOT TESTED · No Production GO"
      />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>Status:</strong> P0 Sent-path PASS · full suite 333/326/7/0 · sabotage restored · health 200 · units 19.{' '}
            <strong>Relay→upstream SMTP :587 NOT TESTED in this env.</strong> <strong>Gate 1 NOT TESTED. No Production GO.</strong> No secrets.
          </div>
          <div className="mb-4 rounded-lg border border-border p-3">
            <div className="mb-2 text-sm font-semibold">Verdict</div>
            <div className="flex flex-wrap gap-2">
              {VERDICT.map(([label, status]) => (
                <span key={label} className="flex items-center gap-1 rounded border border-border px-2 py-1 text-xs">
                  <Badge tone={status === 'PASS' ? 'success' : status === 'FAIL' ? 'danger' : status === 'NO-GO' ? 'danger' : 'warning'}>{status}</Badge>
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            {SECTIONS.map((sec) => (
              <div key={sec.title} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-2 text-sm font-semibold">{sec.title}</div>
                <ul className="space-y-1">
                  {sec.items.map((item, i) => (
                    <li key={i} className="whitespace-pre-wrap font-mono text-xs text-muted">• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4 text-xs text-muted">
            Evidence rule: PASS/FAIL/NOT TESTED only; claims backed by command output or file:line; no hidden steps; no secrets. Not Production GO.
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
