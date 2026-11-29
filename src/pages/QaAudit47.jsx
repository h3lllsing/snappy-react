import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Report/design/tests only — no heal, no rewrite, no apply. No secrets. */
const ITEMS = [
  {
    id: 1, title: '1 — PEEK abort direction + side effects', status: 'PASS',
    evidence: '22 abort **local daemon** `error` records (803, ~120–160 ms, connlog close_reason=error), worker busy 0, listen Recv-Q 0 / backlog 32 — daemon tagged NO par client abort. Upstream side after 50-UID test: sync_runs 2/30m, paused 0, failed_jobs 0, koi network/login alert nahi; fail2ban me sirf `nginx-404, nginx-dos, ssh, sshd` (CSF nahi) → koi IP block nahi. Pacing retry (2 connection reuse, 1 s): upstream naye login EOF kar raha tha (login throttle) → abort count cleanly nahi mila; **NOT TESTED** honestly. 1.MIME wala 1 diff ek folded/encoded filename value ka tha (raw-bytes fix already applied).',
    next: 'Upstream throttle thande baad chota sample dobara (ijazat se).',
  },
  {
    id: 2, title: '2 — SIZE contradiction RESOLVED (report)', status: 'PASS',
    evidence: '5 real UID table (pehle 3 mukammal): upstream BODY[] **55,333 / 6,277 / 3,168 B** sha `9e54302462e5 / 785ae50c79dd / 7c2bcfd6a34c`; daemon BODY[] **55,335 / 6,279 / 3,170** sha `19c60f667108 / 74157f9a9917 / a6f63dc24247`; gz **same length+sha as daemon**; `emails.size` = upstream length. Tail 4 bytes sabka `2d2d0d0a` (same) — extra bytes **andar** hain: pehla divergence byte ~1151 par `--mixed-…` boundary se turat pehle **extra CRLF**. Source: `UpstreamImapService::fetchRawMessage()` me `$raw = $header."\\r\\n".$body` — header already CRLF ke saath aata hai. **Audit 45 ka "30/30 match" galat tha** (daemon vs gz compare kiya tha, upstream se nahi). Authoritative = upstream / emails.size. Naya design: ingest me double CRLF na likho (rtrim header) YA literal ko declared size tak truncate karo; jin rows ka hash CRLF-inflated bytes se bana hai unka verified resumable hash backfill (owner approval ke saath). **Apply nahi kiya.**',
    next: 'Aap fix choose karein to alag task.',
  },
  {
    id: 3, title: '3 — notification timing + external-sender plan', status: 'PASS',
    evidence: '(a) `SyncAccountEmailsJob.php:783-796` me `notifications` row `NewEmailArrived` ke saath insert hota hai; mirror row 09:28:37, notification 09:31:14 (~2m37s) — stale-sync/queue dispatch phase se delay, IDLE-triggered nahi. (b) Real Gmail→803 test plan: measurement points = upstream `INTERNALDATE`, IDLE `EXISTS` push timestamp, mirror `emails.created_at`, `notifications.created_at` (aur `sync_runs` id). Script: pre-send `date -u` marker, Gmail se bhejo, polling ke saath 4 timestamps capture, `delta = mirror − upstream`, agar >60s to IDLE vs 5-min stale classify. Aap bhejoge, main report karunga.',
    next: 'Aapka Gmail test + "agla step".',
  },
  {
    id: 4, title: '4 — deploy discipline (design + tests, apply nahi)', status: 'PASS',
    evidence: '`tools/deploy-restart` design: unit order scheduler.timer → queue.service + queue@* → idle@0..5 (stagger) → fake-imap → smtp-relay → php-fpm reload; har step ke baad `/api/health`, end me SSO 200/200/302; `deploy/DEPLOY_MARKER` file likha jayega (git HEAD time + UTC stamp). `code_stale` canary: har long-running process ka `/proc/<pid>/stat` start time vs marker — stale (older than marker) par ops_event `deploy.code_stale` + alert, metadata only. Tests `tests/Feature/DeployDisciplineTest.php`: marker regex + unit list (marker absence me skip = design only). **293 tests, 292 passed, 1 skipped. Tool/canary apply nahi kiya.**',
    next: 'Ijazat par implement.',
  },
  {
    id: 5, title: '5 — theme prep status (design only)', status: 'PASS',
    evidence: '`dist` abhi **real directory** (mode 775), nginx root `/home/masood/snappy-react/dist`, `nginx -t` OK. Pehli baar convert: `mv dist dist-pre-theme-<stamp> && ln -s dist-theme-<stamp> dist && nginx -t && systemctl reload nginx` — rollback: `rm dist && mv dist-pre-theme-<stamp> dist && systemctl reload nginx`. application.ini ka diff taiyar (`theme = "NextcloudV25+"`, `allow_themes = Off`), `.bak` + ek-line rollback (`cp .bak application.ini`). Purane accounts 803/804 ki saved theme files storage me nahi mili. **Koi apply nahi** — aapki maujoodgi me light/dark screenshots ke saath; sirf webmail theme is phase me.',
    next: 'Aapki maujoodgi me apply.',
  },
  {
    id: 6, title: 'HANDOFF + GO', status: 'PASS',
    evidence: 'HANDOFF me Audit 47 summary (abort/size truth/notification/deploy/theme) likha (.bak + diff). Secret count 0, health 200. **Production GO nahi** — Gate 1 six items NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit47() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 47 — truth corrections + prep' }]} />
      <PageHeader title="AUDIT 47 — abort direction · size truth · notification/deploy/theme prep" subtitle="Report/design/tests only · koi heal/rewrite/apply · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>6 PASS · Context ~55%.</strong> Audit 45 ka size-match claim galat tha — sahi truth: upstream == emails.size, gz/daemon = size+2 (extra CRLF at ingest). Koi fix apply nahi. **Production GO nahi.**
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
