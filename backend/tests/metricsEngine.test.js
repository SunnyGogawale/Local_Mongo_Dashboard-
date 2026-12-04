
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  rate,
  calculateMongoRates,
  normalizeCounters
} from '../src/services/metricsEngine.js';

test('calculates operations per second', () => {
  assert.equal(rate(100, 150, 5), 10);
});

test('returns null for missing samples', () => {
  assert.equal(rate(null, 150, 5), null);
});

test('returns null when counters reset', () => {
  assert.equal(rate(150, 100, 5), null);
});

test('returns null for invalid time interval', () => {
  assert.equal(rate(100, 150, 0), null);
});

test('normalizes MongoDB counters', () => {
  const result = normalizeCounters({
    query: 100,
    insert: 50
  });

  assert.equal(result.query, 100);
  assert.equal(result.insert, 50);
  assert.equal(result.update, 0);
});

test('calculates reads, writes and commands', () => {
  const previous = {
    query: 100,
    getmore: 20,
    insert: 30,
    update: 10,
    delete: 5,
    command: 200
  };

  const current = {
    query: 150,
    getmore: 30,
    insert: 50,
    update: 20,
    delete: 10,
    command: 250
  };

  const result = calculateMongoRates(
    previous,
    current,
    5
  );

  assert.equal(result.readsPerSecond, 12);
  assert.equal(result.writesPerSecond, 7);
  assert.equal(result.commandsPerSecond, 10);
});
