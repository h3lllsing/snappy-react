import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Audit 59: dump path, gate hotfix applied, P0 design review, scans. No secrets. */
const ITEMS = [
  {
    id: 0, title: 'Per-change dump path', status: 'PASS',
    evidence: 'Ab sirf root-owned **0700** `/var/backups/alphaspace/prechange/` (file 0600 root:root, `prechange_YYYYMMDD-HHMMSS.sql.gz`), `/tmp` nahi. Audit 58 ka dump wahan move — sha256 same `d94d0c19b54a1f1e…`. Aakhri 5, purane auto-prune (`tools/prechange-dump.sh`). Rule 18 update. Is audit ka dump sha `ffd022c02b82c859…`.',
    next: '—',
  },
  {
    id: 1, title: 'NOTIFICATION GATE HOTFIX APPLIED', status: 'PASS',
    evidence: 'Pe dump, phir fail-first **RED** (2 fail: outage mail suppressed, suppression event missing), phir fix: `NotificationGate.php` sirf immutable `created_at` — `idle_connected_at` kabhi nahi; backfill/re-ingest flags waise hi; `notification.suppressed` ops_event byte-only count. **GREEN** (2 passed), suite **333/326/7**. `.bak.062823`, diff `A04`, commit **`62f5cfe`**, deploy-restart + FPM sudo, health 200.',
    next: 'Deployed.',
  },
  {
    id: 2, title: 'P0 design review (apply nahi)', status: 'PASS (review)',
    evidence: '3 sawal: (a) dono rows push hue par upstream 1 hi 256 B copy — doosri ka lokation **NOT TESTED**; 05:31:26 se UniqueConstraint duplicate sync se. (b) Immediate open ke 2,870,442 B row **9329** ke `emails.raw` se — `ImapProtocol.php:3376-3385` → `:5770-5774` (APPEND ab bhi raw likhta hai `:2328`). (c) Header diff: relay me Return-Path/Delivered-To/Received/Envelope-to/Delivery-date + multipart/mixed; APPEND me Date + text/plain; From/To/Subject/Message-ID same. **6 fail-first tests** `@group failfirst` (default se bahar), ek baar chalaye → **5 RED** `A06`.',
    next: 'Aapka final design choice.',
  },
  {
    id: 3, title: 'FE bundle scan', status: 'PASS (report)',
    evidence: 'Sirf counts/filenames: dist me **58** QA chunks; `/home/masood` 12 files, `10.20.30.250` 6, `alphaspace` 19, `sudo` 15, `password` 18, `DiagAdmin` 0. Git: 58 QA pages, 62 commits, 180 secret-like **word** matches (values nahi). Design (apply nahi): QA pages alag build target / `VITE_QA=false` se production dist se bahar.',
    next: 'Ijazat par build target.',
  },
  {
    id: 4, title: 'sudo', status: 'PASS (report)',
    evidence: '`sudo -l`: `(ALL : ALL) ALL` + **ek NOPASSWD helper maujood** — `/home/masood/REACT-snappy/tools/harden-config-cache.sh` (aapke assumption ke ult). FPM ke liye koi entry nahi. Exact rule (aap khud lagayenge): `masood ALL=(root) NOPASSWD: /usr/bin/systemctl reload php8.3-fpm.service`, root 0440, `visudo -c`. Aage `sudo -S` nahi.',
    next: 'Owner applies rule.',
  },
  {
    id: 5, title: 'Old app user REVOKE', status: 'PASS',
    evidence: 'Pehle SHOW GRANTS: ALL PRIVILEGES on roundportal.* (localhost + 127.0.0.1), locked=Y. Per-change dump pehle tha. Ab **REVOKE ALL PRIVILEGES, GRANT OPTION** — baad me sirf `GRANT USAGE`, lock ab bhi **Y**. User delete nahi.',
    next: '—',
  },
  {
    id: 6, title: 'Evidence + GO', status: 'PASS',
    evidence: 'Audit 57 ke 3 bade claims alag script `/tmp/opencode/audit59-verify57.sh` se verify; original + naya dono save (`A13`). Health 200, secret 0. **Production GO nahi** — Gate 1 NOT TESTED.',
    next: 'Owner sign-off.',
  },
]

const COMPARE = [
  ['', 'AI pehla plan (relay row rakho)', 'Owner alternate (APPEND-only)'],
  ['Bcc', 'Relay row Bcc nahi rakhta; APPEND row se bharo', 'APPEND raw me Bcc jaisa hai'],
  ['Date', 'Relay `now()`; APPEND raw Date', 'Sirf raw Date — ek hi source'],
  ['Message-ID', 'Dono rows me same ID → duplicate', 'Ek row, ek ID'],
  ['Fidelity', 'Relay text-only (9328), APPEND full (9329)', 'Exact wire bytes se putRaw'],
  ['SMTP ok, APPEND fail', 'Relay row rehta hai, upstream copy nahi', 'Lokal Sent row hi nahi — clear failure'],
  ['save-to-sent OFF', 'Relay row phir bhi ban jati hai', 'Koi Sent row nahi (intent hona chahiye)'],
  ['Retry/idempotency', 'Dohra APPEND / duplicate rows', 'Message-ID dedupe, ek APPEND'],
  ['Notification', 'Dono rows par gate', 'Ek row par gate'],
]

export default function QaAudit59() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 59 — gate hotfix + design' }]} />
      <PageHeader title="AUDIT 59 — dump path · gate HOTFIX · P0 design review" subtitle="Approved apply + report/design/tests · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <strong>Gate hotfix deployed:</strong> ab immutable onboarding time, IDLE reconnect nahi. P0 sirf design review — koi apply nahi. <strong>Production GO nahi.</strong>
          </div>
          <div className="mb-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <tbody>
                {COMPARE.map((row, i) => (
                  <tr key={i} className={i === 0 ? 'font-semibold text-muted' : 'border-t border-border'}>
                    {row.map((cell, j) => <td key={j} className="py-1 pr-3">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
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
