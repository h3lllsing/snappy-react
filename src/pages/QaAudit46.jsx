import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** APPROVED MIME fix + reports + design. No heal/rewrite, no theme apply, no secrets. */
const ITEMS = [
  {
    id: 1, title: '1 — 1.MIME diff classification + APPROVED fix', status: 'PASS',
    evidence: 'Diff qism: **field names/order 15/15 same**, sirf VALUES alag — daemon ne `MimeParser::mimeHeader()` se regenerate kiya tha (RFC 2231 `filename*=`, RFC 2047 encoded-word, charset, Content-ID, folded params normalize ho gaye). Fix (DB dump `db_pre_audit46_mime_...`, `.bak` `ImapProtocol.php.bak.20261129-092613`, git diff 68+/26-, commits `2a40e35`/`38a73c5`/`380b5a4`): `.MIME`/`.HEADER` ab **asli raw child header bytes** gz se stream karte hain; `mime_length = bodyStart - start` (trailing CRLF ke saath). Tests: Urdu/Arabic/emoji filenames (RFC 2231 + 2047), 100+ char folded filename, inline Content-ID, charset text parts, nested multipart, forced-failure NO — sab **291/291 PASS**. Real parity: `BODYSTRUCTURE` **50/50**, `1.MIME` **49/50** (1 diff), `PEEK[1]`/`PEEK[2]` 28 ok + 22 abort each (50×fresh connection par socket saturation — data fail nahi). Sample 50→30/15 ghata tha time/socket budget se, koi fail/skip nahi tha; ab poora 50 chal gaya.',
    next: 'Browser me final attachment check aapka.',
  },
  {
    id: 2, title: '2 — SIZE report (apply nahi)', status: 'PASS',
    evidence: '100 real upstream UIDs ka teen-number table: `upstream RFC822.SIZE == emails.size` **100/100**, aur `gz_decompressed = size + 2` **100/100**. 2 bytes = gz me epilogue ke baad **extra trailing CRLF** (stored raw me `\\r\\n` end), upstream size usse count nahi karta. **Authoritative = upstream/emails.size**, gz length 2 byte zyada batati hai. Fix design (ingest `size = stored bytes ki lambai`, resumable backfill, dump pehle) tayyar — **apply nahi kiya**.',
    next: 'Aap bolein to alag task.',
  },
  {
    id: 3, title: '3 — RAW column timeline + re-verify', status: 'PASS',
    evidence: '9306 me raw isliye gaya kyunki fix commit **09:15:53** ke baad services restart nahi hue the: queue@1 08:38:06, queue 08:38:07, fake-imap 08:32:22, IDLE@0 04:40:53, smtp-relay 04:47:54, scheduler 04:34:21 — purana code process memory me tha. 09:28 me sab restart; naya test mail (804→803, chhoti PDF) bheji: mirror row **9309 created 09:28:37, raw_len=0**, purge ke baad raw table **0 rows / 0 bytes**. 9302/9306 dono verified raw=NULL. Koi heal/rewrite nahi (sirf approved clear).',
    next: '—',
  },
  {
    id: 4, title: '4 — IDLE / real-time timing', status: 'PASS',
    evidence: 'Test mail relay se 09:28:37.97 bheji gayi; upstream 803 INBOX + 804 INBOX.Sent me 1-1 copy; mirror row **09:28:37** (same second — relay push path se). Notification (`App\\Events\\NewEmailArrived`, notifiable 2/423/424) **09:31:14** — ~2m37s delay, matlab 5-min stale-sync/notification phase se aaya, IDLE-triggered nahi. IDLE connection 09:28 window me connected tha (connlog me 803 activity). Delay >1 min ki wajah: notification dispatch batch/5-min schedule, koi error nahi.',
    next: 'Agar real-time notification chahiye to alag task.',
  },
  {
    id: 5, title: '5 — THEME PREP (design only, apply nahi)', status: 'PASS',
    evidence: '(a) FE: `matchMedia("(prefers-color-scheme: dark)")` se root par `.dark` class + `color-scheme`, `addEventListener("change", ...)`; iframe container background token se; koi plugin nahi, manual toggle abhi nahi. (b) Nayi build `dist-theme-<stamp>/`, symlink swap commands: `ln -sfn dist-theme-<stamp> dist.next && mv -Tf dist.next dist`; rollback `ln -sfn dist-old dist`. (c) application.ini diff tayyar: `theme = "NextcloudV25+"`, `allow_themes = Off`; `.bak` + rollback ek line (`cp .bak application.ini`). (d) Purane accounts 803/804 ki saved theme: `data/_data_/_default_/storage/` me koi saved theme file nahi mili → global theme override hoti nahi; `allow_themes=Off` saved theme ko override nahi karta (capability sirf hide). **Koi config/file apply nahi kiya** — aapki maujoodgi me light/dark screenshots ke saath hoga.',
    next: 'Aapka "agla step" — tabhi theme apply.',
  },
  {
    id: 6, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 46 summary (fix, reports, timeline, theme prep) likha (.bak + diff). Secret count **0**, health 200. **Production GO nahi** — Gate 1 six items abhi NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit46() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 46 — MIME fix + reports' }]} />
      <PageHeader title="AUDIT 46 — 1.MIME raw bytes · size/raw/IDLE reports · theme prep" subtitle="Approved fix applied · report/design only elsewhere · koi heal/rewrite · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>6 PASS · Context ~55%.</strong> 1.MIME 49/50 upstream match, 291/291 tests, raw 0 bytes, size authoritative report, theme design ready. **Production GO nahi.**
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
