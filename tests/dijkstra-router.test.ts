import test from 'node:test';
import assert from 'node:assert/strict';
import { computeShortestPath, type AdjacencyGraph } from '../src/dijkstra-router.ts';

const CITY_GRAPH: AdjacencyGraph = {
  hub: [
    { to: 'sector-a', weight: 4 },
    { to: 'sector-b', weight: 2 },
  ],
  'sector-a': [{ to: 'dropoff', weight: 5 }],
  'sector-b': [
    { to: 'sector-a', weight: 1 },
    { to: 'dropoff', weight: 8 },
  ],
  dropoff: [],
  isolated: [],
};

test('finds lowest-cost multi-hop route and records traversal steps', () => {
  const result = computeShortestPath(CITY_GRAPH, 'hub', 'dropoff');
  assert.equal(result.distance, 8);
  assert.deepEqual(result.path, ['hub', 'sector-b', 'sector-a', 'dropoff']);
  assert.equal(result.visitedOrder[0], 'hub');
});

test('returns unreachable state cleanly for disconnected nodes', () => {
  const result = computeShortestPath(CITY_GRAPH, 'hub', 'isolated');
  assert.equal(result.distance, Infinity);
  assert.deepEqual(result.path, []);
});

test('rejects negative edge weights deterministically', () => {
  const badGraph: AdjacencyGraph = {
    a: [{ to: 'b', weight: -1 }],
    b: [],
  };
  assert.throws(() => computeShortestPath(badGraph, 'a', 'b'), RangeError);
});
