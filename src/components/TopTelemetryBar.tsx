import type { BreakerPolicy, CircuitSnapshot } from '../types/resilience';

interface TopTelemetryBarProps {
  snapshot: CircuitSnapshot;
  policy: BreakerPolicy;
  autoTraffic: boolean;
  onToggleAutoTraffic: () => void;
  onReset: () => void;
}

export function TopTelemetryBar({
  snapshot,
  policy,
  autoTraffic,
  onToggleAutoTraffic,
  onReset,
}: TopTelemetryBarProps) {
  const stateStyles = {
    CLOSED: 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300',
    OPEN: 'border-rose-500/60 bg-rose-500/15 text-rose-300',
    HALF_OPEN: 'border-amber-500/60 bg-amber-500/15 text-amber-300',
  }[snapshot.state];

  return (
    <header className="border-b border-slate-800 bg-[#0d0f16] px-6 py-4">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-extrabold tracking-wider text-slate-100">
              BREAKER<span className="text-orange-500">GRID</span>
            </span>
            <span
              className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-bold ${stateStyles}`}
            >
              STATE: {snapshot.state}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Distributed Circuit Breaker, Sliding-Window Fault Detector &amp; Bulkhead Isolation Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleAutoTraffic}
            className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold transition ${
              autoTraffic
                ? 'bg-orange-500 text-slate-950 hover:bg-orange-400'
                : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-orange-500'
            }`}
          >
            {autoTraffic ? 'PAUSE TRAFFIC STREAM' : 'START LIVE TRAFFIC (2 RPS)'}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono text-xs font-semibold text-slate-300 hover:border-slate-500"
          >
            RESET TELEMETRY
          </button>
        </div>
      </div>

      <div className="mx-auto mt-4 grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#12151e] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Sliding Window Failure Rate
          </div>
          <div
            className={`mt-1 font-mono text-2xl font-extrabold ${
              snapshot.failureRatePct >= policy.failureThresholdPct
                ? 'text-rose-400'
                : 'text-emerald-400'
            }`}
          >
            {snapshot.failureRatePct}%{' '}
            <span className="text-xs font-normal text-slate-500">
              / {policy.failureThresholdPct}% trip
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#12151e] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Fast-Failed Requests (OPEN)
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-rose-400">
            {snapshot.totalFastFailed}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#12151e] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Bulkhead Concurrency Slots
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-sky-400">
            {snapshot.activeBulkheadSlots} / {policy.bulkheadMaxConcurrent}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#12151e] p-3.5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Open Cooldown Timer
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-amber-400">
            {snapshot.state === 'OPEN' ? `${snapshot.cooldownRemainingSec}s` : 'READY'}
          </div>
        </div>
      </div>
    </header>
  );
}
