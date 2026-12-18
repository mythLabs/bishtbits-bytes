'use client'

import { useState } from 'react'

type Platform = 'aws' | 'cloudflare' | 'k8s' | 'gcp' | 'custom'
type KeyChoice = 'rsa' | 'p256' | 'p384' | 'unsure'
type ClientType = 'browsers' | 'windows' | 'legacy'
type TrustMode = 'public' | 'pinned' | 'private'

interface Preset {
  label: string
  platform: Platform
  keyChoice: KeyChoice
  client: ClientType
  trustMode: TrustMode
}

interface Assessment {
  headline: string
  badge: string
  tone: 'safe' | 'auto' | 'warn' | 'action'
  why: string
  nextStep: string
  command?: string
}

const PRESETS: Preset[] = [
  {
    label: 'AWS CloudFront',
    platform: 'aws',
    keyChoice: 'p256',
    client: 'browsers',
    trustMode: 'public',
  },
  {
    label: 'Cloudflare Edge',
    platform: 'cloudflare',
    keyChoice: 'unsure',
    client: 'browsers',
    trustMode: 'public',
  },
  {
    label: 'K8s + cert-manager',
    platform: 'k8s',
    keyChoice: 'p256',
    client: 'browsers',
    trustMode: 'public',
  },
  {
    label: 'Google Cloud / GTS',
    platform: 'gcp',
    keyChoice: 'unsure',
    client: 'browsers',
    trustMode: 'pinned',
  },
  {
    label: 'Windows API Client',
    platform: 'aws',
    keyChoice: 'p256',
    client: 'windows',
    trustMode: 'public',
  },
]

function getDeadline(client: ClientType): string {
  return client === 'windows' ? 'February 23, 2027 (Windows)' : 'March 15, 2027 (Browsers)'
}

function getCheckCommand(platform: Platform): string {
  if (platform === 'aws') {
    return 'aws acm list-certificates --region us-east-1 --includes keyTypes=EC_prime256v1'
  }
  if (platform === 'k8s') {
    return 'kubectl get certificates -A -o custom-columns=NS:.metadata.namespace,NAME:.metadata.name,ALG:.spec.privateKey.algorithm,SIZE:.spec.privateKey.size'
  }
  return 'openssl s_client -connect example.com:443 -servername example.com -showcerts </dev/null 2>/dev/null | openssl x509 -noout -issuer -text | grep -E "Issuer:|ASN1 OID:"'
}

