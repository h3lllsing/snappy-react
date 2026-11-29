import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Designs + reports + APPROVED deploy tool. Only item 5 applied. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'INGEST FIX — design + diff (NOT applied)', status: 'PASS (design)',
    evidence: 'Current `UpstreamImapService::fetchRawMessage()` `$raw = $header."\\r\\n".$body`: `imap_fetchheader()` already ends with CRLF → double blank CRLF before first MIME boundary (first divergence byte ~1151, tails equal). **Reject (a)** truncate literal to declared size — extra bytes are in the MIDDLE, truncation would cut MIME; **reject (b)** plain rtrim(header) — removes the required header/body blank line. **Correct**: rtrim trailing CRLF then append exactly `CRLF CRLF` + body; alternative `imap RFC822` fetch (battery of headers+body in one call) — probe practicality. Both imap_body() and imap_fetchbody() buffer whole message in PHP strings today; no new memory cost (streaming concern is daemon-side only). Ingest guard: stored length vs upstream RFC822.SIZE mismatch → ops_event `ingest.size_mismatch` byte-only, row unverified, sync continues. Tests: multipart/single-part/8bit/header-ending-CRLF/folded/tiny/upstream-mismatch. Proposed diff dekha gaya; **apply nahi kiya** — aapki ijazat tak.',
    next: 'Aap approve karein to alag task me apply.',
  },
  {
    id: 2, title: 'PURANI ROWS REPAIR — design (NOT applied)', status: 'PASS (design)',
    evidence: 'Origin classify: **1004** INBOX upstream-synced, **23** Sent via webmail (`sent_via_webmail=1`), **13** Sent others. **1038 rows** me `gz_length − 2 == emails.size`, 2 other, **0** hash-unverified. Deterministic repair: sirf header/body boundary par wala extra CRLF hatao → naya content-addressed gz + naya content_hash; **purana gz delete NAHI** (rules 12/13); refcount/dedupe aur backups ka asar likha; `bodies:heal` se taluq (naya hash valid hoga, old file orphan par safe). Dry-run + resumable + pehle DB dump; verification: sab rows par length == emails.size aur 50 real upstream UIDs par sha256 equality — **ek hi connection, paced 3–5 s, 50 fresh logins nahi**. **Apply nahi kiya.**',
    next: 'Aap approve karein to alag task me apply.',
  },
  {
    id: 3, title: '22 aborts — report', status: 'PASS',
    evidence: '22 abort records sab `UID FETCH section=2` (803, ~120–160 ms) — non-multipart mails me part 2 hota hi nahi → daemon tagged NO. `imap.body_literal_fetch_aborted` **26**, `imap.body_literal_open_failed` **25** ops_events (08:26–09:58 window). Ek hi **persistent** daemon connection par 10 UIDs × PEEK[1]+PEEK[2] dobara: **10/10 OK** (0 abort) — fresh-login/socket churn se tha, data/part bug nahi. Koi heal nahi kiya.',
    next: '—',
  },
  {
    id: 4, title: 'Upstream throttle + rule 16', status: 'PASS',
    evidence: '50 fresh logins ke baad upstream ne EOF kiye; us waqt: sync_runs **2**, paused **0**, network_issue events **0**, failed_jobs **0** → app sync/IDLE par koi asar nahi. fail2ban me mail-related jail nahi (sirf nginx-404, nginx-dos, ssh, sshd), CSF installed nahi. **Rule 16** HANDOFF me add: ground-truth/test scripts ek connection, many fetches, 3–5 s pacing; 50 fresh logins kabhi nahi; app ke `imap-governor` ke through preferred.',
    next: '—',
  },
  {
    id: 5, title: 'DEPLOY discipline — APPROVED + applied', status: 'PASS',
    evidence: 'DB dump `db_pre_audit48_deploy_20261129-232244.sql.gz`, `.bak` AlertsWatch + DeployDisciplineTest, git diff (AlertsWatch +152 lines, test 299 lines), commit **9c956bd**. `tools/deploy-restart` (mode 775, `bash -n` OK): marker likhta hai → scheduler → queue + queue@1..8 → idle@0..5 (stagger) → fake-imap → smtp-relay → php-fpm reload; har step ke baad `/api/health`, end me SSO; **nginx/mysql/redis/opencode-worker excluded**. `code_stale` canary sirf inhi units ka ActiveEnterTimestamp marker se compare karta hai; marker absent → `code_stale=not_tested reason=marker_absent`, koi alert nahi. **298/298 tests**. Tool **execute nahi kiya**, koi service restart nahi hua is round me.',
    next: 'Marker tabhi bane jab aap deploy chalayein.',
  },
  {
    id: 6, title: 'Theme prep — plan (NOT applied)', status: 'PASS (design)',
    evidence: 'Abhi `dist` real directory (775), nginx root `/home/masood/snappy-react/dist`, `nginx -t` OK. Plan: nayi build `dist-theme-<stamp>/` → nginx root `/home/masood/snappy-react/current` (symlink) par le jana → `nginx -t && systemctl reload nginx` → hard-refresh verify; swaps `mv -T` se atomic; rollback `ln -sfn <old> current` + reload. **Apply sirf aapki maujoodgi me, light/dark screenshots ke saath**; is phase me sirf webmail theme.',
    next: 'Aapki maujoodgi me apply.',
  },
  {
    id: 7, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me rule 16, Audit 48 designs/reports/applied deploy tool likha. Secret count 0, health 200. **Production GO nahi** — Gate 1 six items NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit48() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 48 — deploy + designs' }]} />
      <PageHeader title="AUDIT 48 — ingest/repair designs · abort/throttle report · deploy tool applied" subtitle="Sirf item 5 applied · koi heal/rewrite/theme apply · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>7 PASS · Context ~55%.</strong> Deploy tool + canary applied (298 tests); ingest/repair/theme sirf design. **Production GO nahi.**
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
