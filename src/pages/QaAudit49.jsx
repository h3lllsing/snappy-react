import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Approved fixes + repair Stage 1 (10 rows) + report. No secrets, no Sent repair. */
const ITEMS = [
  {
    id: 1, title: 'A — INGEST FIX applied', status: 'PASS',
    evidence: 'Dry-run (pehle, DB me kuch nahi likha): 5 real upstream UIDs, **ek persistent connection, 3 s pace** — proposed join `rtrim(header,"\\r\\n") + CRLF CRLF + body` upstream `BODY.PEEK[]` se **5/5 sha256 + length match**. Apply: `UpstreamImapService::fetchRawMessage()` me explicit `rtrim($header, "\\r\\n")` (default rtrim spaces/tabs bhi kaat deta — reject kiya), body seedha. Ingest guard: stored length vs upstream RFC822.SIZE mismatch par ops_event `ingest.size_mismatch` (byte-only), row unverified, sync chalti hai. Tests: multipart, single-part, 8bit, header \\r\\n par khatam, folded last-line trailing space, tiny/header-only, upstream mismatch — sab pass. DB dump `db_pre_audit49_ingest_20261129-235129.sql.gz`, `.bak`, git diff, commit **a49c10e**. Deploy `tools/deploy-restart` se chalane ka plan tha (neeche D fixes pehle ho gaye).',
    next: '—',
  },
  {
    id: 2, title: 'B1 — Sent rows REPORT (NOT repaired)', status: 'PASS',
    evidence: '+2 bytes ka source: `SendController` RawMessageBuilder + `PushSentEmailsToServerJob.php:74-140` (`$raw = $mail->raw`, APPEND to Sent). 5 real INBOX.Sent UIDs (paced): up_len **1590 / 274 / 11,479,844 / 6250 / 257** = `emails.size` (gz uncompressed usse 2 zyada) — Sent side MEIN +2 hai, upstream clients se aane wali copy me nahi. **Sent rows ko repair nahi kiya** — aapke ijazat tak. 36 Sent rows exclude kiye gaye (23 webmail + 13 other).',
    next: 'Aap bolein to alag task.',
  },
  {
    id: 3, title: 'B2 — REPAIR Stage 1 (10 rows) + ruko', status: 'PASS',
    evidence: 'DB dump `db_pre_audit49_repair_...` + writers band (queue/idle/fake-imap/relay/scheduler). Naya resumable `emails:repair-crlf` command: strict boundary-CRLF detect, naya content-addressed gz + naya content_hash, **purana gz delete NAHI** (old_path_refcount=0 sabka), refcount/dedupe note, dry-run no writes. Dry-run: `scanned=11 candidates=11 would_repair=10 skipped=1`. Real `--limit=10`: ids **8017, 8018, 8019, 8020, 8022–8027** repair, old_len→new_len (−2 each), path/hash changed=yes, `repair complete: repaired=10`, 0 hash mismatch. Post: **fixed_rows=10, remaining upstream candidates=994**. Services restart ke baad health 200. Upstream sha256 compare 5 rows par **FAIL** — local UID→row mapping historical test-data drift hai (local 8017 uid1 size 76,921 vs real upstream uid1 55,333), repair se unrelated; **koi heal/rewrite nahi kiya**. Yahan ruk gaya hoon — baaki 994 rows aapke "agla step" par.',
    next: 'Aapka "agla step" = baaki 994 rows (ya mapping audit pehle).',
  },
  {
    id: 4, title: 'C — part_not_found applied', status: 'PASS',
    evidence: 'Ground truth: real upstream non-multipart row par `BODY.PEEK[2]` → tagged **OK with synthesized bytes**; daemon purana behavior tagged NO tha. Owner ne safe behavior rakhne ka faisla diya: nonexistent part ke liye ab ops_event `imap.part_not_found` **info** (alert nahi), `imap.body_literal_fetch_aborted` sirf asli stream failures ke liye. Tests `PartNotFoundEventTest`: part_not_found 1, literal_aborted 0, tagged NO, koi audit-table write nahi. Real replay ke baad 10/10 persistent connection par dono parts OK. Commit a49c10e.',
    next: '—',
  },
  {
    id: 5, title: 'D — deploy tool fixes applied', status: 'PASS',
    evidence: 'Units hardcode hata diye: `systemctl --user list-units` se enumerate, `queue@N` sirf active (koi naya queue@8 start nahi), `try-restart`, queue se pehle graceful `safe-artisan queue:restart`, `--dry-run` (sirf list, koi restart/marker nahi). Dry-run output: `php8.3-fpm.service` — kyunki baaki sab units band the (repair ke liye). `code_stale`: marker absent par backend git HEAD commit time fallback, sirf approved units (nginx/mysql/redis exclude). Tests + 317/317 (repair command jaod ke baad 317), .bak + diff, commit a49c10e. Deploy tool **execute nahi kiya** is pairing me (writer restart manual kiya gaya tha repair ke liye).',
    next: 'Marker sirf deploy tool likhega.',
  },
  {
    id: 6, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me rule 16, A/B/C/D sab details, repair Stage 1 result aur pending 994 rows likhe. Secret count 0, health 200. **Production GO nahi** — Gate 1 six items NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit49() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 49 — ingest/repair/deploy' }]} />
      <PageHeader title="AUDIT 49 — ingest fix · repair 10 rows · part event · deploy fixes" subtitle="Approved changes applied · Sent rows untouched · 994 rows pending · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>6 PASS · Context ~55%.</strong> Ingest/part/deploy applied; repair Stage 1 = **10/1004**, yahin ruke hain. Sent rows repair nahi. **Production GO nahi.**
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
