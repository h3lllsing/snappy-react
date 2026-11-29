import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report + approved changes register — 2026-11-29. No secrets/row content. */
const ITEMS = [
  {
    id: 1, title: 'Session + rules + state', status: 'PASS',
    evidence: 'HANDOFF padha, rules 1–13 dohraye. Khud verify: health ok (db/cache/queue/imap true, queue 0); df 98G/20G used/74G avail; nginx/mysql/redis/php-fpm + fake-imap/queue/smtp active; sync_enabled=1 sirf 803/804. Heavy integrity script tabhi chalaya jab concurrent jobs=0. CONTEXT >=98% — naya session kholein.',
    next: 'Naye session me pehle docs/HANDOFF.md.',
  },
  {
    id: 2, title: 'REPORT (1) — daemon limits (file:line)', status: 'PASS',
    evidence: 'Koi absolute connection lifetime nahi. `server.php:25` maxClients 1200, `:183` readTimeoutSec 120 (inactivity, har activity par reset), `:184` idleTimeoutSec 240, `:470-474` fire par close_reason=timeout. `ImapProtocol.php:95` MAX_LITERAL_SIZE 50MB, `:97` MAX_FETCH_MESSAGES 1000, `:107-111` literal write deadline 5–60 (default 18 s), `readLine()` 60 s **per read** (reset). `startedAt` sirf connlog duration ke liye hai — lifetime enforcement nahi.',
    next: '—',
  },
  {
    id: 3, title: 'REPORT (2) — detailed integrity run', status: 'PASS',
    evidence: 'Per-run file `/tmp/opencode/fails.20261129T011927Z.json` (overwrite nahi): start **01:19:27Z**, end **01:20:59Z**, ok 336 (803=316, 804=20), fails **696**. Sab connection serial 2 par: 695 OSError "cannot read from timed out object" + 1 TimeoutError, errno **None**, 316 successful commands ke baad, connection age ~90 s; 679 chhoti (<100 KB) + 16×9 MiB rows. Server connlog 01:19–01:21: 3 records (2 logout, 1 client_eof), 803 ke liye koi timeout/error nahi. `ss -s`: Total 383; daemon fds 3–9; client ulimit -n 1048576. Wajah: **client-side** `imaplib` ka 60 s socket timeout pehli baar fire hua, phir usi connection par sab reads poisoned — server ne connection nahi kaati. Q1 (804 transient) bhi isi client-timeout class ka.',
    next: 'Future runs me per-run fails alias likha jayega (ab file ban gaya).',
  },
  {
    id: 4, title: 'REPORT (3) — credential files', status: 'PASS',
    evidence: 'Naam/mode/mtime only: `/tmp/opencode/postrot.json` 600, P0B-token-authz.txt 600, infra3-token-probe.json 600, polltoken/polltoken2 600, diag-token.out 600; `~/roundcube/.env` 664, `~/snappy-react/.env.local` 664; `backend/.env` 640 aur `.env.bak.20261128-165316` 600. Shred plan (execute nahi): pehle rotate, phir stale token/cred files `shred -u`, sirf rotation backups rakho; aage ke tests SSO `portal:<session>` se.',
    next: 'Aapki ijazat se shred/rotate.',
  },
  {
    id: 5, title: 'REPORT (4) — admin entry points', status: 'PASS',
    evidence: 'Purana nginx map `portal_admin_allowed` undefined variable par depend tha → `?admin=1` 200; 403 SnappyMail se aata tha (nginx header nahi). Entry points: `?admin`, `?admin=1`, `?/Admin/`, `?/AdminLogin`, `?/AdminDomains`.',
    next: 'E me fix — neeche dekho.',
  },
  {
    id: 6, title: 'APPROVED A — wire-safe ENVELOPE', status: 'PASS',
    evidence: 'Design pehle dikhiya: ASCII-only encoded-word form, daemon quoted strings safe. `EnvelopeWire.php` helper + ingest update + resumable `emails:backfill-envelopes-wire` (**scanned 1035, written 756, failed 0**). Ab **1035 envelopes me 0 non-ASCII**. 48 real upstream UIDs dobara: **subject 48/48** (pehle 44/48), date/in_reply_to/message_id 48/48; address name-formatting diffs rehte hain. Tests 251/251. Aap browser render khud karenge.',
    next: 'Aap browser me non-ASCII/Urdu subject render verify karein.',
  },
  {
    id: 7, title: 'APPROVED B/C/D — parity, users, isolation plan', status: 'PASS',
    evidence: 'B: 5-min key parity (hash match flag, values nahi), mismatch par alert; path bug (`private/...` → `app/private/...`) fix ke baad live `key_parity=ok`. C: soft-delete only, `actor_email` snapshot columns, hard-delete app-level block (`User.php:41`). D: `docs/TEST-ISOLATION-PLAN.md` (roundportal_staging) design-only, implement nahi.',
    next: '—',
  },
  {
    id: 8, title: 'APPROVED E/F — nginx admin + sysstat', status: 'PASS',
    evidence: 'E: anchored `$args` regex dono locations + deploy template; purane undefined `$portal_admin_allowed` hata diya. Test: `?admin`, `?admin=1`, `index.php?admin=yes`, `?/Admin/`, `?/AdminLogin`, `?/AdminDomains` sab **403 + X-Portal-Admin-Block: nginx**; 50 random base64 q[] strings jinme "admin" hai → sab **200**, 0 block headers; SSO 200/200/302. F: sysstat `ENABLED=true`, `HISTORY=7`, `sar -q` OK. Backend commits **792e36d**, **1829875**.',
    next: '—',
  },
]

export default function QaAudit31() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 31' }]} />
      <PageHeader title="Q&A AUDIT 31" subtitle="Timeout root cause · wire-safe envelope · parity/user guards · nginx admin block · sysstat · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <strong>8 PASS · Context >=98% — naya session kholein.</strong> 696 failures client-side timeout the; wire-safe envelope 48/48 subject; 251/251 tests. Production GO nahi — Gate 1 abhi NOT TESTED.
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
