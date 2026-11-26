import type { BreakerPolicy, UpstreamServiceProfile } from '../types/resilience';

interface ChaosControlDeckProps {
  profiles: UpstreamServiceProfile[];
  activeProfile: UpstreamServiceProfile;
  policy: BreakerPolicy;
  onSelectProfile: (profile: UpstreamServiceProfile) => void;
  onUpdateFaultRate: (rate: number) => void;
  onUpdateLatencySpike: (spikeMs: number) => void;
  onUpdatePolicy: (patch: Partial<BreakerPolicy>) => void;
  onSendSingleRequest: () => void;
  onSendBurst: (count: number) => void;
  onAdvanceSecond: () => void;
}

export function ChaosControlDeck({
  profiles,
  activeProfile,
  policy,
  onSelectProfile,
  onUpdateFaultRate,
  onUpdateLatencySpike,
  onUpdatePolicy,
  onSendSingleRequest,
  onSendBurst,
  onAdvanceSecond,
}: ChaosControlDeckProps) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#12151e] p-5">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-sm font-bold tracking-wide text-slate-100 uppercase">
          Chaos Fault Injector &amp; Traffic Controls
        </h2>
        <p className="text-xs text-slate-400">
          Inject upstream 503 errors, latency spikes, or concurrent bursts to stress-test isolation
        </p>
      </div>

      {/* Traffic Generators */}
      <div className="grid grid-cols-3 gap-2 font-mono text-xs">
        <button
          type="button"
          onClick={onSendSingleRequest}
          className="rounded-lg bg-orange-500 px-3 py-2.5 font-bold text-slate-950 hover:bg-orange-400"
        >
          SEND 1 REQ
        </button>
        <button
          type="button"
          onClick={() => onSendBurst(8)}
          className="rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-2.5 font-bold text-sky-300 hover:bg-sky-500/25"
        >
          BURST 8 REQS
        </button>
        <button
          type="button"
          onClick={onAdvanceSecond}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 font-semibold text-slate-200 hover:border-amber-400"
        >
          TICK +1 SEC
        </button>
      </div>

      {/* Upstream Target Selector */}
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-400">
          Target Upstream Dependency
        </label>
        <div className="grid grid-cols-1 gap-1.5">
          {profiles.map((prof) => {
            const selected = prof.id === activeProfile.id;
            return (
              <button
                key={prof.id}
                type="button"
                onClick={() => onSelectProfile(prof)}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left font-mono text-xs transition ${
                  selected
                    ? 'border-orange-500 bg-orange-500/15 text-orange-200'
                    : 'border-slate-800 bg-[#090a0f] text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className="font-bold">{prof.name}</span>
                <span>
                  {prof.baseLatencyMs}ms | {Math.round(prof.faultInjectionRate * 100)}% err
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-3 border-t border-slate-800 pt-3 text-xs">
        <div>
          <div className="flex justify-between font-mono text-slate-300">
            <span>HTTP 503 Fault Injection Rate</span>
            <span className="font-bold text-rose-400">
              {Math.round(activeProfile.faultInjectionRate * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(activeProfile.faultInjectionRate * 100)}
            onChange={(e) => onUpdateFaultRate(Number(e.target.value) / 100)}
            className="mt-1 w-full accent-orange-500"
          />
        </div>

        <div>
          <div className="flex justify-between font-mono text-slate-300">
            <span>Artificial Latency Degradation</span>
            <span className="font-bold text-amber-400">+{activeProfile.latencySpikeMs}ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={500}
            step={20}
            value={activeProfile.latencySpikeMs}
            onChange={(e) => onUpdateLatencySpike(Number(e.target.value))}
            className="mt-1 w-full accent-orange-500"
          />
        </div>

        <div>
          <div className="flex justify-between font-mono text-slate-300">
            <span>Trip Threshold (Sliding Window)</span>
            <span className="font-bold text-emerald-400">{policy.failureThresholdPct}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={90}
            step={5}
            value={policy.failureThresholdPct}
            onChange={(e) => onUpdatePolicy({ failureThresholdPct: Number(e.target.value) })}
            className="mt-1 w-full accent-orange-500"
          />
        </div>

        <div>
          <div className="flex justify-between font-mono text-slate-300">
            <span>Bulkhead Max Concurrent Slots</span>
            <span className="font-bold text-sky-400">{policy.bulkheadMaxConcurrent} slots</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={policy.bulkheadMaxConcurrent}
            onChange={(e) => onUpdatePolicy({ bulkheadMaxConcurrent: Number(e.target.value) })}
            className="mt-1 w-full accent-orange-500"
          />
        </div>
      </div>
    </section>
  );
}
