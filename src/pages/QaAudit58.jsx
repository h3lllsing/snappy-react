import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Owner decision AUDIT 58: backup retired, per-change dump retained. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'Rule 18 — no regular backup', status: 'PASS',
    evidence: 'Owner: “backup nahi chahiye (ye production server nahi hai)”. HANDOFF rules me **rule 18** add: koi scheduled backup nahi, koi backup failure alert nahi, koi nayi backup design/user/offbox kaam nahi. **Lekin** rule 13-style **per-change DB dump AI ke har change se pehle zaroori hai** — ye regular backup nahi, change-safety dump hai.',
    next: '—',
  },
  {
    id: 2, title: 'Per-change dump (pehle liya)', status: 'PASS',
    evidence: 'Kisi bhi change se pehle `/tmp/opencode/audit58-prechange.sql.gz` banaya: **5,754,537 B**, mode **600**, `gzip -t` OK, sha256 prefix `d94d0c19b54a1f1e`. Secret nahi print hua. Evidence `EVIDENCE/audit58/A01`.',
    next: '—',
  },
  {
    id: 3, title: 'backup.service + timer DISABLE', status: 'PASS',
    evidence: 'Timer **enabled/active(waiting)** → `systemctl --user disable --now` → **disabled/inactive**. Service **disabled/failed** → `reset-failed` ke baad **disabled/inactive**. Unit files **delete nahi** — dono file `/home/masood/.config/systemd/user/alphaspace-backup.{service,timer}` maujood. `list-timers` me backup timer nahi. Evidence `A02`.',
    next: '—',
  },
  {
    id: 4, title: 'Failure alerts band', status: 'PASS',
    evidence: 'Koi backup-specific alert hook nahi mila (`OnFailure=` nahi, `AlertsWatch.php` me backup already out of scope, `ops_events` me `backup%` events **0**). Units disable + `reset-failed` ke baad koi naya failure event nahi banta. Rule 18 me policy likhi.',
    next: '—',
  },
  {
    id: 5, title: 'Readiness table (/qa32)', status: 'PASS',
    evidence: '`/qa32` readiness table se `backup key copy` row **hata diya**; baaki rows unchanged. `.bak.20261130-073000` banaya gaya.',
    next: '—',
  },
  {
    id: 6, title: 'Old app user DROP hold hataya', status: 'PASS',
    evidence: '2026-12-06 DROP hold aur uske **teeno** reminders hata diye. Old `app` user **locked hi rahega** — koi DROP schedule nahi. Audit 57 ka HOLD line “superseded by Audit 58” mark. Incident shred reminder 2026-12-13 waisa hi.',
    next: '—',
  },
  {
    id: 7, title: 'Scope + GO', status: 'PASS',
    evidence: 'Koi nayi backup design/user/offbox kaam nahi. Production code/DB content unchanged — sirf systemd unit state, HANDOFF, `/qa32`, `/qa58`. Health 200, secret scan 0. **Production GO nahi** — Gate 1 abhi bhi NOT TESTED.',
    next: 'Owner final sign-off.',
  },
]

export default function QaAudit58() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 58 — backup retire' }]} />
      <PageHeader title="AUDIT 58 — owner decision: regular backup retire" subtitle="Rule 18 · units disabled · per-change dump retained · app user locked" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <strong>Approved change applied:</strong> backup.service + timer disabled (files safe), failure alerts band, readiness row hataaya, DROP hold hataya. Per-change DB dump ab bhi zaroori. <strong>Production GO nahi.</strong>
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
