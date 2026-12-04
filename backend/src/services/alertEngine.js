
import { randomUUID } from 'node:crypto';

export const defaultThresholds = {
  cpuPercent: 85,
  memoryPercent: 90,
  diskPercent: 90,
  connectionsPercent: 85
};

export class AlertEngine {
  constructor(thresholds = defaultThresholds) {
    this.thresholds = { ...thresholds };
    this.alerts = new Map();
  }

  evaluate(serverId, point) {
    const checks = [
      {
        type: 'SERVER_DOWN',
        active: point.status !== 'Connected',
        value: point.status,
        threshold: 'Connected',
        severity: 'critical'
      },
      {
        type: 'CPU_HIGH',
        active: point.host?.cpu?.usagePercent != null &&
          point.host.cpu.usagePercent >=
          this.thresholds.cpuPercent,
        value: point.host?.cpu?.usagePercent,
        threshold: this.thresholds.cpuPercent,
        severity: 'warning'
      },
      {
        type: 'MEMORY_HIGH',
        active: point.host?.memory?.usagePercent != null &&
          point.host.memory.usagePercent >=
          this.thresholds.memoryPercent,
        value: point.host?.memory?.usagePercent,
        threshold: this.thresholds.memoryPercent,
        severity: 'warning'
      },
      {
        type: 'DISK_HIGH',
        active: point.host?.disk?.usagePercent != null &&
          point.host.disk.usagePercent >=
          this.thresholds.diskPercent,
        value: point.host?.disk?.usagePercent,
        threshold: this.thresholds.diskPercent,
        severity: 'critical'
      },
      {
        type: 'CONNECTIONS_HIGH',
        active: point.mongo?.connectionUsagePercent != null &&
          point.mongo.connectionUsagePercent >=
          this.thresholds.connectionsPercent,
        value: point.mongo?.connectionUsagePercent,
        threshold: this.thresholds.connectionsPercent,
        severity: 'warning'
      }
    ];

    const now = new Date().toISOString();

    for (const check of checks) {
      const key = `${serverId}:${check.type}`;
      const existing = this.alerts.get(key);

      if (check.active) {
        if (existing?.status === 'active') {
          existing.lastSeenAt = now;
          existing.value = check.value;
        } else {
          this.alerts.set(key, {
            id: randomUUID(),
            serverId,
            type: check.type,
            severity: check.severity,
            value: check.value,
            threshold: check.threshold,
            status: 'active',
            acknowledged: false,
            createdAt: now,
            lastSeenAt: now,
            resolvedAt: null
          });
        }
      } else if (existing?.status === 'active') {
        existing.status = 'resolved';
        existing.resolvedAt = now;
      }
    }

    return this.list(serverId);
  }

  list(serverId) {
    return [...this.alerts.values()]
      .filter(a => !serverId || a.serverId === serverId)
      .sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
  }

  acknowledge(id, actor) {
    const alert = [...this.alerts.values()]
      .find(a => a.id === id);

    if (!alert) {
      throw Object.assign(
        new Error('Alert not found'),
        { status: 404 }
      );
    }

    alert.acknowledged = true;
    alert.acknowledgedBy = actor;
    alert.acknowledgedAt =
      new Date().toISOString();

    return alert;
  }
}

export const alertEngine = new AlertEngine();
