import type {
  BreakerPolicy,
  BreakerState,
  CircuitSnapshot,
  RequestOutcome,
  RequestTrace,
  UpstreamServiceProfile,
} from '../types/resilience';

const WINDOW_CAPACITY = 16;

export function createInitialSnapshot(): CircuitSnapshot {
  return {
    tick: 0,
    state: 'CLOSED',
    slidingWindow: [true, true, true, true],
    failureRatePct: 0,
    cooldownRemainingSec: 0,
    halfOpenProbesRun: 0,
    halfOpenSuccesses: 0,
    activeBulkheadSlots: 0,
    totalAllowed: 4,
    totalFastFailed: 0,
    totalBulkheadRejected: 0,
    traces: [],
  };
}

function calcFailurePct(window: boolean[]): number {
  if (window.length === 0) return 0;
  const failures = window.filter((ok) => !ok).length;
  return Math.round((failures / window.length) * 100);
}

export function advanceCooldownTick(
  snap: CircuitSnapshot,
  policy: BreakerPolicy
): CircuitSnapshot {
  const nextTick = snap.tick + 1;
  const decayedSlots = Math.max(0, snap.activeBulkheadSlots - 1);

  if (snap.state === 'OPEN') {
    const remaining = Math.max(0, snap.cooldownRemainingSec - 1);
    if (remaining === 0) {
      return {
        ...snap,
        tick: nextTick,
        state: 'HALF_OPEN',
        cooldownRemainingSec: 0,
        halfOpenProbesRun: 0,
        halfOpenSuccesses: 0,
        activeBulkheadSlots: decayedSlots,
      };
    }
    return {
      ...snap,
      tick: nextTick,
      cooldownRemainingSec: remaining,
      activeBulkheadSlots: decayedSlots,
    };
  }

  return {
    ...snap,
    tick: nextTick,
    activeBulkheadSlots: decayedSlots,
    cooldownRemainingSec:
      snap.cooldownRemainingSec > 0
        ? Math.min(snap.cooldownRemainingSec, policy.openCooldownSec)
        : 0,
  };
}

export function dispatchSimulatedRequest(
  snap: CircuitSnapshot,
  policy: BreakerPolicy,
  upstream: UpstreamServiceProfile,
  endpoint: string,
  randomRoll: number
): CircuitSnapshot {
  const nextTick = snap.tick + 1;
  const traceId = snap.traces.length + 1;

  // 1. OPEN state immediately short-circuits traffic without touching upstream
  if (snap.state === 'OPEN') {
    const trace: RequestTrace = {
      id: traceId,
      tick: nextTick,
      endpoint,
      latencyMs: 1,
      outcome: 'FAST_FAILED_OPEN',
      stateAtDispatch: 'OPEN',
      note: `Circuit OPEN — fast-failed in 1ms (${snap.cooldownRemainingSec}s cooldown left)`,
    };
    return {
      ...snap,
      tick: nextTick,
      totalFastFailed: snap.totalFastFailed + 1,
      traces: [trace, ...snap.traces].slice(0, 30),
    };
  }

  // 2. Bulkhead semaphore isolation check
  if (snap.activeBulkheadSlots >= policy.bulkheadMaxConcurrent) {
    const trace: RequestTrace = {
      id: traceId,
      tick: nextTick,
      endpoint,
      latencyMs: 2,
      outcome: 'BULKHEAD_REJECTED',
      stateAtDispatch: snap.state,
      note: `Bulkhead saturated (${snap.activeBulkheadSlots}/${policy.bulkheadMaxConcurrent} concurrent slots)`,
    };
    return {
      ...snap,
      tick: nextTick,
      totalBulkheadRejected: snap.totalBulkheadRejected + 1,
      traces: [trace, ...snap.traces].slice(0, 30),
    };
  }

  // 3. Execute upstream call and evaluate latency timeout + error injection
  const jitter = Math.round((randomRoll - 0.5) * 40);
  const latencyMs = Math.max(12, upstream.baseLatencyMs + upstream.latencySpikeMs + jitter);
  const timedOut = latencyMs > policy.timeoutBudgetMs;
  const errored = randomRoll < upstream.faultInjectionRate;
  const succeeded = !timedOut && !errored;

  const outcome: RequestOutcome = succeeded
    ? 'SUCCESS'
    : timedOut
      ? 'TIMEOUT_TRIP'
      : 'UPSTREAM_ERROR';

  const nextWindow = [...snap.slidingWindow, succeeded].slice(-WINDOW_CAPACITY);
  const failureRatePct = calcFailurePct(nextWindow);

  let nextState: BreakerState = snap.state;
  let cooldownRemainingSec = snap.cooldownRemainingSec;
  let halfOpenProbesRun = snap.halfOpenProbesRun;
  let halfOpenSuccesses = snap.halfOpenSuccesses;
  let transitionNote = succeeded
    ? `Upstream 200 OK in ${latencyMs}ms`
    : timedOut
      ? `Exceeded ${policy.timeoutBudgetMs}ms timeout budget (${latencyMs}ms)`
      : `Upstream 503 Service Unavailable (${latencyMs}ms)`;

  if (snap.state === 'CLOSED') {
    if (
      nextWindow.length >= policy.minimumRequests &&
      failureRatePct >= policy.failureThresholdPct
    ) {
      nextState = 'OPEN';
      cooldownRemainingSec = policy.openCooldownSec;
      transitionNote += ` -> TRIPPED BREAKER OPEN (${failureRatePct}% >= ${policy.failureThresholdPct}%)`;
    }
  } else if (snap.state === 'HALF_OPEN') {
    halfOpenProbesRun += 1;
    if (!succeeded) {
      nextState = 'OPEN';
      cooldownRemainingSec = policy.openCooldownSec;
      transitionNote += ' -> HALF_OPEN probe failed, re-opening circuit';
    } else {
      halfOpenSuccesses += 1;
      if (halfOpenSuccesses >= policy.halfOpenMaxProbes) {
        nextState = 'CLOSED';
        halfOpenProbesRun = 0;
        halfOpenSuccesses = 0;
        transitionNote += ' -> All canary probes passed, breaker CLOSED';
      } else {
        transitionNote += ` -> Probe ${halfOpenSuccesses}/${policy.halfOpenMaxProbes} succeeded`;
      }
    }
  }

  const trace: RequestTrace = {
    id: traceId,
    tick: nextTick,
    endpoint,
    latencyMs,
    outcome,
    stateAtDispatch: snap.state,
    note: transitionNote,
  };

  return {
    ...snap,
    tick: nextTick,
    state: nextState,
    slidingWindow: nextWindow,
    failureRatePct,
    cooldownRemainingSec,
    halfOpenProbesRun,
    halfOpenSuccesses,
    activeBulkheadSlots: Math.min(policy.bulkheadMaxConcurrent, snap.activeBulkheadSlots + 1),
    totalAllowed: snap.totalAllowed + 1,
    traces: [trace, ...snap.traces].slice(0, 30),
  };
}
