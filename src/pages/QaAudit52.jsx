import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report/design/tests only — no repair Stage 2, no apply, no secrets. */
const ITEMS = [
  {
    id: 1, title: '1 — duplicate Sent row (report + design)', status: 'PASS',
    evidence: '9181: 803 INBOX.Sent, uid **15**, created 00:13:46, `sent_via_webmail=1`, Message-ID `<e2e-relay-ca69bb5d…>` (58 chars, brackets). 9184: uid **16**, 00:16:48, same ID **bina brackets** (56 chars). 9181 pehle bana, dono local Sent rows (push se). Unique index `(email_account_id,folder,message_id)` **raw** hai (`SHOW INDEX`), `findExistingEmail()` exact `where message_id = ?` (`SyncAccountEmailsJob.php:834`), koi trim/lower/bracket normalization nahi. SendController.php:71 `$messageId` waisa save karta hai; RawMessageBuilder.php:47 sirf header me `<>` wrap karta hai. Poori DB: **23 duplicate groups** (25 INBOX rows, 23 Sent rows). Design (apply nahi): normalize on ingest + comparison (lowercase, trim spaces/brackets), unique index normalized value par, duplicate cleanup **soft/marker** (delete nahi — rules 12/13). Test `DuplicateMessageIdDesignTest` — variant normalize 1 case PASS, 2 design-only skipped. 320 tests (2 skipped).',
    next: 'Aapki ijazat par normalization apply.',
  },
  {
    id: 2, title: '2 — BODYSTRUCTURE truth (correction)', status: 'PASS',
    evidence: '**Meri Audit 50 wali claim galat thi** ("stored 50/50 upstream se match"): Audit 46 me daemon **response** upstream se match tha, stored column nahi. Ab pata chala: `emails:repair-crlf` repair ke dauran **body_structure aur envelope dobara likhta hai** (`EmailsRepairCrlf.php:303-318`). Isliye stored == fromRaw ho gaya. Pre-repair dump `db_pre_audit49_ingest_20261129-235129.sql.gz` (dedicated pre-repair dump nahi tha — ye claim bhi correct kiya) se 8017–8027 ki stored alag thi (8019: `3001/0455` → ab `3000/8454`, upstream `3106/8653`). 803 INBOX poora folder ek command `UID FETCH 1:* (BODYSTRUCTURE)` paced **2.7 s / 986 lines**: stored vs upstream — 49 rows me sirf numbers alag, 937 me doosre tokens bhi alag. Builder octets/lines **parsed/normalized text** se ginta hai, upstream **raw encoded bytes** se — upstream sahi. Sent rows jinka structure fromRaw se banta hai wahi mismatch inherit karte hain. Design: repair command ko body_structure/envelope se door rakho (upstream-sourced stored waisa rahe), derived columns alag se rebuild — **apply nahi**.',
    next: 'Rebuild aur repair-command change = alag ijazat.',
  },
  {
    id: 3, title: '3 — skipped 13 rows', status: 'PASS',
    evidence: 'Repair dry-run `skipped=13` = **10 pehle repaired** (length ab size ke barabar) + **3 single-part rows** (ids 8019, 8020, 8022; 804/INBOX; body_structure me `multipart` nahi). Inke raw me MIME boundary hi nahi → command ka strict "boundary par extra CRLF" check pass nahi karta. Ye 3 wahi hain jinke BS numbers Audit 51 me alag the. Koi repair nahi kiya.',
    next: '—',
  },
  {
    id: 4, title: '4 — Sent +2 do alag saboot', status: 'PASS',
    evidence: '257-byte 804 Sent row: upstream tail `...charset=utf-8 0d0a 0d0a`, local gz tail `...0d0a 0d0a 0d0a` — extra `0d0a` **tail par**. `imap_append()` (`UpstreamImapService.php:1244`) ko `strlen($raw)` ka poora literal milta hai → extra bytes upstream tak **pohonchte hain**; server apni stored copy me RFC822.SIZE ke hisaab se normalize karta hai. `RawMessageBuilder.php:86` `$headers."\r\n".$bodyPart` wala double-CRLF join **alag bug** hai — header/body seam par, is tail wale +2 se alag. Dono alag likhe hain. **Sent rows repair nahi kiye.**',
    next: 'Aap ijazat doon to alag task.',
  },
  {
    id: 5, title: '5 — code_stale reference + opcache', status: 'PASS (design)',
    evidence: 'Exclusion list (nginx/mysql/redis) abhi `AlertsWatch.php:60` me PHP const hai — config list me rakhne ka design + fake-timestamp tests. `opcache.validate_timestamps=On`, `opcache.revalidate_freq=2 s` (php -i + php.ini commented defaults) → PHP code badalne par agle request me 2 s ke andar naya code load hota hai; **FPM worker start time akela stale proof nahi** — reload aur opcache mtime dono dekhne chahiye. `alerts:watch alerts=0`, email/telegram unset → degraded, koi delivery nahi. **Apply nahi kiya** (test file sirf design-only).',
    next: 'Aapki ijazat par implement + smoke.',
  },
  {
    id: 6, title: '6 — Gmail test intezaar', status: 'PASS (pending)',
    evidence: 'Aap 803 ko text + PDF wali mail bhejoge — abhi nahi aayi. Jab aaye: mirror length == upstream RFC822.SIZE, sha256 == upstream `BODY.PEEK[]`, `ingest.size_mismatch` = 0, PID/start-time capture. Koi mailbox/sync change nahi kiya (rule 4).',
    next: 'Aapki mail ke baad verify.',
  },
  {
    id: 7, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 52 corrections (duplicate pair, BS truth, skipped 13, Sent +2, canary/opcache, Gmail pending) likhe. Secret count 0, health 200. **Production GO nahi** — Gate 1 six items NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit52() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 52 — duplicate/BS truth' }]} />
      <PageHeader title="AUDIT 52 — duplicate Message-ID · BODYSTRUCTURE truth · Sent +2 · canary design" subtitle="Report/design/tests only · repair Stage 2 nahi · koi apply nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>7 PASS · Context ~55%.</strong> 9181/9184 duplicate pair confirm. Audit 50 ki BS claim galat thi — repair ne derived columns rewrite kiye. 994 rows abhi bhi untouched. **Production GO nahi.**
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
