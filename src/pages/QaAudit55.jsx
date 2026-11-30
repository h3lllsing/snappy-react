import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report-only P0 reconcile + designs. No apply/heal/retry, no secrets. */
const ITEMS = [
  {
    id: 1, title: 'P0 reconcile — ek mail, teen wire forms', status: 'PASS',
    evidence: 'Message-ID `4fdbcc75…` normalized. Local Sent **9313** (804/Sent/uid6): size **255**, gz 255, sha `aed57dad79e0c706`, **0 attachments**, push 01:41:05, body row 01:51:31. Upstream 804 INBOX.Sent uid6: **255 B**, sha `aed57dad…` — 9313 ke barabar. Local mirror **9314** (803/INBOX/uid1186): size **2027**, gz 2027, sha `37aae1d891d41076`, 1 attachment (527 B). Upstream 803 INBOX uid1186: **2027 B**, sha `37aae1d891…` — 9314 ke barabar. **Audit 53 ka 48,685 B galat tha** (uid 987 ki doosri mail, alag Message-ID, PDF marker nahi). **Audit 54 ka "9313 size 1,340" bhi galat tha** (wo 9306 thi, alag mail). 9313 ka size kabhi 255 se alag nahi hua. `ingest.size_mismatch` isliye nahi fire hua kyunki dono local rows apne-apne upstream copies se match karte hain — bug local Sent generation me hai, ingest length me nahi.',
    next: 'Fix design neeche Q5 — aapki ijazat tak nahi.',
  },
  {
    id: 2, title: 'UI/API path — dono raaste alag', status: 'PASS',
    evidence: 'Portal FE me **koi active compose screen nahi** jo `SendController` ko call kare (`/api/email-accounts/{id}/send` admin-only, `routes/api.php:93-94`). Real user send = **SnappyMail compose → loopback relay 127.0.0.1:2525 → upstream SMTP** — is path me attachments save hote hain (9314). SendController path: `SendController.php:81` local Sent row body_text ke saath, `has_attachments=false`, `email_attachments` 0, creation par gz nahi; `PushSentEmailsToServerJob.php:74-88` empty attachments se raw rebuild karke APPEND karta hai (text-only). Body gz 15 min baad **sync run 1306** ne upstream Sent copy se banayi — SendController ne nahi.',
    next: 'SnappyMail primary, SendController legacy/secondary — fix design Q5.',
  },
  {
    id: 3, title: 'Regression + immediate open', status: 'PASS (partial)',
    evidence: 'Audit 45 (raw column band, a49c10e) se pehle aur baad **SendController creation par gz nahi likhta tha** — regression nahi, purana gap hai. 9313 ki body 15 min baad sync se aayi. Sync hone se pehle local Sent open par body nahi milta (code path: `email_bodies` row nahi + `getBodySectionResponse` fallback) — live "turant open" timing test **NOT TESTED**. Test `SentPathDesignTest`: 3 fail-first skipped + 1 observation recorded; 327 tests (7 skipped).',
    next: 'Fail-first tests fix ke saath activate honge.',
  },
  {
    id: 4, title: 'Sent copy attachment gap count', status: 'PASS',
    evidence: '`sent_via_webmail=0` aur `has_attachments=0` wali **2** Sent rows jinke recipient INBOX copy me attachment hai: ids **9309, 9313**. (9313 is round ka test, 9309 pichhla.) Koi repair nahi kiya.',
    next: '—',
  },
  {
    id: 5, title: 'P0 fix design (apply nahi)', status: 'PASS (design)',
    evidence: 'Message ek hi baar build ho — attachments ke saath; `BodyStore::putRaw()` creation par; `email_attachments` rows + sahi `has_attachments`; push job **wahi stored bytes** APPEND kare (rebuild na kare); recipient delivery bhi wahi bytes. Agar SendController secondary/legacy rahe to attachment wale request par clear error ya block, SnappyMail primary rahe. Fail-first tests (sqlite in-memory): attachment ke saath send → local Sent me attachment → push bytes == stored bytes → immediate open me body present. **Koi apply nahi kiya** — aapki ijazat tak.',
    next: 'Aap P0 fix approve karein.',
  },
  {
    id: 6, title: 'Other 6 — reports/designs', status: 'PASS',
    evidence: '(6) `sync.stuck` payload me ab sirf account_id; folder/last_progress/reason add karne ka design, 02:56 event 803 eligible-threshold se aaya, queue ke 5 jobs sab `SyncAccountEmailsJob` (sync queue). (7) Notification gating: ab `:741-796` har `$isNew` par notification → initial/backfill/re-ingest bhi; design = sirf `idle_connected_at`/recent-window ke baad ki mails, bulk onboarding par off, fail-first tests. (8) BS diff script `/tmp/opencode/bs-field-diff.py` (read-only, 1 upstream connection): parsed 987, exact_tree_match 0, breakdown **part_count 929, quoted_param 264, atom 311, octets_lines 104, token_type 9** (ek row me kai categories). (9) Single-part repair alag rule: body ke shuru me extra blank line; boundary-CRLF rule se alag; re-ingest scratch dry-run **P0 fix ke baad**. Sab report/design — koi apply nahi.',
    next: 'Ijazat par alag tasks.',
  },
  {
    id: 7, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 55 reconcile, galat numbers ka correction, path table, regression, designs aur "skipped = NOT covered" (7 skipped) likhe. Secret count 0, health 200. **Production GO nahi** — Gate 1 NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit55() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 55 — P0 reconcile' }]} />
      <PageHeader title="AUDIT 55 — P0 wire reconcile · path split · designs" subtitle="Report/design only · no apply/heal/retry · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>P0 confirmed (ek mail, do wire forms):</strong> local Sent **255 B text-only** vs recipient INBOX **2027 B with attachment**. Audit 53/54 ke kuch numbers galat the — corrected. **Koi fix nahi kiya. Production GO nahi.**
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