function assessStack(
  platform: Platform,
  keyChoice: KeyChoice,
  client: ClientType,
  trustMode: TrustMode
): Assessment {
  const deadline = getDeadline(client)
  const command = getCheckCommand(platform)

  if (trustMode === 'private') {
    return {
      headline: 'Unaffected by Public Browser Cutoffs',
      badge: 'Safe (Private PKI)',
      tone: 'safe',
      why: 'Private CAs installed only inside your own network or cluster are outside the Chrome, Apple, Mozilla, and Microsoft public root programs.',
      nextStep:
        'Keep your internal PKI on track for P-384 and CNSA 2.0 over time, and enable TLS 1.3 where supported, without rushing for the March 2027 public deadline.',
    }
  }

  if (trustMode === 'pinned') {
    return {
      headline: 'High Risk of Outage — Remove Certificate Pinning',
      badge: 'Action Required',
      tone: 'action',
      why: 'Public CAs (such as Google Trust Services replacing WE1–WE5 with WE6–WE10 and Cloudflare reissuing 100M+ certs) are rotating intermediates ahead of March 15, 2027. Any app or cluster pinning an old intermediate will fail as soon as rotation happens.',
      nextStep:
        'Remove hardcoded intermediate CA pins from mobile apps, SDKs, or Kubernetes configs before CAs rotate, or switch to trusting the OS/system root store.',
      command,
    }
  }

  if (keyChoice === 'p384') {
    if (client === 'legacy') {
      return {
        headline: 'Check Older Client Compatibility for P-384',
        badge: 'Verify Clients',
        tone: 'warn',
        why: 'P-384 clears the 2027 CA distrust deadlines and meets NSA interim guidelines, but very old embedded IoT devices or legacy TLS libraries sometimes fail P-384 handshakes.',
        nextStep:
          'Test your oldest devices against a staging P-384 endpoint first. If any fail, serve RSA-2048/3072 on that endpoint instead.',
        command,
      }
    }
    return {
      headline: 'Ready for the 2027 Cutoff',
      badge: 'Safe Past Mar 2027',
      tone: 'safe',
      why: 'P-384 certificates chain to P-384 roots/intermediates (such as Amazon Root CA 4 or Let’s Encrypt E-series) and meet the NSA PP-26-4956 interim baseline.',
      nextStep:
        'Ensure TLS 1.3 is enabled on your CDN or load balancer so live connections also get hybrid post-quantum key exchange protection.',
      command,
    }
  }

  if (keyChoice === 'rsa') {
    return {
      headline: 'Not Blocked by the March 2027 P-256 Rule',
      badge: 'Safe for Mar 2027',
      tone: 'safe',
      why: 'The February/March 2027 distrust rules specifically target ECDSA P-256 Certificate Authorities—standard RSA chains (like ACM default RSA-2048 on Amazon Root CA 1) remain trusted.',
      nextStep:
        'Keep TLS 1.3 enabled for hybrid post-quantum key exchange, and plan to upgrade RSA-2048 workloads to RSA-3072+ or P-384 for long-term compliance.',
      command,
    }
  }

  if (platform === 'cloudflare' && keyChoice === 'unsure') {
    return {
      headline: 'Cloudflare Is Auto-Migrating Managed Certificates',
      badge: 'Auto-Managed',
      tone: 'auto',
      why: 'Under Project Quantum Leap, Cloudflare is automatically reissuing 100M+ managed visitor-facing certificates away from P-256 to P-384 by January 15, 2027.',
      nextStep:
        'Verify you do not upload custom P-256-chained origin/edge certificates manually, and keep Universal SSL + TLS 1.3 enabled.',
      command,
    }
  }

  if (platform === 'k8s') {
    return {
      headline: `Check Your Issuer & Switch cert-manager to P-384`,
      badge: keyChoice === 'p256' ? `Action Before ${deadline}` : 'Audit Needed',
      tone: keyChoice === 'p256' ? 'action' : 'warn',
      why: 'Let’s Encrypt’s CAs already use P-384 (safe), while other ACME CAs like GTS WE1–WE5 are retiring P-256 intermediates by March 15, 2027. Note that cert-manager defaults ECDSA private keys to size 256 unless specified.',
      nextStep:
        'Inspect which CA signs your Ingress/Gateway certs, avoid pinning intermediates, and set privateKey.algorithm: ECDSA with size: 384 (or RSA) on Certificate resources.',
      command,
    }
  }

  if (platform === 'aws') {
    return {
      headline:
        keyChoice === 'p256'
          ? `Rotate P-256 ACM Certs Before ${deadline}`
          : 'Audit ACM Certificates in us-east-1 & App Regions',
      badge: keyChoice === 'p256' ? `Action Before ${deadline}` : 'Audit Needed',
      tone: keyChoice === 'p256' ? 'action' : 'warn',
      why:
        client === 'windows'
          ? 'Public ACM ECDSA P-256 certs often chain to Amazon Root CA 3 (a P-256 root). Windows drops P-256 root trust on February 23, 2027—causing silent failures in Windows API clients before browsers warn.'
          : 'Public ACM ECDSA P-256 certs often chain to Amazon Root CA 3 (a P-256 root), which browsers will block starting March 15, 2027. Remember CloudFront reads ACM certs exclusively from us-east-1.',
      nextStep:
        client === 'legacy'
          ? 'Audit us-east-1 (CloudFront) and regional ALBs for EC_prime256v1, then migrate to RSA_2048/3072 for older clients or EC_secp384r1 where supported.'
          : 'Audit us-east-1 (for CloudFront) and ALB regions for EC_prime256v1, provision EC_secp384r1 (Amazon Root CA 4) or RSA replacements, and keep CloudFront on a TLS 1.3 policy.',
      command,
    }
  }

  if (platform === 'gcp') {
    return {
      headline: 'Verify GTS Intermediates Are Moving to WE6+ (P-384)',
      badge: keyChoice === 'p256' ? `Action Before ${deadline}` : 'Auto-Migrating',
      tone: keyChoice === 'p256' ? 'warn' : 'auto',
      why: 'Google Trust Services is revoking legacy P-256 intermediates (WE1–WE5) on or before March 15, 2027 and moving managed issuance to P-384 (WE6–WE10) and RSA-4096.',
      nextStep:
        'Ensure Google Cloud Certificate Manager / ACME clients do not request or pin legacy P-256 chains, and switch leaf profiles to P-384 where supported.',
      command,
    }
  }

  return {
    headline: `Inspect Your Full CA Chain Before ${deadline}`,
    badge: keyChoice === 'p256' ? `Action Before ${deadline}` : 'Audit Needed',
    tone: keyChoice === 'p256' ? 'action' : 'warn',
    why: 'Even if your leaf cert looks fine, browsers (March 15, 2027) and Windows (February 23, 2027) will reject any public TLS chain containing a P-256 CA or intermediate.',
    nextStep:
      'Run an OpenSSL chain check on your public hostname, verify every CA certificate above your leaf uses P-384 or RSA, and enable TLS 1.3 with hybrid PQC key exchange.',
    command,
  }
}

