import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Audit 57: A=FAIL, attribution, regression rollback, backup, designs/tests. No secrets. */
const ITEMS = [
  {
    id: 1, title: 'A — FAIL (do Sent rows, upstream text-only)', status: 'FAIL',
    evidence: 'Ek send se **do** local Sent rows: **9328** = `SmtpGuard.php:932-975` relay (05:12:07, sent_via_webmail=1, has_att=0, 0 attachment rows, gz nahi); **9329** = `ImapProtocol.php:2327+` APPEND (05:12:10, sent_via_webmail=1, has_att=1, 1 attachment, gz nahi). Dono push hue (05:31:07/11 aur 05:31:11/12). Wait karne par upstream 804 INBOX.Sent me **sirf ek** match (uid11) — **256 B text-only, PDF nahi**. Upstream duplicate nahi, lekin incomplete. `SendController.php:68-84` chala hi nahi — wo `sent_via_webmail` set bhi nahi karta; **ALLOW_PORTAL_SEND=false is bug ko rokega nahi**. Evidence `A01,A02`.',
    next: 'P0 fix alag ijazat; flag design wapas liya.',
  },
  {
    id: 2, title: 'Regression — alag script, claim partial rollback', status: 'PASS',
    evidence: '`emails.raw` LENGTH **0** sab rows me. Audit 45 (`d61e561`, 29 Nov 09:15) ne raw band kiya aur clear bhi kiya. gz hamesha row ke BAAD bana: 9302 +16m, 9306 +7m, 9309 +2.5m, 9313 +15m, **9328/9329 me kabhi nahi**. Upstream Sent size == emails.size for 9302/9306/9309/9313; 9328 me upstream **256** vs size **2,870,442**. 5 me se kisi me `email_attachments` row nahi. Audit 55 ka “regression nahi” **partial withdrawn**: raw-disable intentional tha, par local Sent me ab creation par na raw na gz hai aur sync usse restore nahi karta. `B01,B02`.',
    next: 'P0 fix me creation-par bytes.',
  },
  {
    id: 3, title: 'Fix design + fail-first tests (apply nahi)', status: 'PASS (design)',
    evidence: 'Relay jo exact SMTP bytes bhejta hai wohi `BodyStore::putRaw()` creation par; **ek hi** local Sent row (relay wali rakhein, APPEND row suppress); push sirf stored gz bytes APPEND kare (kabhi rebuild nahi), bytes na ho to defer + alert; `sent_via_webmail` skip rules clear; upstream duplicate nahi. **6 skipped fail-first tests** `SentPathSingleRowFailFirstTest.php`: ek row, attachment present, push bytes == stored bytes, upstream == recipient bytes, no duplicate, immediate-open BS with attachment part. “BODYSTRUCTURE 0 bytes” **script artefact** tha — FETCH BS ek `bytes` item hai, tuple nahi (`C01`). Attachment list `ImapProtocol.php:5210-5242` se: stored BS ya DB attachment rows; 9328 me 0 rows → list empty.',
    next: 'Owner approval par activate.',
  },
  {
    id: 4, title: 'Backup — P0 operational', status: 'FAIL',
    evidence: 'Aakhri kamyab backup: **`/var/backups/alphaspace/backup_20261128-042040.ok`** (28 Nov 04:20:40). Failures journal me **26 Nov 22:54** se (PROCESS privilege), 28/29/30 exit-code; 30 Nov 00:02:58 mysqldump 3118 `app`@localhost **locked** (`account_locked=Y` dono hosts). `backup.sh:8` `/etc/alphaspace/mysql-client.cnf` use karta hai — **mode 600 masood:masood, root-owned nahi**; `.env` se bhi DB creds padhta hai. Design (apply nahi): dedicated `backup` user (SELECT, LOCK TABLES, SHOW VIEW, TRIGGER, EVENT, ROUTINES), root-owned 0600 cnf, dono scripts update, failure alert. **2026-12-06 old app user DROP ON HOLD** — naye user se successful backup verify tak.',
    next: 'Backup fix alag ijazat.',
  },
  {
    id: 5, title: 'Notification gate — connected_at galat tha', status: 'FAIL (design gap)',
    evidence: 'Stable `connected_at` column **nahi** — sirf `idle_connected_at`, jo har reconnect par badalta hai (`ImapIdleService.php:599`). Isliye IDLE outage ke dauran aayi mail ab suppress ho jati hai. Design (apply nahi): immutable watermark (`notification_enabled_at` ya `created_at` + recent-UID floor), IDLE timestamp kabhi nahi; `notification.suppressed` ops_event with count. **2 skipped fail-first tests** `NotificationOutageFailFirstTest.php`.',
    next: 'Owner approval par gate fix.',
  },
  {
    id: 6, title: 'BODYSTRUCTURE — MailSo se', status: 'PASS',
    evidence: 'SnappyMail ki apni `MailSo\\Imap\\BodyStructure::NewInstance()` se 50 attachment wali 803 INBOX mails (ek paced connection): `rows 50, attach_count_equal 50, diff 0, parse_fail 0`. Names/types/part IDs match; `EstimatedSize` alag (CRLF normalization). Naive splitter band. `D01,D02`.',
    next: 'Browser test aap karenge.',
  },
  {
    id: 7, title: 'qa pages + EVIDENCE exposure', status: 'PASS (report)',
    evidence: 'Unauth curl: `/` 200, `/qa` 200, `/qa56` 200, `/qa57` 200, `/api/health` 200, `/docs/HANDOFF.md` 200, `/EVIDENCE/...` 200 — sab `text/html`, 652 B = SPA index fallback, **asli file nahi**. `docs/`/`EVIDENCE/` nginx root `/home/masood/snappy-react/dist` ke bahar; route guard client-side only.',
    next: 'Agar chahiye to server-side auth alag task.',
  },
  {
    id: 8, title: 'Deploy sudo + HANDOFF + GO', status: 'PASS (report)',
    evidence: '`tools/deploy-restart` me **koi sudo nahi** — plain `systemctl try-restart` se FPM auth FAIL tha; maine manually password-based `sudo -S` se kiya (NOPASSWD helper nahi, `/etc/sudoers.d/` me NOPASSWD grep empty). HANDOFF me Audit 57, backup HOLD, 3 reminders update. Tests 341 / 326 passed / **15 skipped** (8 naye placeholders). Secret 0, health 200. **Production GO nahi.**',
    next: 'Owner sign-off.',
  },
]

export default function QaAudit57() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 57 — P0 FAIL + backup' }]} />
      <PageHeader title="AUDIT 57 — P0 attribution FAIL · backup · designs/tests" subtitle="Report/design/tests only · koi apply/heal/retry · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>A = FAIL:</strong> ek send → do local Sent rows, upstream copy 256 B text-only. ALLOW_PORTAL_SEND flag is bug ko nahi rokega. Backup bhi FAIL (last OK 28 Nov). <strong>Koi fix nahi kiya. Production GO nahi.</strong>
          </div>
          <div className="space-y-3">
            {ITEMS.map((item) => (
              <div key={item.id} className="rounded-lg border border-border bg-surface/40 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone={item.status.startsWith('FAIL') ? 'danger' : 'success'}>{item.status}</Badge>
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
