
import test from 'node:test';
import assert from 'node:assert/strict';

import { AlertEngine } from
  '../src/services/alertEngine.js';

function point(cpu = 20) {
  return {
    status: 'Connected',
    host: {
      cpu: { usagePercent: cpu },
      memory: { usagePercent: 40 },
      disk: { usagePercent: 30 }
    },
    mongo: {
      connectionUsagePercent: 25
    }
  };
}

test('creates CPU alert above threshold', () => {
  const engine = new AlertEngine();

  const alerts = engine.evaluate(
    'local',
    point(95)
  );

  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].type, 'CPU_HIGH');
  assert.equal(alerts[0].status, 'active');
});

test('does not duplicate active alerts', () => {
  const engine = new AlertEngine();

  engine.evaluate('local', point(95));
  engine.evaluate('local', point(96));

  assert.equal(engine.list().length, 1);
});

test('resolves alerts when metrics recover', () => {
  const engine = new AlertEngine();

  engine.evaluate('local', point(95));
  const alerts = engine.evaluate(
    'local',
    point(40)
  );

  assert.equal(alerts[0].status, 'resolved');
});

test('creates server down alert', () => {
  const engine = new AlertEngine();

  const alerts = engine.evaluate('local', {
    ...point(),
    status: 'Error'
  });

  assert.equal(
    alerts.some(a => a.type === 'SERVER_DOWN'),
    true
  );
});

test('acknowledges an existing alert', () => {
  const engine = new AlertEngine();

  const [alert] = engine.evaluate(
    'local',
    point(95)
  );

  const result = engine.acknowledge(
    alert.id,
    'test-admin'
  );

  assert.equal(result.acknowledged, true);
  assert.equal(result.acknowledgedBy, 'test-admin');
});

test('rejects an unknown alert ID', () => {
  const engine = new AlertEngine();

  assert.throws(
    () => engine.acknowledge('missing', 'admin'),
    /Alert not found/
  );
});
