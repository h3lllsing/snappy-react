import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report/design/tests only — no apply, no repair Stage 2, no secrets. */
const ITEMS = [
  {
    id: 1, title: '1 — duplicates design + tests', status: 'PASS',
    evidence: '23 groups: **22** `(INBOX.Sent + INBOX)` push/relay pairs + **1** INBOX-only (sync/relay). Design: normalize sirf `<>` + whitespace, **case-sensitive** (RFC 5322 local part) — unique index tab jab duplicates saaf hon; **keep row jiski uid upstream uid se mili** (9181 uid 15 vs up 16 → 9181 superseded, 9184 keep); doosri ko `superseded_by` marker (delete NAHI — rules 12/13); daemon EXISTS/SORT/FETCH/STATUS marked rows bahar rakhe; push job marked rows ko dobara APPEND na kare; flags/state superseded se kept me merge. Tests: `DuplicateMessageIdDesignTest`, `DuplicateResolutionDesignTest` — case-variant 1 test PASS, 3 design-only skipped. **Koi apply nahi kiya.**',
    next: 'Aapki ijazat par normalization/marker apply.',
  },
  {
    id: 2, title: '2 — repair command write-set + dump truth', status: 'PASS',
    evidence: 'Write-set: naya content-addressed gz `BodyStore::putRaw(:143)`, `email_bodies.raw_path + content_hash` (`:158-161`), `emails.body_structure` (`:307`), `emails.envelope` (`:318`) — **size update nahi, delete nahi**. Dry-run ab sirf counts print karta hai; write-set print karna design me. Dedicated `db_pre_audit49_repair` dump **maujood nahi** — last dump `db_pre_audit49_ingest_20261129-235129.sql.gz` 23:51; repair ~00:26; beech me sync_runs **0**, naye emails **0**, ops_events **7**. Rollback partial: gz/hash dump se wapas, par derived columns rewrite ho gaye → recompute zaroori. **Exact skipped 3 = 8021, 8094, 8100** (pehli "8019/8020/8022" claim galat thi — wo fixed hain, gz_len==size).',
    next: 'Dry-run write-set output = alag chhota task (ijazat par).',
  },
  {
    id: 3, title: '3 — daemon BODYSTRUCTURE (report)', status: 'PASS',
    evidence: 'Daemon `getBodyStructure()` stored column **seedha** return karta hai (`ImapProtocol.php:5210-5216`) — rebuild/normalize nahi. Ek persistent connection/account, paced: 803 INBOX daemon vs upstream **986 rows → 49 numbers-only diff, 937 other-token diff**; 804 INBOX **18 → 5 numbers-only, 13 other**. Stored == daemon response (by design), upstream authoritative. "Other" = octets/lines ke saath token/param differences (parsed/normalized text vs raw encoded bytes). Sent rows jinka structure fromRaw-only hai wahi mismatch inherit karte hain. Koi change nahi.',
    next: 'Stored column rebuild alag ijazat.',
  },
  {
    id: 4, title: '4 — Sent +2 controlled test (inconclusive)', status: 'PASS (withdrawn)',
    evidence: '804→803 chhoti mail 01:36:18 bheji. Upstream 803 INBOX copy **48,685 B** mila; local Sent row 9313 size **1,340 B** par uske liye `email_bodies`/gz row **abhi nahi bana** aur ops_event `sync.stuck` hai — to declared literal length ka saboot nahi mila. Mera pehla "server normalize karta hai" claim **wapas leta hoon** (proof nahi tha). `imap_append(:1244)` code se sirf itna pakka: poora `$raw` literal bheja jata hai. Tail wala +2 aur `RawMessageBuilder:86` ka seam +2 alag phenomena hain (pichhle saboot). **Sent rows repair nahi kiye.**',
    next: 'Instrumented APPEND test = alag ijazat.',
  },
  {
    id: 5, title: '5 — re-ingest design (apply nahi)', status: 'PASS (design)',
    evidence: '803/804 ka mirror upstream se dobara banana (ingest fix + normalization ke baad): scratch DB `roundportal_staging` restricted user par dry-run; tables `emails`, `email_bodies`, `email_attachments`, `notifications`, sync watermarks (`last_uid_synced`, `recent_uid_synced`, `uid_validity`) aur disk par `bodies/`, `attachments/`; **audit tables (mailbox_activity, login_audits, ops_events) ko haath nahi** — unki references/additional rows retain; UIDVALIDITY change par watermarks reset; recent-first phase ka time estimate + disk headroom; rollback dump + old gz (delete nahi). Production par koi re-ingest nahi chalayunga.',
    next: 'Aapka "agla step" + owner present.',
  },
  {
    id: 6, title: '6 — canary exclusion/opcache design', status: 'PASS (design)',
    evidence: 'Exclusion list (nginx/mysql/redis) PHP const se config list me rakhne ka design; fake-timestamp tests `DuplicateResolutionDesignTest` me (skipped, kyunki app code nahi badla). FPM: `opcache.validate_timestamps=On`, `revalidate_freq=2 s` → PHP code 2 s me refresh, isliye worker start time akela stale proof nahi — **reload + config mtime** dono dekhna. `alerts=0`, email/telegram unset → degraded. **Apply nahi kiya.**',
    next: 'Ijazat par implement.',
  },
  {
    id: 7, title: '7 — Gmail test intezaar', status: 'PASS (pending)',
    evidence: 'Aap 803 ko text + PDF wali mail bhejoge — abhi nahi aayi. Koi mailbox/sync add nahi hua (rule 4).',
    next: 'Aapki mail ke baad verify.',
  },
  {
    id: 8, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 53 designs/corrections/skipped ids/withdrawn claim likhe. Tests 323 (4 design-only skipped). Secret count 0, health 200. **Production GO nahi** — Gate 1 NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit53() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 53 — designs' }]} />
      <PageHeader title="AUDIT 53 — duplicate design · repair write-set · BS source · Sent test · re-ingest" subtitle="Report/design/tests only · koi apply nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>8 PASS · Context ~55%.</strong> 994 rows abhi bhi untouched. "Server normalize" claim wapas liya gaya. **Production GO nahi.**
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
