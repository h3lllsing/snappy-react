import { Badge, Card, CardBody, PageHeader } from '../components/ui'
import { Breadcrumbs } from '../components/layout/AppShell'

/** Audit 65 — P0-4 `:587`/`:465` diagnose (read-only; no change; no credential print; no `Production GO`; no production data). */

const EVIDENCE = [
  'P0-4 evidence (26 Nov Gmail-delivered mail): `Authentication-Results` **`SPF=pass DKIM=pass DMARC=pass`**; `Received from srva1.nicways.co.uk [15.204.197.218]`; **hamara public IP `175.107.222.1`**; `HELO/EHLO helo=[10.20.30.250]`; **OLD PATH PHP direct SMTP; relay NOT present then.**',
  '`getent hosts mail.alphatach.com srva1.nicways.co.uk` -> `15.204.197.218`. `mail.alphatach.com`=`srva1.nicways.co.uk`. `mail.alphatach.com` still `15.204.197.218`.',
  '`803`,`804`: `smtp_host=mail.alphatach.com`, **`smtp_port=587`, `smtp_encryption=tls`.** host/port/enc only; no creds. relay uses DB `mail.alphatach.com:587/tls`.',
]

const TCP = [
  'paced `timeout 8`, sleep 2: `15.204.197.218` **`:587 FAIL`, `:465 OK`, `:25 FAIL`**; `srva1.nicways.co.uk` **`:587 FAIL`, `:465 OK`, `:25 FAIL`.**',
  '`465` TLS `CONNECTION ESTABLISHED`, `TLSv1.3`, `TLS_AES_256_GCM_SHA384`.',
  '`ip route` `default 10.20.30.1 wlp4s0`, `10.20.28.0/22 wlp4s0 src 10.20.30.250`. **`enp0s31f6 DOWN`; Wi-Fi `wlp4s0` `10.20.30.250`.**',
  '`ufw status verbose` + `iptables -S OUTPUT` NOT RUN (user + no sudo; can\'t check REJECT).',
]

const RELAY = [
  '`SmtpGuard::connectUpstream` `:962`. `status=active`; `host`/`port`/`encryption`; `ssl/tls/starttls`; **TLS `verify_peer`,`verify_peer_name`,`allow_self_signed=false`,SNI,`peer_name`.** timeout 15; `STARTTLS`; `AUTH PLAIN`. `relay 127.0.0.1:2525`.',
  '**`451 4.4.1 Upstream SMTP unavailable` = post-auth upstream connectivity, not necessarily credentials.** stderr `SMTP relay upstream failure`. `:587` blocked in this env; `:465` reachable.',
  '`AUTH LOGIN` fallback: relay `readAuth PLAIN+LOGIN`; client `PLAIN→LOGIN` when `PLAIN` got `451`, **NOT wrong-credential retry.**',
  'last 7d `mail.send_denied=0`, `mail.send_denied_smtp_auth=0`, `smtp.relay_down=4`. no `mail.send_denied` retry-storm.',
]

const DECISION = [
  '**P0-4 OWNER-DEPENDENT TRACK.** `:587` not proven; `:465` reachable + TLS1.3; provider **alt `465`/`2525`.**',
  '**Can\'t change `smtp_port=587→465`+`tls→ssl`, can\'t `ufw`/`iptables`, can\'t whitelist `175.107.222.1`, no production data.**',
  'after my-PC + other-PC/hotspot + REJECT check: **provider whitelist `175.107.222.1` OR alt `465`;** confirm host. NOT TESTED.',
]

const GMAIL = [
  '**When `587` chale:** SnappyMail `804` -> my Gmail; user provides only `Authentication-Results` + `Received` lines; re-check `SPF/DKIM/DMARC=pass`. NOT TESTED. no credential print.',
]

export default function QaAudit65() {
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Q&A Audit 65 — P0-4 :587/:465' }]} />
      <PageHeader title="AUDIT 65 — P0-4 `:587`/`:465` diagnose" subtitle="read-only · no change · no credential print · no production data · no `Production GO` · NOT TESTED" />
      <Card>
        <CardBody>
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm"><strong>`587_fail`, `465_ok`, `25_fail`.</strong> `mail.alphatach.com=15.204.197.218`. `803/804 587/tls`. `451`. no change. no secrets. **no `Production GO`.**</div>
          <Sec title="P0-4 new evidence" items={EVIDENCE} />
          <Sec title="Paced TCP + route" items={TCP} />
          <Sec title="Relay upstream + 451 + AUTH LOGIN + counts" items={RELAY} />
          <Sec title="Decision (after other-PC)" items={DECISION} />
          <Sec title="When 587 chale -> Gmail" items={GMAIL} />
          <div className="mt-4 flex gap-2"><Badge tone="warning">NOT TESTED</Badge><span className="text-xs">P0-4 owner; not tested; no GO</span></div>
        </CardBody>
      </Card>
    </div>
  )
}

function Sec({ title, items }) { return <div className="mb-4 rounded-lg border border-border p-3"><div className="mb-2 text-sm font-semibold">{title}</div><ul className="space-y-1">{items.map((it, i) => <li key={i} className="whitespace-pre-wrap font-mono text-xs text-muted">• {it}</li>)}</ul></div> }
