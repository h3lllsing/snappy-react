import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Incident STEP 5a-5c + (c3) report only. 5d onwards pending. No secrets. */
const ITEMS = [
  {
    id: 1, title: '(c3) attachment/body file report — no heal/delete', status: 'PASS',
    evidence: '`email_attachments`: rows **210**, `path IS NULL/=""` = **0**, distinct paths **198**, distinct content_hash **103**. ID 1108 (8 MiB test attachment) **ab bhi 210 rows me hai**, aur uska path **empty nahi** — 02:01 dump se restore ke baad wahi row maujood hai (purana "lazy 0" sahi tha kyunki restore ke waqt path populated tha). Path→file check: **210/210 paths disk par maujood** (198 regular files + 12 symlink-type entries; pehle `find -type f` 198 dikha tha, isliye 12 "missing" ka difference tha). Body gz files 1046 vs rows 1035 = 11 extra by count; hash-based compare me **13 extra hashes** (naam + mtime niche). Koi delete/heal nahi kiya (rules 12/13).',
    next: 'Agar aap extra body files hatana chahein to alag ijazat — abhi touch nahi kiya.',
  },
  {
    id: 2, title: '5a — prohibitDestructiveCommands', status: 'PASS',
    evidence: 'DB dump/snapshot pehle; `.bak` `app/Providers/AppServiceProvider.php.bak.20261129-040905`. `AppServiceProvider::boot()` me `DB::prohibitDestructiveCommands($this->app->isProduction())` add. Test `DestructiveCommandGuardTest`: sqlite in-memory, production env set karke `DB::prohibitDestructiveCommands(true)` (boot jaisa) aur reflection se `FreshCommand::isProhibited(true)` **assertTrue** — **koi artisan migrate/db:wipe nahi chalayi**, sqlite par bhi nahi. Do test-fix commits ke baad final tests **263/263 PASS**.',
    next: '—',
  },
  {
    id: 3, title: '5b — clean-shell config', status: 'PASS',
    evidence: '`env -i PATH=... HOME=... bash -c "umask 0137; php artisan config:clear; php artisan config:cache"` — koi `DB_DATABASE` override nahi. Verify: `db=roundportal`, `env=production`, `APP_DEBUG=false`, `bootstrap/cache/config.php` **640 masood:www-data**, mtime 04:09:53. `systemctl reload php8.3-fpm` OK. Tests ke baad bhi config cached aur DB roundportal hi hai.',
    next: '—',
  },
  {
    id: 4, title: '5c — safe-artisan wrapper', status: 'PASS',
    evidence: 'Naya `/home/masood/REACT-snappy/tools/safe-artisan`: har call par resolved DB name echo; production `roundportal` par `migrate:fresh|refresh|reset|rollback`, `db:wipe` **block**. Smoke: `route:list` 86 lines chal gaya; `migrate:fresh --force` → `safe-artisan db=roundportal` + `BLOCKED: ...` (exit 1) — **actually migrate nahi chala**. HANDOFF me rule 15 add: artisan sirf is wrapper se (.bak + diff). Commits: `2dbd2a5`, `bbc1bc8`.',
    next: '—',
  },
]

const EXTRA = [
  ['1230c52259cf548228ccede87d59f381fa1d9cf26715516575f5058cf61153a2.gz', '2026-11-28T03:19:04Z'],
  ['1fa51f6b0dfa954fd7a0390ca09a40588fdc48f7cf0fe75e4b21f8e0866737b8.gz', '2026-11-28T03:19:04Z'],
  ['37570115963cd426b03fe12af4d0cc6b06a032968b5f4bc6d5ffbfdce2424500.gz', '2026-11-28T03:19:08Z'],
  ['4a0d9f72b3a714ee3411e7fbbae3540ae72334fd1fe76e0f6f3b8a64fd44a1e9.gz', '2026-11-28T03:19:05Z'],
  ['625490cf9e7eab877265cb7509ac79a4fb685980b8789827d51c3c2c6d3db5bc.gz', '2026-11-28T03:19:04Z'],
  ['6ef19fa00fd2cd8cd62da309d273e9029102a03b8e525cd836f492b014d4a699.gz', '2026-11-28T03:19:08Z'],
  ['72faa7baf9c64e9f9e126eb819be0cee45995fd345cd49d142375a7c197b1eff.gz', '2026-11-28T03:19:05Z'],
  ['9b7f89b1899c3370bb4e2b8fd83a51eedb44050cf8ad771e6227b16acd0fc21f.gz', '2026-11-28T03:19:04Z'],
  ['a12e5a7243c940af62d14f05eed8dd90dbd0d584879296f34f5931e7cc44cc17.gz', '2026-11-28T03:19:04Z'],
  ['bf905d5594fd9d5689d1196698f4f5f85344db629bffaab274fce6f1e28a5838.gz', '2026-11-28T03:19:08Z'],
  ['c2513d41b65b31ba56f69c3ace9790e6f29a62f5a51db838684cabf25341b511.gz', '2026-11-28T03:19:04Z'],
  ['c5ea2ca7f031974770186c610b3a5d2851663d26f1f1ab16703cac9fa2b885c9.gz', '2026-11-28T03:19:04Z'],
  ['f7efab305ce3c7070a130833c925b3785e1dc92ea5654cdd38a561cf5101c2f7.gz', '2026-11-28T03:19:08Z'],
]

export default function QaAudit37() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 37 — Incident STEP 5a-5c' }]} />
      <PageHeader title="INCIDENT — STEP 5a, 5b, 5c + (c3) report" subtitle="Destructive guard · clean config · safe-artisan · attachment/body file report · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">
            <strong>STEP 5a–5c complete. Context ~55%.</strong> 5d–5i abhi nahi kiye — aapke "agla step" par hi. Writers band, health 503 expected, **Production GO nahi**.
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
      <Card>
        <CardBody>
          <h2 className="mb-2 text-sm font-semibold">13 extra body files (report only — no delete)</h2>
          <div className="space-y-0.5 font-mono text-[10px] text-muted">
            {EXTRA.map(([n, t]) => <div key={n} className="flex gap-2"><span>{n}</span><span>{t}</span></div>)}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
