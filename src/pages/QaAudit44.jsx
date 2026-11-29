import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** APPROVED part-path fix + report/design. No heal/rewrite, no secrets. */
const ITEMS = [
  {
    id: 1, title: 'APPROVED — part path fix (P1 CLOSED)', status: 'PASS',
    evidence: 'DB dump `db_pre_audit44_partfix_20261129-081207.sql.gz`, `.bak` + git diff (349+/34-), commit **f162ded**. Root cause: `partIndex()` 9302 ke liye **khali** tha — MimeParser ka root-body byte-match fail tha aur gz entity me boundary segments nahi mile → `BODY[2] {0}` + tagged NO. Fix: jab structure/parser index khali ho, MimeParser ke child MIME header/body ko raw me `strpos` se locate karke exact ranges banate hain, phir gz se chunked stream. Real replay: `BODYSTRUCTURE` 47.9 ms, `BODY.PEEK[1]` 44 B ("Audit16 lazy"), **`BODY.PEEK[2]` 11,479,192 B / 141 ms** → base64 decode **8,388,608 B** → sha256 **433c16c5…d53c = original 8 MiB attachment (MATCH)**. SnappyMail sequence (BODYSTRUCTURE→PEEK[1]→PEEK[2]) total **720.9 ms**. Tests **278/278**. 34/34 Sent rows full BODY[] match. Integrity v2 (concurrent=0): ok {803:1014, 804:21} = **1035/1035**, 0 timeout, 0 mismatch. Health OK. Koi heal/rewrite nahi kiya.',
    next: 'Browser me attachment download aap verify karein.',
  },
  {
    id: 2, title: 'REPORT 2 — raw column branches + ingest', status: 'PASS',
    evidence: 'Raw-col branches: `SendController.php:96,105`, `SmtpGuard.php:963`, `UpstreamImapService.php:521,663,1343,1379`, `ScaleSeed.php:158,243`, `EmailsBackfillBodyStructure.php:47-71`, `EmailsBackfillBodies.php:30-131`, `Email.php:27` (fillable). Ingest jo raw bharte hain: SendController (Sent APPEND), SmtpGuard push, SyncAccountEmailsJob (via UpstreamImap), ScaleSeed test data. Counts: **sirf 1 row** (9302) me raw non-empty (~10.9 MB), 1034 rows me raw khali; gz 1035 me maujood. Folder/source: 9302 = INBOX.Sent, `sent_via_webmail=1`. Design (apply nahi): ingest me raw column band karo (serve gz se), aur maujooda rows par verified `sha256(gz)==content_hash` hone par raw=NULL resumable backfill, pehle DB dump.',
    next: 'Ijazat par alag task.',
  },
  {
    id: 3, title: 'REPORT 3 — size vs gz (2-byte gap)', status: 'PASS',
    evidence: 'Puri DB me **1,033 rows** ka `emails.size = gz_decompressed - 2`, sirf **2 rows** me exact barabar. Example 9302: size 11,479,844 vs gz 11,479,846 (−2). Ye 2 bytes CRLF normalization se aate hain (parser stored raw me CRLF preserve karta hai, size field normalize ki hui form se aaya tha). RFC 3501: `RFC822.SIZE` literal ki asli lambai ke barabar hona chahiye → **gz decompressed length authoritative** hai. Fix design (apply nahi): ingest me `size = strlen(stored bytes)`, aur resumable backfill verified gz length se. Koi change nahi kiya.',
    next: 'Ijazat par alag task.',
  },
  {
    id: 4, title: 'REPORT 4 — canary freshness', status: 'PASS',
    evidence: '`alerts:canary-status` (bina --force): `status=ok checked_at=2026-11-29T08:09:58+00:00 key_parity=ok window_present=yes` — pichle ~10 min ke andar, scheduler `alerts:watch` everyMinute (`routes/console.php:22`) chal raha hai. Koi wajah nahi mili "scheduler nahi chalta" ki; pehle wali line na aane ki wajah 5-min window guard thi, ab stored result taza hai.',
    next: '—',
  },
  {
    id: 5, title: 'REPORT 5 — 9302 final root-cause note', status: 'PASS',
    evidence: 'Ek hi jagah final note: connlog 07:02:31 aur 07:54:34 me server ne UID 3 ka `resp_bytes=11,479,910` likha (poora literal); client ne 388 B tab padhe jab imaplib ne socket read timeout par adhoora buffer return kiya — **server ne kabhi 388-B stub nahi bheja**. Purana "match=yes" tha DB/gz hash compare (sha256(gz)==stored hash), "388 stub" client artifact, "ab imaplib artifact" wahi confirm. Ab part-range fix ke baad real replay se 8 MiB attachment sha256 original se match — problem band. Koi data rewrite/heal nahi kiya.',
    next: '—',
  },
  {
    id: 6, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 44 summary (fix, reports, designs, reminders), secret count 0. **Production GO nahi** — Gate 1 six items abhi NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit44() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 44 — P1 part path fix' }]} />
      <PageHeader title="AUDIT 44 — P1 Sent attachment path CLOSED" subtitle="PEEK[2] sha256 match · 1035/1035 integrity · raw/size reports · canary fresh · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <strong>6 PASS · Context ~55%.</strong> 9302 ka 8 MiB attachment ab SnappyMail path par 720.9 ms me sha256-match. 1035/1035 integrity, 278 tests. Report/design items apply nahi kiye. **Production GO nahi.**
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
