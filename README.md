# BreakerGrid — Distributed Circuit Breaker & Bulkhead Resilience Studio (`ts-circuit-breaker-studio`)

An interactive **Distributed Resilience, Circuit Breaker Finite State Machine & Bulkhead Isolation Simulator** built with **React, TypeScript (`verbatimModuleSyntax`), and Tailwind CSS**.

## Core Engineering Features
- **3-State Finite State Machine (`CLOSED` → `OPEN` → `HALF_OPEN`):** Computes rolling failure percentages across a 16-request ring buffer, trips circuits when thresholds breach, and validates canary recovery probes after cooldown expiration.
- **Bulkhead Concurrency Semaphore Isolation:** Limits simultaneous in-flight slots per upstream service to prevent thread-pool exhaustion during cascading latency spikes.
- **Chaos Fault Injector:** Adjust HTTP 503 fault injection rates, latency spikes, trip thresholds, and concurrency caps in real time.

## Running Locally
```bash
npm install
npm run dev
```
