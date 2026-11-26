import type { BreakerPolicy, CircuitSnapshot } from '../types/resilience';

interface StateMachineDiagramProps {
  snapshot: CircuitSnapshot;
  policy: BreakerPolicy;
  onForceOpen: () => void;
  onForceHalfOpen: () => void;
  onForceClosed: () => void;
}

export function StateMachineDiagram({
  snapshot,
  policy,
  onForceOpen,
  onForceHalfOpen,
  onForceClosed,
}: StateMachineDiagramProps) {
  const isClosed = snapshot.state === 'CLOSED';
  const isOpen = snapshot.state === 'OPEN';
  const isHalf = snapshot.state === 'HALF_OPEN';

  return (
    <section className="rounded-xl border border-slate-800 bg-[#12151e] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-slate-100 uppercase">
            Finite State Machine Topology
          </h2>
          <p className="text-xs text-slate-400">
            Click any state node or use manual operator overrides to test state transitions
          </p>
        </div>
        <div className="flex gap-1.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={onForceClosed}
            className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-emerald-300 hover:bg-emerald-500/20"
          >
            Force CLOSED
          </button>
          <button
            type="button"
            onClick={onForceOpen}
            className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-rose-300 hover:bg-rose-500/20"
          >
            Trip OPEN
          </button>
          <button
            type="button"
            onClick={onForceHalfOpen}
            className="rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-amber-300 hover:bg-amber-500/20"
          >
            Probe HALF_OPEN
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 640 230"
        className="w-full rounded-lg border border-slate-800/80 bg-[#090a0f]"
        role="img"
        aria-label="Circuit Breaker Finite State Machine Diagram"
      >
        <defs>
          <marker
            id="arrow-muted"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#64748b" />
          </marker>
        </defs>

        {/* Transition Edges */}
        <line
          x1="190"
          y1="65"
          x2="435"
          y2="65"
          stroke={isOpen ? '#f43f5e' : '#475569'}
          strokeWidth="2.5"
          markerEnd="url(#arrow-muted)"
        />
        <text x="312" y="53" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
          failures &gt;= {policy.failureThresholdPct}%
        </text>

        <line
          x1="490"
          y1="100"
          x2="375"
          y2="165"
          stroke={isHalf ? '#f59e0b' : '#475569'}
          strokeWidth="2.5"
          markerEnd="url(#arrow-muted)"
        />
        <text x="468" y="142" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
          cooldown ({policy.openCooldownSec}s)
        </text>

        <line
          x1="265"
          y1="165"
          x2="150"
          y2="100"
          stroke={isClosed ? '#10b981' : '#475569'}
          strokeWidth="2.5"
          markerEnd="url(#arrow-muted)"
        />
        <text x="172" y="142" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
          {policy.halfOpenMaxProbes} probes OK
        </text>

        {/* CLOSED Node */}
        <g onClick={onForceClosed} className="cursor-pointer">
          <rect
            x="30"
            y="32"
            width="160"
            height="64"
            rx="12"
            fill={isClosed ? '#064e3b' : '#12151e'}
            stroke={isClosed ? '#10b981' : '#334155'}
            strokeWidth={isClosed ? '3' : '1.5'}
          />
          <text x="110" y="60" textAnchor="middle" fill="#ecfdf5" fontSize="13" fontWeight="bold" fontFamily="monospace">
            CLOSED
          </text>
          <text x="110" y="79" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="monospace">
            Traffic Flowing
          </text>
        </g>

        {/* OPEN Node */}
        <g onClick={onForceOpen} className="cursor-pointer">
          <rect
            x="445"
            y="32"
            width="165"
            height="64"
            rx="12"
            fill={isOpen ? '#4c0519' : '#12151e'}
            stroke={isOpen ? '#f43f5e' : '#334155'}
            strokeWidth={isOpen ? '3' : '1.5'}
          />
          <text x="527" y="60" textAnchor="middle" fill="#fff1f2" fontSize="13" fontWeight="bold" fontFamily="monospace">
            OPEN
          </text>
          <text x="527" y="79" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">
            {isOpen ? `Cooldown: ${snapshot.cooldownRemainingSec}s` : 'Short-Circuit 1ms'}
          </text>
        </g>

        {/* HALF_OPEN Node */}
        <g onClick={onForceHalfOpen} className="cursor-pointer">
          <rect
            x="235"
            y="148"
            width="170"
            height="64"
            rx="12"
            fill={isHalf ? '#451a03' : '#12151e'}
            stroke={isHalf ? '#f59e0b' : '#334155'}
            strokeWidth={isHalf ? '3' : '1.5'}
          />
          <text x="320" y="176" textAnchor="middle" fill="#fffbeb" fontSize="13" fontWeight="bold" fontFamily="monospace">
            HALF_OPEN
          </text>
          <text x="320" y="195" textAnchor="middle" fill="#fcd34d" fontSize="10" fontFamily="monospace">
            Probes: {snapshot.halfOpenSuccesses}/{policy.halfOpenMaxProbes}
          </text>
        </g>
      </svg>
    </section>
  );
}
