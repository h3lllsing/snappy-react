import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** DESIGN + PLAN only — no production change. Nextcloud-like UI for portal + webmail. */
const ITEMS = [
  {
    id: 1, title: 'REPORT 1 — SnappyMail 2.38.2 theme mechanism', status: 'PASS',
    evidence: '`application.ini:14 theme = "Default"`, `:17 allow_themes = On`, `:18 allow_user_background = Off`. Themes directory `public/webmail/snappymail/v/2.38.2/themes/` me 23 built-in themes hain (Default, BlackWood, BlurredDark, DarkShine, Linen, A…). Custom theme path `data/_data_/_default_/themes/` (abhi khali) — `Themes.php:58` `APP_INDEX_ROOT_PATH.themes` custom ke liye. Per-user theme `Config()->Get("webmail","theme","Default")` se aati hai (user settings storage me). **`Themes.php:117` me Nextcloud integration bhi hai** — `\OC::$SERVERROOT . "/themes/"` aur `@nextcloud` → `snappymail/style.css` mapping; matlab Nextcloud-style theme support already maujood hai, naya banana padega. CSS variables: ~60+ `--*-clr/--*-color/--*-radius` tokens (border, btn, dialog, dropdown, folders…) — CSS-variable heavy hai, lekin list/compose/message view abhi bhi dedicated selectors rakhte hain. Runtime light/dark: `allow_themes=On` se user settings par do themes ke beech switch, ya global `theme` change; CSS class toggle se nahi — do CSS theme files. Update par custom theme `data/_data_/_default_/themes/` me rehti hai (versioned app dir se alag), par backup me include karna padega.',
    next: 'Aapka Nextcloud screenshot aaye to tokens final.',
  },
  {
    id: 2, title: 'REPORT 2 — portal FE styling + CSP', status: 'PASS',
    evidence: 'FE Tailwind CSS v4 (`@import "tailwindcss"`, `@tailwindcss/vite`), `src/index.css:3` `@custom-variant dark (&:where(.dark, .dark *))`, `:27 .dark { color-scheme: dark; }` — dark CSS maujood hai par **mode persistence nahi** (localStorage/cookie/documentElement.classList koi nahi mila) → abhi static/class-based hai. Response header me CSP **nahi** mila (sirf X-Frame-Options SAMEORIGIN) — style-src/font-src/nonce se koi block nahi hai; phir bhi nonce-based CSP plan me rakhenge. Fonts: `index.html:8-9` external `fonts.bunny.net` (instrument-sans) → self-host options: woff2 ko `dist/fonts/` me copy + `@font-face` with `font-display: swap` (no external request, offline-safe).',
    next: '—',
  },
  {
    id: 3, title: 'DESIGN 3 — single-source theme sync', status: 'PASS (design)',
    evidence: 'Single source = portal. Mode enum `auto|light|dark`. Storage: `localStorage["portal_theme"]` + cookie `portal_theme` (SameSite=Lax, Path=/, HttpOnly **no** — iframe ko chahiye, Secure jab HTTPS; koi secret nahi). Portal boot par inline script (head me, paint se pehle) DOM me `data-theme`/`.dark` lagata hai → FOUC nahi. iframe ko `postMessage({type:"portal-theme",mode,effective}, origin)` — origin allow-list (location.origin hi), payload allow-list sirf 2 keys. SnappyMail `portal-theme` plugin: cookie pe **first paint** par theme CSS inject karta hai (before render) aur message par effective mode update karta hai. `prefers-color-scheme` auto mode ke liye portal resolve karta hai, iframe ko effective bhejta hai. Login page bhi prefers-color-scheme follow karegi.',
    next: 'Implement alag deploy (P1 sent-folder ke baad).',
  },
  {
    id: 4, title: 'REPORT 4 — 800 mailboxes', status: 'PASS',
    evidence: 'SnappyMail theme setting global default (`application.ini theme`) ya per-user `webmail.theme` hai — **per-account/per-mailbox nahi**. Isliye naya mailbox khud global theme inherit karega; 800 mailboxes me koi per-account theme migration nahi. Portal mode bhi user-level hai, account-level nahi — design simple.',
    next: '—',
  },
  {
    id: 5, title: 'DESIGN 5 — license + token table', status: 'PASS (design)',
    evidence: 'Nextcloud ka code/CSS/logo/assets **copy nahi** — bas visual language (spacing, radius, calm surfaces) aur apne CSS tokens; icons Lucide/MDI (existing deps). Token set (light/dark): primary #2563eb / #60a5fa, background #f6f7fb / #0b0b10, surface #ffffff / #15161d, text #1f2430 / #e7e9ee, border #d9dde7 / #2a2d38, radius 10px/10px, spacing 4px scale, focus ring 2px #2563eb / #93c5fd. WCAG AA: body text #1f2430 on #ffffff ≈ 14:1; dark #e7e9ee on #15161d ≈ 14:1; primary #2563eb on white ≈ 5.2:1 (AA pass normal text); muted text ≥4.5:1 target; focus ring ≥3:1 against adjacent surface. Final tokens screenshot ke baad lock honge.',
    next: 'Aap Nextcloud screenshot doon → tokens final.',
  },
  {
    id: 6, title: 'PLAN 6 — rollout', status: 'PASS (plan)',
    evidence: 'Phase 1: localStorage + cookie + FE toggle + SnappyMail portal-theme plugin; **koi DB change nahi**; global default set. Phase 2: `users.theme_mode` nullable column migration — sirf migration user se, aapki maujoodgi me; backfill null = auto. Deploy: nayi FE build alag directory (`dist-theme-<stamp>`) → nginx symlink `dist` swap → verify → rollback = purana symlink wapas. SnappyMail custom theme apne git repo me (version control), backup me include. Ye kaam P1 sent-folder fix ke **baad** alag deploy hoga — ek hi deploy me nahi.',
    next: 'P1 done + screenshot → Phase 1 ijazat.',
  },
  {
    id: 7, title: 'PLAN 7 — local preview', status: 'PASS (plan)',
    evidence: 'Alag loopback nginx location/port (e.g. 127.0.0.1:8099) jo nayi `dist-theme-<stamp>` serve kare; test data par (staging DB `roundportal_staging`, .env.staging), **production DB me koi write nahi**. SnappyMail preview alag iframe URL + test session (portal SSO token staging se). Light aur dark ke screenshots `docs/UI-PREVIEW/` me (sirf local). Production symlink tabhi swap jab aap approve karein.',
    next: 'Screenshot + approve par preview setup.',
  },
]

export default function QaAudit43() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 43 — theme design' }]} />
      <PageHeader title="DESIGN + PLAN — Nextcloud-like UI (portal + webmail)" subtitle="Report-only + design · production change nahi · sent-folder P1 se pehle nahi · koi secret nahi" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            <strong>7 PASS · Context ~55%.</strong> Sirf design/plan — koi file/DB/config change nahi. P1 sent-folder kaam pehle, ye uske sath same deploy me nahi jayega. **Production GO nahi.**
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
