'use client'

import { useState } from 'react'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
type ContentType = 'text/plain' | 'application/json'
type OriginOption = 'same' | 'app' | 'other'
type ServerAcao = 'none' | 'wildcard' | 'app'

const API_ORIGIN = 'https://api.example.com'
const APP_ORIGIN = 'https://app.example.com'
const OTHER_ORIGIN = 'https://other.example.com'

interface CorsPreset {
  label: string
  origin: OriginOption
  method: Method
  contentType: ContentType
  authHeader: boolean
  credentials: boolean
  acao: ServerAcao
  allowMethods: string[]
  allowHeaders: string[]
  allowCredentials: boolean
}

const PRESETS: CorsPreset[] = [
  {
    label: 'Simple GET',
    origin: 'app',
    method: 'GET',
    contentType: 'text/plain',
    authHeader: false,
    credentials: false,
    acao: 'app',
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['content-type'],
    allowCredentials: false,
  },
  {
    label: 'JSON POST (Preflight)',
    origin: 'app',
    method: 'POST',
    contentType: 'application/json',
    authHeader: false,
    credentials: false,
    acao: 'app',
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['content-type'],
    allowCredentials: false,
  },
  {
    label: 'DELETE + Auth Header',
    origin: 'app',
    method: 'DELETE',
    contentType: 'application/json',
    authHeader: true,
    credentials: false,
    acao: 'app',
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['content-type'],
    allowCredentials: false,
  },
  {
    label: 'Credentials + * Trap',
    origin: 'app',
    method: 'GET',
    contentType: 'text/plain',
    authHeader: false,
    credentials: true,
    acao: 'wildcard',
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['content-type'],
    allowCredentials: true,
  },
]

