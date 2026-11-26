import type { BreakerPolicy, UpstreamServiceProfile } from '../types/resilience';

export const DEFAULT_POLICY: BreakerPolicy = {
  failureThresholdPct: 50,
  minimumRequests: 6,
  openCooldownSec: 8,
  halfOpenMaxProbes: 3,
  timeoutBudgetMs: 350,
  bulkheadMaxConcurrent: 4,
};

export const UPSTREAM_PROFILES: UpstreamServiceProfile[] = [
  {
    id: 'payments-core',
    name: 'payments-ledger-grpc',
    baseLatencyMs: 65,
    faultInjectionRate: 0.08,
    latencySpikeMs: 0,
  },
  {
    id: 'fraud-scoring',
    name: 'ml-fraud-inference',
    baseLatencyMs: 140,
    faultInjectionRate: 0.25,
    latencySpikeMs: 120,
  },
  {
    id: 'kyc-vendor',
    name: 'external-kyc-webhook',
    baseLatencyMs: 210,
    faultInjectionRate: 0.65,
    latencySpikeMs: 280,
  },
];
