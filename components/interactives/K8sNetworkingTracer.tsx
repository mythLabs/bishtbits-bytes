'use client'

import { useState } from 'react'

type FlowMode = 'gateway' | 'clusterip' | 'nodeport' | 'pod' | 'ambient'
type TrafficPolicy = 'Cluster' | 'Local'

interface Hop {
  label: string
  addr: string
  role: string
  accent: 'sky' | 'amber' | 'emerald' | 'primary'
}

export default function K8sNetworkingTracer() {
  const [flow, setFlow] = useState<FlowMode>('gateway')
  const [policy, setPolicy] = useState<TrafficPolicy>('Cluster')
  const [useWaypoint, setUseWaypoint] = useState(false)

  const showPolicyToggle = flow === 'gateway' || flow === 'nodeport'
  const extraNodeHop = showPolicyToggle && policy === 'Cluster'

  let hops: Hop[] = []
  let takeaway = ''
  let sourceIp = ''

  if (flow === 'gateway') {
    sourceIp = extraNodeHop ? '10.244.0.1 (SNAT node IP!)' : '203.0.113.42 (real client IP)'
    hops = [
      { label: 'External Client', addr: '203.0.113.42', role: 'Browser / API', accent: 'sky' },
      {
        label: 'Gateway + HTTPRoute',
        addr: 'app.example.com/api',
        role: 'Gateway API (L7 TLS & routing)',
        accent: 'amber',
      },
      {
        label: 'Service (ClusterIP)',
        addr: '10.96.14.20:80',
        role: 'kube-proxy iptables/IPVS',
        accent: 'primary',
      },
      ...(extraNodeHop
        ? [
            {
              label: 'Node B Hop (SNAT)',
              addr: '192.168.1.12',
              role: 'Extra cross-node hop',
              accent: 'amber' as const,
            },
          ]
        : []),
      {
        label: 'Target Pod',
        addr: '10.244.1.8:8080',
        role: 'CNI flat pod network',
        accent: 'emerald',
      },
    ]
    takeaway = extraNodeHop
      ? 'Gateway API (Gateway + HTTPRoute) supersedes legacy Ingress. With externalTrafficPolicy: Cluster, traffic spreads across nodes and may add an SNAT hop that rewrites the client IP.'
      : 'Gateway API (Gateway + HTTPRoute) supersedes legacy Ingress. With externalTrafficPolicy: Local, traffic stays on the receiving node and preserves the real client IP.'
  } else if (flow === 'nodeport') {
    sourceIp = extraNodeHop ? '10.244.0.1 (SNAT node IP!)' : '203.0.113.42 (real client IP)'
    hops = [
      { label: 'External Client', addr: '203.0.113.42', role: 'Connects to Node A', accent: 'sky' },
      {
        label: 'Node A :30080',
        addr: '192.168.1.11:30080',
        role: 'kube-proxy listener',
        accent: 'amber',
      },
      ...(extraNodeHop
        ? [
            {
              label: 'Node B Hop (SNAT)',
              addr: '192.168.1.12',
              role: 'Routed via overlay/CNI',
              accent: 'amber' as const,
            },
          ]
        : []),
      {
        label: 'Target Pod',
        addr: '10.244.1.8:8080',
        role: 'App container port',
        accent: 'emerald',
      },
    ]
    takeaway =
      'NodePort opens the same port (30000–32767) on every worker node so kube-proxy can forward traffic to healthy pods.'
  } else if (flow === 'clusterip') {
    sourceIp = '10.244.0.5 (caller pod IP)'
    hops = [
      { label: 'Frontend Pod', addr: '10.244.0.5', role: 'Calls http://orders-svc', accent: 'sky' },
      {
        label: 'CoreDNS',
        addr: '10.96.0.10:53',
        role: 'Resolves orders-svc → VIP',
        accent: 'amber',
      },
      {
        label: 'Service (ClusterIP)',
        addr: '10.96.14.20:80',
        role: 'Virtual IP (no real NIC)',
        accent: 'primary',
      },
      {
        label: 'Orders Pod',
        addr: '10.244.1.8:8080',
        role: 'CNI routes directly',
        accent: 'emerald',
      },
    ]
    takeaway =
      'ClusterIP is a virtual IP managed by kube-proxy rules on every node—pods never talk to a central proxy process.'
  } else if (flow === 'ambient') {
    sourceIp = 'SPIFFE ID via mTLS (HBONE :15008)'
    hops = [
      {
        label: 'Pod A (No Sidecar)',
        addr: '10.244.0.5',
        role: 'Plain TCP inside node',
        accent: 'sky',
      },
      {
        label: 'ztunnel (Node A)',
        addr: 'HBONE mTLS :15008',
        role: 'Shared L4 node proxy',
        accent: 'primary',
      },
      ...(useWaypoint
        ? [
            {
              label: 'Waypoint Proxy',
              addr: 'Envoy L7 (Namespace)',
              role: 'HTTP routes, retries, L7 authz',
              accent: 'amber' as const,
            },
          ]
        : []),
      {
        label: 'ztunnel (Node B)',
        addr: 'HBONE mTLS :15008',
        role: 'L4 authz & decrypt',
        accent: 'primary',
      },
      {
        label: 'Pod B (No Sidecar)',
        addr: '10.244.1.8:8080',
        role: 'Zero sidecar memory cost',
        accent: 'emerald',
      },
    ]
    takeaway = useWaypoint
      ? 'Istio Ambient splits the mesh into two layers: ztunnel handles fast sidecar-less L4 mTLS on every node, and an optional Waypoint proxy (Envoy) runs only when you need L7 HTTP routing, retries, or L7 policies.'
      : 'Istio Ambient gives you automatic mTLS (HBONE over TCP/15008) and L4 authorization policies via a shared per-node ztunnel—zero Envoy sidecar injected into every pod! Toggle Waypoint ON to add L7 routing.'
  } else {
    sourceIp = '10.244.0.5 (no NAT)'
    hops = [
      {
        label: 'Pod A (Node A)',
        addr: '10.244.0.5',
        role: 'Sends directly to Pod B IP',
        accent: 'sky',
      },
      {
        label: 'CNI Overlay / BGP',
        addr: 'Calico / Cilium / Flannel',
        role: 'Flat pod-to-pod routing',
        accent: 'primary',
      },
      {
        label: 'Pod B (Node B)',
        addr: '10.244.1.8',
        role: 'Receives real Pod A IP',
        accent: 'emerald',
      },
    ]
    takeaway =
      'Every Kubernetes pod has its own unique cluster-wide IP—the CNI plugin moves packets across nodes with zero NAT.'
  }

  const hopStyle = (accent: Hop['accent']) => {
    if (accent === 'sky') {
      return 'border-sky-500/40 bg-sky-500/10 text-sky-900 dark:border-sky-400/40 dark:bg-sky-400/10 dark:text-sky-100'
    }
    if (accent === 'amber') {
      return 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-100'
    }
    if (accent === 'emerald') {
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-100'
    }
    return 'border-primary-500/40 bg-primary-500/10 text-primary-900 dark:border-primary-400/40 dark:bg-primary-400/10 dark:text-primary-100'
  }

  return (
    <section
      aria-label="Interactive Kubernetes Networking Packet Tracer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Trace a Packet Through Kubernetes
          </span>
        </div>
        {showPolicyToggle && (
          <button
            type="button"
            onClick={() => setPolicy((p) => (p === 'Cluster' ? 'Local' : 'Cluster'))}
            className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition sm:min-h-0 ${
              policy === 'Local'
                ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/60 dark:bg-emerald-400/15 dark:text-emerald-300'
                : 'border-amber-500/60 bg-amber-500/10 text-amber-800 dark:border-amber-400/60 dark:bg-amber-400/15 dark:text-amber-200'
            }`}
          >
            externalTrafficPolicy: {policy}
          </button>
        )}
        {flow === 'ambient' && (
          <button
            type="button"
            aria-pressed={useWaypoint}
            onClick={() => setUseWaypoint((v) => !v)}
            className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition sm:min-h-0 ${
              useWaypoint
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-800 dark:border-amber-400/60 dark:bg-amber-400/15 dark:text-amber-200'
                : 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/60 dark:bg-emerald-400/15 dark:text-emerald-300'
            }`}
          >
            L7 Waypoint Proxy: {useWaypoint ? 'ON' : 'OFF'}
          </button>
        )}
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
          {(
            [
              ['gateway', 'Gateway API'],
              ['ambient', 'Istio Ambient'],
              ['nodeport', 'NodePort'],
              ['clusterip', 'ClusterIP'],
              ['pod', 'Pod-to-Pod'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={flow === id}
              onClick={() => setFlow(id)}
              className={`min-h-[42px] touch-manipulation rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition active:scale-[0.99] sm:min-h-0 ${
                flow === id
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Hop Chain */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-stretch">
          {hops.map((hop, idx) => (
            <div
              key={hop.label}
              className="flex flex-1 flex-col gap-2 sm:min-w-[140px] sm:flex-row sm:items-center"
            >
              <div className={`min-w-0 flex-1 rounded-xl border p-3.5 ${hopStyle(hop.accent)}`}>
                <div className="text-xs font-bold">{hop.label}</div>
                <div className="mt-1 break-all font-mono text-[11px] font-semibold opacity-90">
                  {hop.addr}
                </div>
                <div className="mt-1 text-[11px] opacity-80">{hop.role}</div>
              </div>
              {idx < hops.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex shrink-0 items-center justify-center font-mono text-xs font-bold text-gray-400 dark:text-gray-600"
                >
                  <span className="sm:hidden">&darr;</span>
                  <span className="hidden sm:inline">&rarr;</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-xs dark:border-gray-800 dark:bg-gray-950/70">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Source IP seen by Pod
            </span>
            <div className="mt-1 font-mono font-bold text-gray-900 dark:text-gray-100">
              {sourceIp}
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-xs dark:border-gray-800 dark:bg-gray-950/70">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Total network hops
            </span>
            <div className="mt-1 font-mono font-bold tabular-nums text-gray-900 dark:text-gray-100">
              {hops.length - 1} hops
            </div>
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-4 py-3 text-xs leading-relaxed text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-200"
        >
          <strong>Why this matters:</strong> {takeaway}
        </p>
      </div>
    </section>
  )
}
