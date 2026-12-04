
import { mongoManager } from './mongoManager.js';
import { collectHostMetrics } from './hostMetrics.js';
import { metricsStore } from './metricsStore.js';
import { alertEngine } from './alertEngine.js';
import { poolTracker } from './poolTracker.js';
import {
  calculateMongoRates,
  normalizeCounters
} from './metricsEngine.js';

const previousSamples = new Map();

async function collectMongo(serverId) {
  const client = mongoManager.client(serverId);

  const status = await client.db('admin')
    .command({ serverStatus: 1 });

  const counters = normalizeCounters(
    status.opcounters
  );

  const now = Date.now();
  const previous = previousSamples.get(serverId);

  const seconds = previous
    ? (now - previous.timestamp) / 1000
    : 0;

  // If MongoDB restarted, discard the previous
  // sample rather than reporting invalid rates.
  const restarted = previous &&
    status.uptime < previous.uptime;

  const rates = calculateMongoRates(
    restarted ? null : previous?.counters,
    counters,
    seconds
  );

  previousSamples.set(serverId, {
    timestamp: now,
    uptime: status.uptime,
    counters
  });

  const current = status.connections?.current ?? null;
  const available =
    status.connections?.available ?? null;

  const capacity =
    current != null && available != null
      ? current + available
      : null;

  return {
    ...rates,
    connections: {
      current,
      available,
      totalCreated:
        status.connections?.totalCreated ?? null,
      active:
        status.connections?.active ?? null
    },
    connectionUsagePercent:
      capacity > 0
        ? Number((current / capacity * 100).toFixed(2))
        : null,
    uptimeSeconds: status.uptime ?? null,
    network: {
      bytesIn: status.network?.bytesIn ?? null,
      bytesOut: status.network?.bytesOut ?? null
    },
    pool: poolTracker.snapshot(serverId)
  };
}

export async function collectPerformance() {
  const servers = mongoManager.list();

  let host = null;

  try {
    host = await collectHostMetrics();
  } catch (error) {
    console.error('Host collection failed:', error.name);
  }

  const points = await Promise.all(
    servers.map(async server => {
      let mongo = null;
      let status = 'Disconnected';

      try {
        mongo = await collectMongo(server.id);
        status = 'Connected';
      } catch {
        previousSamples.delete(server.id);
        status = server.status === 'Disconnected'
          ? 'Disconnected'
          : 'Error';
      }

      // Only assign local host metrics to a server
      // explicitly configured as running locally.
      const isLocal =
        process.env.LOCAL_MONGO_SERVER_ID === server.id;

      const point = {
        serverId: server.id,
        timestamp: new Date().toISOString(),
        status,
        mongo,
        host: isLocal ? host : null,
        hostSource: isLocal
          ? 'mongopulse-host'
          : 'unavailable'
      };

      metricsStore.add(server.id, point);
      alertEngine.evaluate(server.id, point);

      return point;
    })
  );

  return {
    timestamp: new Date().toISOString(),
    points,
    alerts: alertEngine.list()
      .filter(a => a.status === 'active')
  };
}

export function resetPreviousSample(serverId) {
  previousSamples.delete(serverId);
}
