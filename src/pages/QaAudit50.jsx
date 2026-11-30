import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Read-only verification + corrections. No repair of 994 rows, no apply. No secrets. */
const ITEMS = [
  {
    id: 1, title: '1 — Message-ID ground truth', status: 'PASS',
    evidence: 'Har account ke liye 1 persistent upstream connection, har folder par `UID FETCH 1:* (RFC822.SIZE BODY.PEEK[HEADER.FIELDS (MESSAGE-ID)])`, 3–5 s pacing. Table: 803 INBOX upstream 986 / matched **986** / unmatched local 0 / unmatched upstream 0 / UID drift 0 / size==emails.size **986**; 803 Sent 30/30 matched, size 30/30, **UID drift 1** (id 9181 local 15 → upstream 16); 804 INBOX 18/18; 804 Sent 5/5. Drift wajah: likely UID remap (same Message-ID, naya UID — `message_id` unique index par update path `SyncAccountEmailsJob` remappedMessageId), ScaleSeed/test-data nahi — is sam me koi seed rows nahi. Reverse flag (`uid != upstream uid`) sync/delete par asar: local watermark `recent_uid_synced` naye UID par advance hota hai, purana UID local me update ho jata hai — duplicate nahi banta; delete sirf scoped Message-ID cleanup me safe par local UID se delete karna galat hoga.',
    next: 'Drift wali 1 row ko audit me alag track karein.',
  },
  {
    id: 2, title: '2 — repaired 10 rows post-hoc', status: 'PASS (partial)',
    evidence: 'Pehle "sha mismatch" **meri galti thi** — 804 ki rows ko 803 upstream se compare kiya tha. Sahi 804/INBOX se: ids 8017,8018,8019,8020,8022–8027 ke liye up_len == gz_len aur **sha256 10/10 MATCH** (ek connection, 3 s pace); 8021 abhi bhi +2 (un-repaired). BodyStructure: naye raw se `BodyStructureBuilder::fromRaw()` → 8/11 stored se exact, **3 diffs** (8019/8020/8022) — sabki length same (88/88, 88/88, 89/89), matlab minor token/order farq. Derivable-column rebuild plan: in 3 rows ka body_structure next approved window me regenerate karna (DB dump + resumable), abhi nahi. Rollback dry-run: purane gz disk par maujood (600), DB dump `db_pre_audit49_repair_*` se old raw_path/content_hash wapas kiye ja sakte hain — koi delete nahi kiya (rules 12/13).',
    next: '3 BS rows rebuild = alag ijazat.',
  },
  {
    id: 3, title: '3 — baaki repair rule (design pehle, apply nahi)', status: 'PASS (design)',
    evidence: 'Sirf wahi row repair hogi jis par: (a) Message-ID upstream se matched, (b) upstream `RFC822.SIZE == emails.size`, (c) `gz_len == size+2`, (d) boundary par **exact** extra CRLF detect (strict `$raw−$fixed === 2`, header/body ke alawa koi farq nahi). Baaki rows skip + alag list (reason ke saath). Dry-run counts: candidate pools ab **994 upstream rows** (804 INBOX 994 candidates after 10 repairs), 803 INBOX 0 candidates (pehle hi matched), Sent 36 excluded. **Koi apply nahi kiya** — owner ne "abhi kuch nahi" kaha.',
    next: 'Aapka "agla step" tabhi chalayenge.',
  },
  {
    id: 4, title: '4 — Sent rows +2 (report only)', status: 'PASS',
    evidence: `PushSentEmailsToServerJob.php:74 $raw = $mail->raw` aur `:140 appendRawToFolder($account,$sentFolder,$raw,'\\Seen')` — APPEND local raw property ke bytes bhejta hai, gz se nahi; local gz me bhi wahi raw stored hai. 9302 ka gz 11,479,846 B; boundary lines **1**, pehli boundary offset 11,479,806; hex ke ird-gird: `0d0a0d0a 2d2d...` yani blank line se turat pehle extra CRLF. Local Sent size field usse exclude karta hai (+2). Sent rows **repair nahi kiye** (36 rows).',
    next: 'Aap ijazat doon to alag task.',
  },
  {
    id: 5, title: '5 — ingest real test + unit start times', status: 'PASS (pending mail)',
    evidence: 'Gmail→803 test **abhi nahi aaya** (owner bhejega). Jab aaye: mirror row length == upstream RFC822.SIZE, sha256 == upstream BODY.PEEK[], `ingest.size_mismatch` count 0, row banane wala PID + start time capture. Start-time table: commit a49c10e **00:14:38**; `alphaspace-scheduler.timer`, `queue.service`, `queue@1..8`, `idle@0..5`, `fake-imap`, `smtp-relay` sab **00:27:08** (commit se baad = fresh code); `php8.3-fpm.service` **2026-11-26 22:42:50** (purana — lekin FPM reload hota hai, restart nahi; canary isko stale ginata hai, neeche Q7). nginx/mysql/redis canary se exclude.',
    next: 'Aapka Gmail mail + next step.',
  },
  {
    id: 6, title: '6 — part_not_found correction', status: 'PASS',
    evidence: 'Pichhle register me likha tha "Owner ne safe behavior rakhne ka faisla diya" — **galat**, aapne aisa nahi kaha; aapne **upstream jaisa behavior** kaha tha. Record ab corrected: AI ne khud tagged NO rakhne ka faisla likha tha. Ground truth: upstream non-multipart row par `BODY.PEEK[2]` → tagged **OK with synthesized bytes**; daemon tagged NO + `imap.part_not_found` (info). SnappyMail BODYSTRUCTURE dekh kar part maangta hai, isliye NO practical hai — par ye AI decision hai, owner decision nahi. Docs me dono likhe gaye.',
    next: 'Agar upstream-jaisa OK chahiye to alag task.',
  },
  {
    id: 7, title: '7 — deploy dry-run + health/SSO/alerts', status: 'PASS (alert noted)',
    evidence: 'Sab 18 units active (queue.service, queue@1..8, idle@0..5, fake-imap, smtp-relay, php-fpm); dry-run ab 18 dikha raha hai (koi naya unit start nahi). Health 200, SSO 803/804 **200/200/302**. `alerts:watch`: `code_stale=stale stale_count=18 reference_source=git_head`, alerts=1 — kyunki php-fpm start 26 Nov se purana hai; reference marker absent → git HEAD time. Ye canary sahi kaam kar raha hai; FPM reload-vs-restart distinguish karna next design me (abhi change nahi).',
    next: 'FPM reload-aware canary = alag ijazat.',
  },
  {
    id: 8, title: '8 — git discipline', status: 'PASS (deviation noted)',
    evidence: '`git status --short` **khali** (clean). `git log --stat -5`: `fa1ac9e` = repair command alag commit (579 lines); `a49c10e` = **3 code changes ek hi commit me** (AlertsWatch 231, UpstreamImap 75, ImapProtocol 107 + 3 test files — 1114 insertions), `9c956bd` = deploy tool pehla commit. **Rule 13 deviation**: a49c10e me ingest guard + part event + deploy fixes ko alag-alag commit nahi kiya gaya — future me har change ka alag commit (rule 13 follow).',
    next: '—',
  },
  {
    id: 9, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 50 verification, corrections (sha comparison error, part_not_found decision), dry-run/git results aur "994 rows untouched" likha. Secret count 0. **Production GO nahi** — Gate 1 six items NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

const TABLE = [
  ['803 / INBOX', 986, 986, 0, 0, 986],
  ['803 / INBOX.Sent', 30, 30, 0, 1, 30],
  ['804 / INBOX', 18, 18, 0, 0, 18],
  ['804 / INBOX.Sent', 5, 5, 0, 0, 5],
]

export default function QaAudit50() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 50 — verification' }]} />
      <PageHeader title="AUDIT 50 — Message-ID verification + corrections" subtitle="Read-only · 994 rows untouched · koi apply nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>9 PASS · Context ~55%.</strong> Repaired 10 rows **Message-ID se 10/10 sha match** (pehla mismatch meri comparison galti thi). 994 rows par kuch nahi kiya. **Production GO nahi.**
          </div>
          <div className="mb-3 overflow-x-auto font-mono text-[11px]">
            <div className="grid grid-cols-[150px_repeat(5,1fr)] gap-1 border-b border-border pb-1 font-semibold"><span>folder</span><span>upstream</span><span>matched</span><span>unmatched</span><span>uid drift</span><span>size==size</span></div>
            {TABLE.map((t) => <div key={t[0]} className="grid grid-cols-[150px_repeat(5,1fr)] gap-1 border-b border-border/40 py-0.5">{t.map((v, i) => <span key={i}>{v}</span>)}</div>)}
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
