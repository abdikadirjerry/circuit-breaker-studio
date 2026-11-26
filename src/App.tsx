import { useEffect, useState } from 'react';
import { ChaosControlDeck } from './components/ChaosControlDeck';
import { SlidingWindowMeter } from './components/SlidingWindowMeter';
import { StateMachineDiagram } from './components/StateMachineDiagram';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import { TraceStreamTable } from './components/TraceStreamTable';
import {
  advanceCooldownTick,
  createInitialSnapshot,
  dispatchSimulatedRequest,
} from './engine/breakerMachine';
import { DEFAULT_POLICY, UPSTREAM_PROFILES } from './engine/presets';
import type { BreakerPolicy, CircuitSnapshot, UpstreamServiceProfile } from './types/resilience';

export function App() {
  const [policy, setPolicy] = useState<BreakerPolicy>(DEFAULT_POLICY);
  const [activeProfile, setActiveProfile] = useState<UpstreamServiceProfile>(UPSTREAM_PROFILES[0]);
  const [snapshot, setSnapshot] = useState<CircuitSnapshot>(() => createInitialSnapshot());
  const [autoTraffic, setAutoTraffic] = useState<boolean>(false);

  const handleSingleRequest = () => {
    setSnapshot((prev) =>
      dispatchSimulatedRequest(
        prev,
        policy,
        activeProfile,
        `POST /rpc/${activeProfile.name}`,
        Math.random()
      )
    );
  };

  const handleBurst = (count: number) => {
    setSnapshot((prev) => {
      let current = prev;
      for (let i = 0; i < count; i += 1) {
        current = dispatchSimulatedRequest(
          current,
          policy,
          activeProfile,
          `POST /rpc/${activeProfile.name}`,
          Math.random()
        );
      }
      return current;
    });
  };

  const handleAdvanceSecond = () => {
    setSnapshot((prev) => advanceCooldownTick(prev, policy));
  };

  useEffect(() => {
    if (!autoTraffic) return;
    const timer = window.setInterval(() => {
      setSnapshot((prev) => {
        const cooled = advanceCooldownTick(prev, policy);
        return dispatchSimulatedRequest(
          cooled,
          policy,
          activeProfile,
          `POST /rpc/${activeProfile.name}`,
          Math.random()
        );
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [autoTraffic, policy, activeProfile]);

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100">
      <TopTelemetryBar
        snapshot={snapshot}
        policy={policy}
        autoTraffic={autoTraffic}
        onToggleAutoTraffic={() => setAutoTraffic((v) => !v)}
        onReset={() => {
          setAutoTraffic(false);
          setSnapshot(createInitialSnapshot());
        }}
      />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ChaosControlDeck
            profiles={UPSTREAM_PROFILES}
            activeProfile={activeProfile}
            policy={policy}
            onSelectProfile={setActiveProfile}
            onUpdateFaultRate={(rate) =>
              setActiveProfile((p) => ({ ...p, faultInjectionRate: rate }))
            }
            onUpdateLatencySpike={(spikeMs) =>
              setActiveProfile((p) => ({ ...p, latencySpikeMs: spikeMs }))
            }
            onUpdatePolicy={(patch) => setPolicy((prev) => ({ ...prev, ...patch }))}
            onSendSingleRequest={handleSingleRequest}
            onSendBurst={handleBurst}
            onAdvanceSecond={handleAdvanceSecond}
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-8">
          <StateMachineDiagram
            snapshot={snapshot}
            policy={policy}
            onForceClosed={() =>
              setSnapshot((s) => ({
                ...s,
                state: 'CLOSED',
                cooldownRemainingSec: 0,
                halfOpenSuccesses: 0,
              }))
            }
            onForceOpen={() =>
              setSnapshot((s) => ({
                ...s,
                state: 'OPEN',
                cooldownRemainingSec: policy.openCooldownSec,
              }))
            }
            onForceHalfOpen={() =>
              setSnapshot((s) => ({
                ...s,
                state: 'HALF_OPEN',
                cooldownRemainingSec: 0,
                halfOpenProbesRun: 0,
                halfOpenSuccesses: 0,
              }))
            }
          />

          <SlidingWindowMeter snapshot={snapshot} policy={policy} />
          <TraceStreamTable traces={snapshot.traces} />
        </div>
      </main>
    </div>
  );
}

export default App;
