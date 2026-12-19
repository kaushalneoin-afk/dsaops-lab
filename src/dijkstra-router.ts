export interface WeightedEdge {
  to: string;
  weight: number;
}

export type AdjacencyGraph = Record<string, WeightedEdge[]>;

export interface ShortestPathResult {
  distance: number;
  path: string[];
  visitedOrder: string[];
}

/**
 * Deterministic Dijkstra shortest-path solver used to drive step-by-step
 * routing visualizations in DSAOps Lab (Uber Routing & Logistics Hub).
 */
export function computeShortestPath(
  graph: AdjacencyGraph,
  start: string,
  target: string,
): ShortestPathResult {
  if (!(start in graph) || !(target in graph)) {
    throw new RangeError(`Unknown node: ${!(start in graph) ? start : target}`);
  }

  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const unvisited = new Set<string>(Object.keys(graph));
  const visitedOrder: string[] = [];

  for (const node of unvisited) {
    distances.set(node, node === start ? 0 : Infinity);
    previous.set(node, null);
  }

  while (unvisited.size > 0) {
    let current: string | null = null;
    let bestDistance = Infinity;

    for (const node of unvisited) {
      const dist = distances.get(node) ?? Infinity;
      if (dist < bestDistance) {
        bestDistance = dist;
        current = node;
      }
    }

    if (current === null || bestDistance === Infinity) {
      break;
    }

    unvisited.delete(current);
    visitedOrder.push(current);

    if (current === target) {
      break;
    }

    for (const edge of graph[current] ?? []) {
      if (edge.weight < 0) {
        throw new RangeError(`Negative edge weight unsupported: ${current} -> ${edge.to}`);
      }
      if (!unvisited.has(edge.to)) {
        continue;
      }
      const candidate = bestDistance + edge.weight;
      if (candidate < (distances.get(edge.to) ?? Infinity)) {
        distances.set(edge.to, candidate);
        previous.set(edge.to, current);
      }
    }
  }

  const finalDistance = distances.get(target) ?? Infinity;
  if (finalDistance === Infinity) {
    return { distance: Infinity, path: [], visitedOrder };
  }

  const path: string[] = [];
  let cursor: string | null = target;
  while (cursor !== null) {
    path.unshift(cursor);
    cursor = previous.get(cursor) ?? null;
  }

  return { distance: finalDistance, path, visitedOrder };
}
