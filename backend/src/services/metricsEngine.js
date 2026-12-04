
export function rate(previous, current, seconds) {
  if (
    previous == null ||
    current == null ||
    !Number.isFinite(previous) ||
    !Number.isFinite(current) ||
    seconds <= 0 ||
    current < previous
  ) {
    return null;
  }

  return Number(
    ((current - previous) / seconds).toFixed(2)
  );
}

export function calculateMongoRates(
  previous,
  current,
  seconds
) {
  if (!previous) {
    return {
      readsPerSecond: null,
      writesPerSecond: null,
      commandsPerSecond: null
    };
  }

  const previousWrites =
    previous.insert + previous.update +
    previous.delete;

  const currentWrites =
    current.insert + current.update +
    current.delete;

  return {
    readsPerSecond: rate(
      previous.query + previous.getmore,
      current.query + current.getmore,
      seconds
    ),
    writesPerSecond: rate(
      previousWrites,
      currentWrites,
      seconds
    ),
    commandsPerSecond: rate(
      previous.command,
      current.command,
      seconds
    )
  };
}

export function normalizeCounters(raw = {}) {
  const keys = [
    'query',
    'getmore',
    'insert',
    'update',
    'delete',
    'command'
  ];

  return Object.fromEntries(
    keys.map(key => [
      key,
      Number(raw[key] ?? 0)
    ])
  );
}
