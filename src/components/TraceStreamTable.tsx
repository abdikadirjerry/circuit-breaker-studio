import type { RequestOutcome, RequestTrace } from '../types/resilience';

interface TraceStreamTableProps {
  traces: RequestTrace[];
}

const OUTCOME_BADGES: Record<RequestOutcome, string> = {
  SUCCESS: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300',
  UPSTREAM_ERROR: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  TIMEOUT_TRIP: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  FAST_FAILED_OPEN: 'border-orange-500/50 bg-orange-500/15 text-orange-300',
  BULKHEAD_REJECTED: 'border-sky-500/50 bg-sky-500/15 text-sky-300',
};

export function TraceStreamTable({ traces }: TraceStreamTableProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#12151e] p-5">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-sm font-bold tracking-wide text-slate-100 uppercase">
          Live Request Dispatch &amp; Short-Circuit Telemetry Log
        </h2>
        <span className="font-mono text-xs text-slate-400">Showing latest {traces.length} calls</span>
      </div>

      <div className="max-h-80 overflow-y-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-[#090a0f] font-mono text-[11px] text-slate-400 uppercase">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">State</th>
              <th className="px-3 py-2">Outcome</th>
              <th className="px-3 py-2">Latency</th>
              <th className="px-3 py-2">Decision Trace</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {traces.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  Click &ldquo;SEND 1 REQ&rdquo;, &ldquo;BURST 8 REQS&rdquo;, or &ldquo;START LIVE
                  TRAFFIC&rdquo; to dispatch calls.
                </td>
              </tr>
            ) : (
              traces.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/30">
                  <td className="px-3 py-2 font-mono text-slate-400">#{t.id}</td>
                  <td className="px-3 py-2 font-mono font-bold text-slate-200">
                    {t.stateAtDispatch}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                        OUTCOME_BADGES[t.outcome]
                      }`}
                    >
                      {t.outcome}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-300">{t.latencyMs}ms</td>
                  <td className="px-3 py-2 text-slate-300">{t.note}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