export default function CorsPreflightExplorer() {
  const [origin, setOrigin] = useState<OriginOption>('app')
  const [method, setMethod] = useState<Method>('POST')
  const [contentType, setContentType] = useState<ContentType>('application/json')
  const [authHeader, setAuthHeader] = useState(false)
  const [credentials, setCredentials] = useState(false)

  const [acao, setAcao] = useState<ServerAcao>('app')
  const [allowMethods, setAllowMethods] = useState<string[]>(['GET', 'POST'])
  const [allowHeaders, setAllowHeaders] = useState<string[]>(['content-type'])
  const [allowCredentials, setAllowCredentials] = useState(false)

  const requestOrigin =
    origin === 'same' ? API_ORIGIN : origin === 'app' ? APP_ORIGIN : OTHER_ORIGIN
  const isCrossOrigin = origin !== 'same'

  const preflightReasons: string[] = []
  if (isCrossOrigin) {
    if (method !== 'GET' && method !== 'POST') {
      preflightReasons.push(`Method ${method} is not a simple method`)
    }
    if (contentType === 'application/json') {
      preflightReasons.push('Content-Type: application/json triggers preflight')
    }
    if (authHeader) {
      preflightReasons.push('Custom Authorization header is not safelisted')
    }
  }
  const needsPreflight = isCrossOrigin && preflightReasons.length > 0

  // Evaluate CORS rules
  const acaoValue = acao === 'wildcard' ? '*' : acao === 'app' ? APP_ORIGIN : null
  const errors: string[] = []

  if (isCrossOrigin) {
    if (!acaoValue) {
      errors.push('Missing Access-Control-Allow-Origin header from server.')
    } else if (acaoValue === '*' && credentials) {
      errors.push(
        'Cannot use Access-Control-Allow-Origin: * when credentials/cookies are included. Echo the exact origin instead.'
      )
    } else if (acaoValue !== '*' && acaoValue !== requestOrigin) {
      errors.push(
        `Access-Control-Allow-Origin (${acaoValue}) does not match request Origin (${requestOrigin}).`
      )
    }

    if (credentials && !allowCredentials) {
      errors.push('Credentials included, but Access-Control-Allow-Credentials: true is missing.')
    }

    if (needsPreflight) {
      if (!allowMethods.includes(method)) {
        errors.push(`Preflight failed: ${method} is missing from Access-Control-Allow-Methods.`)
      }
      if (contentType === 'application/json' && !allowHeaders.includes('content-type')) {
        errors.push('Preflight failed: Content-Type is missing from Access-Control-Allow-Headers.')
      }
      if (authHeader && !allowHeaders.includes('authorization')) {
        errors.push('Preflight failed: Authorization is missing from Access-Control-Allow-Headers.')
      }
    }
  }

  const allowed = !isCrossOrigin || errors.length === 0

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  const applyPreset = (preset: CorsPreset) => {
    setOrigin(preset.origin)
    setMethod(preset.method)
    setContentType(preset.contentType)
    setAuthHeader(preset.authHeader)
    setCredentials(preset.credentials)
    setAcao(preset.acao)
    setAllowMethods(preset.allowMethods)
    setAllowHeaders(preset.allowHeaders)
    setAllowCredentials(preset.allowCredentials)
  }

  return (
    <section
      aria-label="Interactive CORS Preflight Explorer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Test When Browsers Trigger OPTIONS Preflight
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="min-h-[40px] touch-manipulation rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 transition hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-primary-400/50 dark:hover:text-primary-300 sm:min-h-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {/* Live Verdict Banner */}
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-4 ${
            allowed
              ? 'border-emerald-500/40 bg-emerald-500/10 dark:border-emerald-400/40 dark:bg-emerald-400/15'
              : 'border-rose-500/40 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-400/15'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`font-mono text-xs font-bold uppercase tracking-wide ${
                allowed
                  ? 'text-emerald-800 dark:text-emerald-200'
                  : 'text-rose-800 dark:text-rose-200'
              }`}
            >
              {!isCrossOrigin
                ? 'ALLOWED · Same-Origin Request'
                : allowed
                  ? needsPreflight
                    ? 'ALLOWED · Preflight + Actual Request Passed'
                    : 'ALLOWED · Simple CORS Request Passed'
                  : 'BLOCKED BY BROWSER CORS POLICY'}
            </span>
            <span className="border-current/25 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold">
              {needsPreflight ? '2 Round Trips (OPTIONS + ' + method + ')' : '1 Round Trip'}
            </span>
          </div>

          {!isCrossOrigin && (
            <p className="mt-1.5 text-xs text-emerald-900 dark:text-emerald-100">
              Origin matches target API (<code className="break-all">{API_ORIGIN}</code>), so CORS
              checks are completely skipped.
            </p>
          )}

          {isCrossOrigin && allowed && (
            <p className="mt-1.5 text-xs text-emerald-900 dark:text-emerald-100">
              {needsPreflight
                ? 'The browser sent OPTIONS first, confirmed allowed origin/method/headers, then sent the real request.'
                : 'No preflight needed! The response headers matched the request origin cleanly.'}
            </p>
          )}

          {errors.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-rose-900 dark:text-rose-100">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Visual Flow */}
        <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-gray-950/70">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              1. Browser
            </div>
            <div className="mt-1.5 break-all font-mono text-xs font-semibold text-gray-900 dark:text-gray-100">
              Origin: {requestOrigin}
            </div>
            <div className="mt-1 font-mono text-[11px] text-gray-600 dark:text-gray-400">
              {method} /orders · {contentType}
              {authHeader ? ' · Authorization' : ''}
              {credentials ? ' · Cookies' : ''}
            </div>
          </div>

          <div className="flex items-center justify-center py-0.5 font-mono text-xs font-bold text-gray-400 dark:text-gray-600">
            <span className="sm:hidden">&darr;</span>
            <span className="hidden sm:inline">&rarr;</span>
          </div>

          <div
            className={`min-w-0 rounded-xl border p-3.5 ${
              needsPreflight
                ? allowed
                  ? 'border-amber-500/50 bg-amber-500/10 dark:border-amber-400/50 dark:bg-amber-400/10'
                  : 'border-rose-500/50 bg-rose-500/10 dark:border-rose-400/50 dark:bg-rose-400/10'
                : 'border-dashed border-gray-300 bg-gray-50/70 dark:border-gray-700 dark:bg-gray-900/50'
            }`}
          >
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">
              2. Preflight (OPTIONS)
            </div>
            <div className="mt-1.5 text-xs font-semibold text-gray-900 dark:text-gray-100">
              {needsPreflight ? 'Sent automatically' : 'Skipped (not needed)'}
            </div>
            <p className="mt-1 text-[11px] text-gray-600 dark:text-gray-400">
              {needsPreflight
                ? preflightReasons[0]
                : isCrossOrigin
                  ? 'Simple method & headers only.'
                  : 'Same-origin request.'}
            </p>
          </div>

          <div className="flex items-center justify-center py-0.5 font-mono text-xs font-bold text-gray-400 dark:text-gray-600">
            <span className="sm:hidden">&darr;</span>
            <span className="hidden sm:inline">&rarr;</span>
          </div>

          <div
            className={`min-w-0 rounded-xl border p-3.5 ${
              !allowed && needsPreflight
                ? 'border-dashed border-rose-400/60 bg-gray-50/60 opacity-60 dark:border-rose-500/40 dark:bg-gray-900/40'
                : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950/70'
            }`}
          >
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              3. Actual Request
            </div>
            <div className="mt-1.5 break-all font-mono text-xs font-semibold text-gray-900 dark:text-gray-100">
              {!allowed && needsPreflight ? 'Never sent!' : `${method} ${API_ORIGIN}/orders`}
            </div>
            <p className="mt-1 text-[11px] text-gray-600 dark:text-gray-400">
              {!allowed && needsPreflight
                ? 'Browser stopped after OPTIONS failed.'
                : allowed
                  ? 'JS can read the response.'
                  : 'Response reached server, but JS blocked from reading it.'}
            </p>
          </div>
        </div>

        {/* Two-column Controls: Request vs Server Response */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="min-w-0 space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70">
            <h2 className="font-display text-sm font-bold text-gray-900 dark:text-gray-100">
              Browser Request
            </h2>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Origin
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['same', 'Same-origin'],
                    ['app', 'app.example.com'],
                    ['other', 'other.example.com'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={origin === value}
                    onClick={() => setOrigin(value)}
                    className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
                      origin === value
                        ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                        : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                HTTP Method
              </legend>
              <div className="grid grid-cols-4 gap-1.5">
                {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={method === m}
                    onClick={() => setMethod(m)}
                    className={`min-h-[40px] touch-manipulation rounded-md border px-2 py-1 font-mono text-xs font-semibold transition sm:min-h-0 ${
                      method === m
                        ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                        : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Content-Type &amp; Extras
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {(['text/plain', 'application/json'] as const).map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    aria-pressed={contentType === ct}
                    onClick={() => setContentType(ct)}
                    className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition sm:min-h-0 ${
                      contentType === ct
                        ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                        : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {ct}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={authHeader}
                  onClick={() => setAuthHeader((v) => !v)}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
                    authHeader
                      ? 'border-amber-500 bg-amber-500/10 text-amber-800 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-200'
                      : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  Authorization header
                </button>
                <button
                  type="button"
                  aria-pressed={credentials}
                  onClick={() => setCredentials((v) => !v)}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
                    credentials
                      ? 'border-amber-500 bg-amber-500/10 text-amber-800 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-200'
                      : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  Send cookies
                </button>
              </div>
            </fieldset>
          </div>

          <div className="min-w-0 space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70">
            <h2 className="font-display text-sm font-bold text-gray-900 dark:text-gray-100">
              API Server Response Headers
            </h2>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Access-Control-Allow-Origin
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['none', 'Omitted'],
                    ['wildcard', '*'],
                    ['app', 'app.example.com'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={acao === value}
                    onClick={() => setAcao(value)}
                    className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition sm:min-h-0 ${
                      acao === value
                        ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                        : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Access-Control-Allow-Methods
              </legend>
              <div className="grid grid-cols-4 gap-1.5">
                {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={allowMethods.includes(m)}
                    onClick={() => toggleItem(allowMethods, m, setAllowMethods)}
                    className={`min-h-[40px] touch-manipulation rounded-md border px-2 py-1 font-mono text-xs font-semibold transition sm:min-h-0 ${
                      allowMethods.includes(m)
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/60 dark:bg-emerald-400/15 dark:text-emerald-300'
                        : 'border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Allow-Headers &amp; Credentials
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {(['content-type', 'authorization'] as const).map((hdr) => (
                  <button
                    key={hdr}
                    type="button"
                    aria-pressed={allowHeaders.includes(hdr)}
                    onClick={() => toggleItem(allowHeaders, hdr, setAllowHeaders)}
                    className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition sm:min-h-0 ${
                      allowHeaders.includes(hdr)
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/60 dark:bg-emerald-400/15 dark:text-emerald-300'
                        : 'border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {hdr}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={allowCredentials}
                  onClick={() => setAllowCredentials((v) => !v)}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
                    allowCredentials
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/60 dark:bg-emerald-400/15 dark:text-emerald-300'
                      : 'border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}
                >
                  Allow-Credentials: {allowCredentials ? 'true' : 'false'}
                </button>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </section>
  )
}
