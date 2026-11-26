import type { BreakerPolicy, CircuitSnapshot } from '../types/resilience';

interface SlidingWindowMeterProps {
  snapshot: CircuitSnapshot;
  policy: BreakerPolicy;
}

export function SlidingWindowMeter({ snapshot, policy }: SlidingWindowMeterProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#12151e] p-5">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-slate-100 uppercase">
            16-Slot Sliding Outcome Window &amp; Bulkhead Lanes
          </h2>
          <p className="text-xs text-slate-400">
            Green = 200 OK | Red = Timeout / 503 Fault (Trips at {policy.failureThresholdPct}% after{' '}
            {policy.minimumRequests} calls)
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400">
          Bulkhead Rejects: <strong className="text-sky-400">{snapshot.totalBulkheadRejected}</strong>
        </span>
      </div>

      <div className="grid grid-cols-8 gap-2 sm:grid-cols-16">
        {Array.from({ length: 16 }).map((_, idx) => {
          const entry = snapshot.slidingWindow[idx];
          const color =
            entry === undefined
              ? 'border-slate-800 bg-[#090a0f] text-slate-600'
              : entry
                ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                : 'border-rose-500/60 bg-rose-500/20 text-rose-300';

          return (
            <div
              key={idx}
              className={`flex h-9 items-center justify-center rounded-md border font-mono text-[11px] font-bold ${color}`}
            >
              {entry === undefined ? '-' : entry ? 'OK' : 'ERR'}
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex justify-between font-mono text-xs text-slate-400">
          <span>Active Bulkhead Semaphore Slots</span>
          <span>
            {snapshot.activeBulkheadSlots} / {policy.bulkheadMaxConcurrent} occupied
          </span>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: policy.bulkheadMaxConcurrent }).map((_, slotIdx) => {
            const busy = slotIdx < snapshot.activeBulkheadSlots;
            return (
              <div
                key={slotIdx}
                className={`h-3 flex-1 rounded-full transition-all ${
                  busy ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]' : 'bg-slate-800'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
