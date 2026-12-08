import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Audit 66 — PACKAGE A3 start + report (read-only evidence; honest NOT TESTED; no production data; no `Production GO`; no secrets). */

const FACTS = [
  '**WORK-PACKAGE PROTOCOL applied.** Package A1 read-only values + A2 root cause (`docs/PACKAGE-A-REGISTER.md`). **A3 instrumentation+fix is the task (not a blocker); `failed_jobs=243`.**',
  '`retry_after` redis=**420**,db=320. worker `--timeout=280`,`--tries=3`,`--sleep=3`,`--max-time=3600`. job `$timeout=180`,`$tries=3`,`$backoff=10`,`$uniqueFor=900`,`ShouldBeUnique`. **420>280>180.**',
  '**`failed_jobs=243`,`new1h=0`,`new24h=78`,`last=2026-12-01 16:18`,`PDOException 1062=186`,`Timeout=55`,`IMAP=2`.** not proven stopped. **`804 INBOX.Sent` `16 vs 18`.**',
  '**A2:** timeout kills worker; **stale `running`,`finished_at NULL=185`,`outcome=timeout=0`,no reaper,`uniqueFor=900`.** `finished_at NULL` oldest ~**8081 min**. `sync.stuck=40`. `sync_runs 548/565/32`.',
  '`sync_runs` cols `id,email_account_id,started_at,finished_at,outcome,duration_ms,emails_fetched,error,correlation_id,created_at,updated_at`. **NO phase cols.** no `current_uid`/`current_size`. no time-budget. no reaper.',
  '`SyncBudget` = `sync_max_mb`, NOT time budget. `recentPhase` vs `backfill`. **no `@group failfirst` removed.** `tests=333/326/7/0`. `tests/FailFirst` NOT in `phpunit.xml`.',
]

const A3 = [
  '**(0) instrumentation FIRST:** `sync_runs`/`ops_event` **phase timings** (connect/select/search/fetch/insert) + **`current_uid`,`current_size`,phase byte-only.** migration → `docs/OWNER-QUEUE.md`, else `ops_event`. **no secrets/content.**',
  '**(a) per-run time budget < job `$timeout=180`/worker `280`:** on budget **persist watermark/progress + graceful stop.**',
  '**(b) stale `running` reaper:** `sync_runs outcome=running + finished_at NULL + N min` → **`outcome=timeout`,`finished_at`,release unique lock.** (now `finished_at NULL=185`,`outcome=timeout=0`).',
  '**(c) big-mail `size cap`:** quarantine/skip; **not kill run.** (`804 Sent 11MB`/`2.8MB`).',
  '**(d) `retry_after=420 > worker 280 > job 180 + buffer`.** confirm no double-run.',
  '**(e) `reconcile-stuck` correct; `sync.stuck`.** `P0-3 ingest.row_failed`.',
  '**fail-first test FIRST.** per-change `dump_ro` dump. separate commit. `tools/deploy-restart`. then measure.',
]

const PROTOCOL = [
  'every turn output=work; register only at package end **≤15**; no secrets; no prod data; **not skip order.**',
  '**missing measurement = instrumentation task; NOT blocker.**',
  '**stuck once → one `docs/OWNER-QUEUE.md` line + next package.**',
  '**never skip order via "conflict"; do non-conflicting.**',
  'then **PACKAGE B/C/D.** no `Production GO`. no `MFA`... `MFA` implemented.',
]

export default function QaAudit66() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 66 — PACKAGE A3' }]} />
      <PageHeader title="AUDIT 66 — PACKAGE A3 start + report" subtitle="read-only + honest · no production data · no `Production GO` · no secrets · Q&A AUDIT style" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm"><strong>`failed_jobs=243`. stale `running`,`finished_at NULL=185`,`outcome=timeout=0`,no reaper.</strong> A3 not applied. no `Production GO`. no production data. no secrets.</div>
          <Sec title="A1/A2 facts (read-only)" items={FACTS} />
          <Sec title="A3 instrumentation + fix (not applied; fail-first first)" items={A3} />
          <Sec title="WORK-PACKAGE PROTOCOL" items={PROTOCOL} />
          <div className="mt-4 flex gap-2"><Badge tone="warning">NOT TESTED</Badge><span className="text-xs">A3 not applied; not claiming; no GO</span></div>
        </CardBody>
      </Card>
    </div>
  )
}

function Sec({ title, items }) { return <div className="mb-4 rounded-lg border border-border p-3"><div className="mb-2 text-sm font-semibold">{title}</div><ul className="space-y-1">{items.map((it, i) => <li key={i} className="whitespace-pre-wrap font-mono text-xs text-muted">• {it}</li>)}</ul></div> }
