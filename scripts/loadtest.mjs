// Minimal load harness: fixed concurrency, fixed request count, no deps.
//
//   node scripts/loadtest.mjs <url> <concurrency> <total>

const [, , target, concurrencyArg, totalArg] = process.argv;
const url = target;
const concurrency = Number(concurrencyArg || 10);
const total = Number(totalArg || 100);

if (!url) {
  console.error('usage: node scripts/loadtest.mjs <url> <concurrency> <total>');
  process.exit(1);
}

const latencies = [];
const statuses = new Map();
let errors = 0;
let issued = 0;

async function worker() {
  while (true) {
    const index = issued++;
    if (index >= total) return;

    const started = performance.now();
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'nxzr-loadtest/1.0', 'Cache-Control': 'no-cache' }
      });
      await res.arrayBuffer();
      statuses.set(res.status, (statuses.get(res.status) || 0) + 1);
      if (!res.ok) errors += 1;
    } catch {
      errors += 1;
      statuses.set('network', (statuses.get('network') || 0) + 1);
    } finally {
      latencies.push(performance.now() - started);
    }
  }
}

function percentile(sorted, p) {
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

const startedAt = performance.now();
await Promise.all(Array.from({ length: concurrency }, worker));
const elapsed = (performance.now() - startedAt) / 1000;

const sorted = [...latencies].sort((a, b) => a - b);
const result = {
  url,
  concurrency,
  requests: latencies.length,
  durationSeconds: Number(elapsed.toFixed(2)),
  requestsPerSecond: Number((latencies.length / elapsed).toFixed(1)),
  errorRate: Number(((errors / latencies.length) * 100).toFixed(1)),
  statuses: Object.fromEntries(statuses),
  latencyMs: {
    min: Math.round(sorted[0]),
    p50: Math.round(percentile(sorted, 50)),
    p90: Math.round(percentile(sorted, 90)),
    p95: Math.round(percentile(sorted, 95)),
    p99: Math.round(percentile(sorted, 99)),
    max: Math.round(sorted[sorted.length - 1])
  }
};

console.log(JSON.stringify(result, null, 2));