export default function TlsReadinessChecker() {
  const [platform, setPlatform] = useState<Platform>('aws')
  const [keyChoice, setKeyChoice] = useState<KeyChoice>('p256')
  const [client, setClient] = useState<ClientType>('browsers')
  const [trustMode, setTrustMode] = useState<TrustMode>('public')

  const result = assessStack(platform, keyChoice, client, trustMode)

  const badgeStyles =
    result.tone === 'safe'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300'
      : result.tone === 'auto'
        ? 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-300'
        : result.tone === 'warn'
          ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300'
          : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/15 dark:text-rose-300'

  return (
    <section
      aria-label="Interactive 2027 TLS Readiness Checker"
      className="not-prose my-6 overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50/80 px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900/90">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-700 dark:text-gray-200">
            Interactive Check: Is Your Stack Ready for Early 2027?
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-gray-600 dark:text-gray-400">Presets:</span>
          {PRESETS.map((preset) => {
            const active =
              platform === preset.platform &&
              keyChoice === preset.keyChoice &&
              client === preset.client &&
              trustMode === preset.trustMode
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPlatform(preset.platform)
                  setKeyChoice(preset.keyChoice)
                  setClient(preset.client)
                  setTrustMode(preset.trustMode)
                }}
                aria-pressed={active}
                className={`min-h-[36px] rounded-md border px-2.5 py-1 text-[11px] font-medium transition sm:min-h-0 sm:px-2 sm:py-0.5 ${
                  active
                    ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              1. Where does HTTPS terminate?
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'aws', label: 'AWS CloudFront / ALB' },
                  { id: 'cloudflare', label: 'Cloudflare' },
                  { id: 'k8s', label: 'Kubernetes (cert-manager)' },
                  { id: 'gcp', label: 'Google Cloud / GTS' },
                  { id: 'custom', label: 'Nginx / Custom Origin' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPlatform(opt.id)}
                  aria-pressed={platform === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    platform === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              2. Certificate key / curve
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'p256', label: 'ECDSA P-256' },
                  { id: 'p384', label: 'ECDSA P-384' },
                  { id: 'rsa', label: 'RSA (2048 / 3072+)' },
                  { id: 'unsure', label: 'Managed / Not sure' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setKeyChoice(opt.id)}
                  aria-pressed={keyChoice === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    keyChoice === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              3. Who connects to it?
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'browsers', label: 'Modern web browsers' },
                  { id: 'windows', label: 'Windows apps / APIs' },
                  { id: 'legacy', label: 'Older IoT / legacy SDKs' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setClient(opt.id)}
                  aria-pressed={client === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    client === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              4. Trust &amp; pinning setup
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'public', label: 'Public CA (no pinning)' },
                  { id: 'pinned', label: 'Pinned intermediate CA' },
                  { id: 'private', label: 'Internal private PKI' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTrustMode(opt.id)}
                  aria-pressed={trustMode === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    trustMode === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                Assessment
              </div>
              <div className="mt-0.5 text-base font-bold text-gray-900 dark:text-gray-100">
                {result.headline}
              </div>
            </div>
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badgeStyles}`}
            >
              {result.badge}
            </span>
          </div>

          <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
            <p>
              <strong className="text-gray-900 dark:text-gray-100">Why:</strong> {result.why}
            </p>
            <p>
              <strong className="text-gray-900 dark:text-gray-100">Recommended next step:</strong>{' '}
              {result.nextStep}
            </p>
            {result.command && (
              <div className="mt-2 overflow-x-auto rounded-md border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-[11px] text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                <code>{result.command}</code>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
