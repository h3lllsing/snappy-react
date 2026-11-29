import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** P1 sent-delivery fix + canary proof — applied, no data rewrite, Redis untouched. */
const ITEMS = [
  {
    id: 1, title: '1 — 9302 vs 9303 row-by-row (read-only)', status: 'PASS',
    evidence: '9302 (804, INBOX.Sent, uid 3): `emails.raw` **11,479,844 B bhara hua**, gz path `bodies/183c2408...gz`, gz decompressed 11,479,846, hash sha256(gz)=stored **yes**, BODYSTRUCTURE 268 ch application part. 9303 (803, INBOX, uid 1181): raw col **0**, gz path `bodies/f15ae4ff...gz`, same hash parity. `bodyLiteralDescriptor()` pehle raw col hone par gz ignore karta tha → 9302 buffered path (poora raw string + single fwrite) → timeout/partial. 34 Sent rows daemon-side: **33 OK, 1 timeout (9302)**. Purana 388-B "stub" imaplib read-timeout artifact tha — connlog me usi waqt 11.4 MB successfully written tha (UID FETCH resp_bytes 11,479,910).',
    next: '—',
  },
  {
    id: 2, title: '1b — stub kahan banta hai / kab stub bheja', status: 'PASS',
    evidence: `LazyBodyLiteral::__toString()` (`ImapProtocol.php:5974+`) khali string return karta tha jab read fail ho — caller stringify kar ke chhota literal bhej sakta tha. Stream fail par `cmdFetch()` sirf `return false` karta tha (already-announced literal ke baad) → client ko adhoori body milti thi. Ab dono jagah tagged **NO** bheja jata hai, koi stub/partial nahi.',
    next: '—',
  },
  {
    id: 3, title: '2 — APPROVED fix applied (no data rewrite)', status: 'PASS',
    evidence: '`.bak` `ImapProtocol.php.bak.20261129-072128` + git diff (40 insertions/12 deletions). Badla: descriptor ab raw col ke bawajud valid gz path prefer karta hai; stream/attachment failure par byte-only ops_event `imap.body_literal_fetch_aborted` + tagged `NO` (koi ")" ya doosra literal nahi). Tests `NoStubFetchTest` (sqlite in-memory), `Audit42CanaryStatusTest`. php -l + pint OK, **274/274 tests**. Real replay (restart ke baad): 9302 `BODY[]` **11,479,846 B, sha256 prefix `183c2408...` = stored hash** — ab theek; `BODY.PEEK[2]` abhi bhi TimeoutError, lekin ab byte-only NO event logged, stub nahi. Koi DB/gz rewrite nahi kiya.',
    next: 'Agar PEEK[2] bhi chahiye to alag task (part-range path).',
  },
  {
    id: 4, title: '3 — timeout ids 8775/8776/8784', status: 'PASS',
    evidence: 'Sab **chhoti** rows: 803 INBOX, uid 923/924/932, size 41,819 / 41,776 / 48,909 bytes. Server connlog me unke liye koi slow/error record nahi; client-side socket timeouts the (v2 script ke reconnect se mitigate). Bari mails nahi thin.',
    next: '—',
  },
  {
    id: 5, title: '4 — canary status + force (Redis untouched)', status: 'PASS',
    evidence: 'Naya read-only `alerts:canary-status`: `status=ok checked_at=2026-11-29T07:41:00+00:00 key_parity=ok window_present=yes`. `alerts:watch --force-canary` (guard bypass, row-writing nahi): `audit_canary=ok key_parity=ok`, alerts=0. **Koi Redis DEL/FLUSH nahi kiya**, koi mailbox_activity/login_audits row nahi likhi.',
    next: '—',
  },
  {
    id: 6, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 42 summary, .bak/commit, canary output, timeout analysis, reminders (2026-12-06 / 2026-12-13) likhe. Health 200, config production/roundportal. Backend commit **c94755d**. **Production GO nahi** — Gate 1 items abhi NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit42() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 42 — P1 sent fix + canary' }]} />
      <PageHeader title="AUDIT 42 — P1 sent-delivery fix + canary" subtitle="No stub literals · gz descriptor wins · tagged NO on failure · canary status/force · Redis untouched · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <strong>6 PASS · Context ~55%.</strong> 9302 ka full `BODY[]` ab 11.48 MB sha256-match. `BODY.PEEK[2]` alag part-range issue (NO logged, no stub). 274/274 tests. **Production GO nahi.**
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
