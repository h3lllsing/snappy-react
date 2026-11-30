import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Read-only corrections + designs. No repair Stage 2, no apply, no secrets. */
const ITEMS = [
  {
    id: 1, title: '1 — candidate pool labelling corrected', status: 'PASS',
    evidence: 'Aap sahi the — meri "804=994 / 803=0" labelling galat thi. Full dry-run (`--limit=2000`): **scanned 1004, candidates 994, would_repair 991, skipped 13**. Table: 803 INBOX total 986 — (a) Message-ID matched 986, (b) size equal 986, (c) gz=size+2 **986**, (d) boundary-exact (command `fixedRaw()`) → would_repair 986; 804 INBOX total 18 — matched 18, size 18, gz2 **8** (10 repaired ab length==size), would_repair 8; 803 Sent **31**, 804 Sent 5 (saab exclude). Total candidates 994 = 986 + 8. Mera ad-hoc boundary check command logic se alag tha — usse saboot me nahi liya. 36 local Sent vs upstream 35 (30+5): extra row = **id 9181 `<e2e-relay-ca69bb5d…>` aur id 9184 bina `<>` wala SAME Message-ID** — duplicate pair, upstream me ek hi copy.',
    next: 'Repair Stage 2 abhi nahi — aapka "agla step".',
  },
  {
    id: 2, title: '2 — BODYSTRUCTURE 3-way (report)', status: 'PASS',
    evidence: '8019, 8020, 8022: **stored == fromRaw** (same length 88/88, 88/88, 89/89) par dono upstream se 1 char chote (89/89/90). Diff sirf **body-fld-octets aur body-fld-lines** me: 8019/8020 stored `3000/8454` vs upstream `3106/8653`; 8022 stored `218/553` vs upstream `222/261`. Baaki sab tokens identical. **Upstream sahi** (Audit 46 me stored 50/50 match tha — ye 3 repair ke baad naye raw se derived hue hain). Builder ko "bug" nahi keh sakta kyunki wo stored reproduce karta hai, lekin uski octet/line derivation upstream se alag hai (parsed/normalized text vs raw encoded bytes). Rebuild plan: in 3 rows ka body_structure upstream BODYSTRUCTURE se ya fixed octet/line counting se regenerate, DB dump + resumable — **apply nahi kiya**.',
    next: 'Ijazat par rebuild.',
  },
  {
    id: 3, title: '3 — Sent +2 (report, repair nahi)', status: 'PASS',
    evidence: 'Chhoti 804 Sent row (uid 5, upstream **257 B**, local gz **259 B**): common prefix **byte-for-byte identical**, extra 2 bytes **tail par `0d0a`** (gz_extra_slice=0d0a). Source `RawMessageBuilder.php:86` `$headers."\r\n".$bodyPart` — header already CRLF par khatam hota hai to double CRLF ban jata hai. Pichhle 9302 wala "beech me CRLF" wala bayan us row ke liye alag tha; dono ko alag likha hai. PushSentEmailsToServerJob.php:74 `$raw = $mail->raw` → `:140 appendRawToFolder()` — APPEND local raw bytes bhejta hai (gz jaisa hi), upstream server normalize karke size field = upstream length rakhta hai. **Sent rows ko repair nahi kiya** (36 rows).',
    next: 'Aap ijazat doon to alag task.',
  },
  {
    id: 4, title: '4 — UID drift + design', status: 'PASS (design)',
    evidence: 'id 9181 local uid **15** / upstream **16**; uska same Message-ID do baar local me hai — 9181 `<e2e-relay-ca69bb5d…>` aur 9184 bina brackets (remapped pair). `SyncAccountEmailsJob.php:676-685` (`remappedMessageId`) UID change par Message-ID se existing row update karta hai, isliye duplicate nahi banta. Design (apply nahi): **reverse flag/delete kabhi local UID par nahi** — pehle Message-ID se UID resolve karo; read-only drift detector job har folder par periodic Message-ID⇄UID compare kare aur ops_event `imap.uid_drift` (metadata: account, folder, local_uid, upstream_uid, uid_validity) emit kare; watermarks naye upstream UID par hi advance, purana UID local me update. UIDVALIDITY change (`email_accounts.uid_validity`) ke saath drift alag class me track karo. Koi change nahi kiya.',
    next: 'Detector approve par alag task.',
  },
  {
    id: 5, title: '5 — code_stale reference + alerts', status: 'PASS (design)',
    evidence: 'git **HEAD = fa1ac9e** (repair-command-only commit, 00:29:32) aur last app-touching commit = bhi fa1ac9e (usme app/Console/Commands change hai). Lekin unit staleness ke liye reference **aakhri commit jo long-running code (app/, imap-server/, smtp-relay/, config/) chhue** hona chahiye — wo **a49c10e (00:14:38)** hai; fa1ac9e sirf CLI repair command hai, kisi unit ko affect nahi karta. Alphaspace units sab **00:27:08** → a49c10e se fresh; FPM workers **2026-11-29 04:09:54** → genuinely stale (unke baad app code badla, reload nahi hua). Purana code ab bhi `git HEAD` use karta hai → stale_count 19 galat. Fix design: reference = last commit touching app/imap-server/smtp-relay/config (docs/tests commits ignore); FPM ke liye master nahi **worker start times**; tests with fake timestamps. **Apply nahi kiya**. `alerts:watch` ab `alerts=0`, email/telegram dono **unset/degraded** → koi delivery nahi (sirf event stream me dikhta hai).',
    next: 'Aapki ijazat par implement + reload.',
  },
  {
    id: 6, title: '6 — Gmail test intezaar', status: 'PASS (pending)',
    evidence: 'Aap 803 ko text aur PDF wali mail bhejoge — abhi nahi aayi. Jab aaye: mirror length == upstream RFC822.SIZE, sha256 == upstream BODY.PEEK[], `ingest.size_mismatch` = 0, row banane wala PID/start-time capture. Abhi koi mail add/sync nahi kiya gaya (rule 4).',
    next: 'Aapki mail ke baad verify.',
  },
  {
    id: 7, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 51 corrections (candidate pool, 3-way BS, Sent +2, drift, canary reference, Gmail pending) likhe. Secret count 0, health 200. **Production GO nahi** — Gate 1 six items NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

const TABLE = [
  ['803 / INBOX', 986, 986, 986, 986, 986],
  ['804 / INBOX', 18, 18, 18, 8, 8],
  ['803 / INBOX.Sent', 31, '—', '—', '—', 0],
  ['804 / INBOX.Sent', 5, '—', '—', '—', 0],
]

export default function QaAudit51() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 51 — corrections' }]} />
      <PageHeader title="AUDIT 51 — candidate truth · BS 3-way · Sent +2 · drift/canary designs" subtitle="Read-only · repair Stage 2 nahi · koi apply nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>7 PASS · Context ~55%.</strong> Aapki labelling correction sahi thi: pool = 803 986 + 804 8 = 994. Repair Stage 2 abhi nahi. **Production GO nahi.**
          </div>
          <div className="mb-3 overflow-x-auto font-mono text-[11px]">
            <div className="grid grid-cols-[150px_repeat(5,1fr)] gap-1 border-b border-border pb-1 font-semibold"><span>account/folder</span><span>total</span><span>MsgID matched</span><span>size equal</span><span>gz=size+2</span><span>would_repair</span></div>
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
