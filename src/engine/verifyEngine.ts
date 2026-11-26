import {
  advanceCooldownTick,
  createInitialSnapshot,
  dispatchSimulatedRequest,
} from './breakerMachine';
import { DEFAULT_POLICY, UPSTREAM_PROFILES } from './presets';

let snap = createInitialSnapshot();
const faultyUpstream = { ...UPSTREAM_PROFILES[2], faultInjectionRate: 1.0 };

// 1. Dispatch 6 consecutive failures to trip breaker from CLOSED -> OPEN
for (let i = 0; i < 6; i += 1) {
  snap = dispatchSimulatedRequest(snap, DEFAULT_POLICY, faultyUpstream, '/rpc/kyc', 0.01);
  if (i % 2 === 1) {
    snap = advanceCooldownTick(snap, DEFAULT_POLICY);
  }
}

if (snap.state !== 'OPEN') {
  throw new Error(`Expected breaker state OPEN after 6 faults, got ${snap.state}`);
}

// 2. Verify requests during OPEN state fast-fail in 1ms
const fastFailSnap = dispatchSimulatedRequest(
  snap,
  DEFAULT_POLICY,
  faultyUpstream,
  '/rpc/kyc',
  0.99
);
if (fastFailSnap.traces[0]?.outcome !== 'FAST_FAILED_OPEN') {
  throw new Error('Expected FAST_FAILED_OPEN outcome while circuit is OPEN');
}

console.log('[PASS] BreakerGrid state machine assertions verified.');
