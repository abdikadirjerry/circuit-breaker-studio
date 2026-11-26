export type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export type RequestOutcome =
  | 'SUCCESS'
  | 'UPSTREAM_ERROR'
  | 'TIMEOUT_TRIP'
  | 'FAST_FAILED_OPEN'
  | 'BULKHEAD_REJECTED';

export interface BreakerPolicy {
  failureThresholdPct: number;
  minimumRequests: number;
  openCooldownSec: number;
  halfOpenMaxProbes: number;
  timeoutBudgetMs: number;
  bulkheadMaxConcurrent: number;
}

export interface RequestTrace {
  id: number;
  tick: number;
  endpoint: string;
  latencyMs: number;
  outcome: RequestOutcome;
  stateAtDispatch: BreakerState;
  note: string;
}

export interface UpstreamServiceProfile {
  id: string;
  name: string;
  baseLatencyMs: number;
  faultInjectionRate: number; // 0.0 to 1.0
  latencySpikeMs: number;
}

export interface CircuitSnapshot {
  tick: number;
  state: BreakerState;
  slidingWindow: boolean[]; // true = success, false = failure
  failureRatePct: number;
  cooldownRemainingSec: number;
  halfOpenProbesRun: number;
  halfOpenSuccesses: number;
  activeBulkheadSlots: number;
  totalAllowed: number;
  totalFastFailed: number;
  totalBulkheadRejected: number;
  traces: RequestTrace[];
}
