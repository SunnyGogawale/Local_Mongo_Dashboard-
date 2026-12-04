
export class MetricsStore {
  constructor(maxPoints = 720) {
    this.maxPoints = maxPoints;
    this.data = new Map();
  }

  add(serverId, point) {
    const points = this.data.get(serverId) || [];

    points.push(point);

    if (points.length > this.maxPoints) {
      points.splice(
        0,
        points.length - this.maxPoints
      );
    }

    this.data.set(serverId, points);
  }

  latest(serverId) {
    const points = this.data.get(serverId) || [];
    return points.at(-1) || null;
  }

  history(serverId, limit = 120) {
    const safeLimit = Math.min(
      Math.max(1, Number(limit) || 120),
      this.maxPoints
    );

    return (this.data.get(serverId) || [])
      .slice(-safeLimit);
  }

  remove(serverId) {
    this.data.delete(serverId);
  }
}

export const metricsStore = new MetricsStore();
