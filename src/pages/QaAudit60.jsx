import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Audit 60 — single consolidated plan (Audits 56-59 + approved P0 fix). No secrets. */
const ITEMS = [
  {
    id: 1, title: 'Foundation', status: 'PASS',
    evidence: 'Dump /var/backups/alphaspace/prechange/ mode 700 masood:masood, files 600, last-5 keep. Secrets 0. Health 200. Config 640 masood:www-data.',
    next: '—',
  },
  {
    id: 2, title: 'Gate hotfix deployed', status: 'PASS',
    evidence: 'Immutable created_at gate; idle_connected_at nahi. Suppression ops_event byte-only. 333/326/7 tests. Commit 62f5cfe. Deploy + FPM restart + health 200.',
    next: '—',
  },
  {
    id: 3, title: 'P0 fix design (APPROVED)', status: 'PASS (design)',
    evidence: 'Owner approved (a)-(f). Code apply abhi nahi hua (apply pending). Design: relay no Sent, APPEND single source, putRaw, normalization, push stored gz, idempotency, save-to-sent OFF.',
    next: 'Apply - aapke order.',
  },
  {
    id: 4, title: 'E2E + sabot + suite', status: 'PENDING',
    evidence: 'E2E: outgoing (804->803) done, incoming aayi, open Can_t_get_message fail. Final fix E2E pending. Sabot/deploy/suite pending post-fix.',
    next: 'Post-fix run.',
  },
  {
    id: 5, title: 'Final validation -> Final GO', status: 'PENDING',
    evidence: 'Gate 1 NOT TESTED; Gmail real test pending (aapka action); repair Stage 2 pending; designs pending. Production GO not given.',
    next: 'Final GO decision.',
  },
  {
    id: 6, title: 'Open designs (later)', status: 'DESIGN',
    evidence: 'Sync poison design, BS browser, single-part repair, duplicate apply, theme, repair Stage 2, alerts, MFA, reboot window.',
    next: 'Owner approval per item.',
  },
]

export default function QaAudit60() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 60 - single plan' }]} />
      <PageHeader title="AUDIT 60 - Single consolidated plan (Audits 56-59 + P0 fix)" subtitle="Approved P0 design - E2E pending - no Production GO" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>Current phase:</strong> gate hotfix deployed; P0 fix design approved; apply pending. <strong>Production GO nahi.</strong>
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={item.status === 'PASS' || item.status === 'DESIGN' ? 'success' : item.status === 'PENDING' ? 'warning' : 'danger'}>{item.status}</Badge>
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
