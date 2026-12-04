
import si from 'systeminformation';

const clamp = value =>
  Math.max(0, Math.min(100, value));

export async function collectHostMetrics() {
  const [load, memory, disks] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.fsSize()
  ]);

  const rootDisk =
    disks.find(d => d.mount === '/') ||
    disks.find(d => d.size > 0);

  const usedMemory =
    memory.active ?? memory.used;

  return {
    source: 'mongopulse-host',
    hostname: (await si.osInfo()).hostname,
    cpu: {
      usagePercent: clamp(load.currentLoad || 0)
    },
    memory: {
      totalBytes: memory.total,
      usedBytes: usedMemory,
      availableBytes: memory.available,
      usagePercent: memory.total
        ? clamp(usedMemory / memory.total * 100)
        : null
    },
    disk: rootDisk ? {
      mount: rootDisk.mount,
      totalBytes: rootDisk.size,
      usedBytes: rootDisk.used,
      availableBytes: rootDisk.available,
      usagePercent: clamp(rootDisk.use)
    } : null,
    collectedAt: new Date().toISOString()
  };
}
