import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Ground truth + raw-disable applied + theme report/design. No secrets, no heal. */
const ITEMS = [
  {
    id: 1, title: 'A1 — upstream vs daemon (read-only)', status: 'PASS (partial)',
    evidence: '50 real upstream UIDs (803/804): 25 attachment, 33 quoted-printable, 25 base64, 1 inline; **message/rfc822 aur nested multipart is sample me nahi mile**. Daemon full `BODY[]` **30/30 sha256 match**. Parts 15/15: `BODYSTRUCTURE` match, `PEEK[1]` match, `PEEK[2]` match; **`1.MIME` 15/15 DIFF** — daemon apne MIME header tags/order se banata hai, upstream se byte-identical nahi (content nahi).',
    next: '1.MIME parity chahiye to alag task.',
  },
  {
    id: 2, title: 'A2 — sqlite fixtures matrix', status: 'PASS',
    evidence: '9/9 parser fixtures OK: nested `multipart/mixed` + `alternative`, `message/rfc822`, inline `cid:` image, 3+ attachments, 7bit/8bit/QP/base64, special-char boundary (`a+b/c=?`), boundary text body me, single-part, folded MIME headers.连同 fallback path ke unit tests (`PartPathRawColumnTest`, `NoStubFetchTest`) suite me hain. Koi failure nahi.',
    next: '—',
  },
  {
    id: 3, title: 'B — size report (apply nahi)', status: 'PASS',
    evidence: 'Puri DB: **1,033 rows** `emails.size = gz_decompressed − 2`, 2 rows barabar. 2 bytes CRLF normalization se — size field normalized form se aaya, gz stored bytes me CRLF zyada. RFC 3501 ke mutabiq `RFC822.SIZE` = literal ki asli lambai → **gz length authoritative**. Fix design: ingest me `size = strlen(stored bytes)`, resumable backfill (pehle DB dump), daemon size column/gz se mel. **Apply nahi kiya**.',
    next: 'Ijazat par alag task.',
  },
  {
    id: 4, title: 'C — RAW COLUMN APPROVED + applied', status: 'PASS',
    evidence: 'DB dump `db_pre_audit45_rawdisable_20261129-085206.sql.gz`, .bak + git diff (4 files, −28/+3), commits **d61e561** + **8ec922a**. Ingest me `emails.raw` likhna band (SendController, SmtpGuard, UpstreamImapService, SyncAccountEmailsJob) — temporary arrays me computation rahe par DB write nahi. Naya resumable `emails:clear-verified-raw` command: sirf verified `sha256(gz)==content_hash` rows ka raw=NULL. Real: raw before **1 row / 10.95 MB** (9302) → command `scanned=1 cleared=1` → **0 rows / 0 bytes** (baad me 9306 bhi clear hua). 9302 replay ke baad bhi: `BODY[]` 211.5 ms / 11,479,846 B / sha256 183c2408 (stored hash), `PEEK[2]` 593 ms → decode 8,388,608 B → sha256 **433c16c5…d53c match**. Tests **282/282**. Naya Sent test mail 804→803 chhoti PDF ke saath relay se bheji gayi; upstream 803 INBOX me 1 copy, local mirror me abhi nahi (koi extra sync force nahi kiya).',
    next: 'Browser me attachment download verify karein.',
  },
  {
    id: 5, title: 'D — theme report/design (NO config change)', status: 'PASS',
    evidence: '23 themes ki poori list (A, BlackWood, Blurred, BlurredDark, Clear, DarkShine, Default, Linen, Love, LoveDark, Magnetic, **NextcloudV25+**, NightShine, Snow, SnowDarkV1, Squares, SquaresDark, Stripes, StripesDark, Wood, Xv + example.css). NextcloudV25+ me `styles.css` 69,949 B, **66 CSS vars**, **1 `prefers-color-scheme` block** → dark mode khud OS follow karta hai. Direct static CSS dono 200 (`NextcloudV25+/styles.css` 69,949 B vs Default 1,460 B); `?/Css/…` shape se body empty (SnappyMail compile inline karta hai `Service.php:213`). `+` URL me raw bhi 200 aur `%2B` bhi 200 — dono theek load hote hain;确切 parse `Themes.php:126-127` se hota hai. `allow_themes=Off` sirf settings-screen capability chhupata hai (`Actions.php:871`), **saved per-user theme override hoti rehti hai**. Options: (a) theme ka prefers-color-scheme (minimal), (b) portal-theme plugin postMessage/cookie se dark override (custom CSS `data/_data_/_default_/plugins/`, update-safe), (c) do alag themes (user toggle). Portal FE design: localStorage+cookie `portal_theme` (auto/light/dark), head inline script se FOUC avoid. Rollout: application.ini .bak → theme/allow_themes change → hard-refresh verify → rollback ek line; alag deploy (Sent/part fix ke saath nahi); FE alag build dir + symlink swap. **Koi config/file change nahi kiya.**',
    next: 'Aapka "agla step" — tabhi theme implement.',
  },
  {
    id: 6, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 45 summary, raw-disable verification, theme design, reminders. Secret count 0. **Production GO nahi** — Gate 1 six items abhi NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit45() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 45 — ground truth + raw-disable' }]} />
      <PageHeader title="AUDIT 45 — part ground truth · raw column disabled · theme report" subtitle="Upstream vs daemon · sqlite fixtures · raw 0 bytes · theme design only · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>5 PASS · 1 PASS (partial: 1.MIME diff) · Context ~55%.</strong> Raw column ab 0 bytes, 282 tests, 1035 integrity pehle hi 0 fail. Theme sirf design — "agla step" ka intezaar. **Production GO nahi.**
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
