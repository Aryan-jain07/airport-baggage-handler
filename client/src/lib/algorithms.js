// Client-side algorithm implementations for visualization purposes

/**
 * Simplified Dijkstra's algorithm for visualization
 */
export function dijkstraVisualization(graph, startId, endId) {
  const distances = {};
  const previous = {};
  const visited = new Set();
  const steps = [];

  for (const nodeId of Object.keys(graph)) {
    distances[nodeId] = Infinity;
    previous[nodeId] = null;
  }
  distances[startId] = 0;

  const getMinNode = () => {
    let minDist = Infinity;
    let minNode = null;
    for (const nodeId of Object.keys(graph)) {
      if (!visited.has(nodeId) && distances[nodeId] < minDist) {
        minDist = distances[nodeId];
        minNode = nodeId;
      }
    }
    return minNode;
  };

  while (true) {
    const current = getMinNode();
    if (!current || current === endId) break;

    visited.add(current);
    steps.push({ type: 'visit', node: current, distances: { ...distances } });

    for (const neighbor of graph[current] || []) {
      if (visited.has(neighbor.id)) continue;
      const alt = distances[current] + neighbor.weight;
      if (alt < distances[neighbor.id]) {
        distances[neighbor.id] = alt;
        previous[neighbor.id] = current;
        steps.push({ type: 'update', node: neighbor.id, from: current, newDist: alt });
      }
    }
  }

  // Reconstruct path
  const path = [];
  let current = endId;
  while (current) {
    path.unshift(current);
    current = previous[current];
  }

  steps.push({ type: 'path', path });
  return { path, distance: distances[endId], steps };
}

/**
 * A* algorithm visualization
 */
export function astarVisualization(graph, startId, endId, heuristic) {
  const gScore = {};
  const fScore = {};
  const previous = {};
  const openSet = new Set([startId]);
  const closedSet = new Set();
  const steps = [];

  for (const nodeId of Object.keys(graph)) {
    gScore[nodeId] = Infinity;
    fScore[nodeId] = Infinity;
    previous[nodeId] = null;
  }
  gScore[startId] = 0;
  fScore[startId] = heuristic(startId, endId);

  while (openSet.size > 0) {
    let current = null;
    let minF = Infinity;
    for (const nodeId of openSet) {
      if (fScore[nodeId] < minF) {
        minF = fScore[nodeId];
        current = nodeId;
      }
    }

    if (current === endId) break;

    openSet.delete(current);
    closedSet.add(current);
    steps.push({ type: 'visit', node: current, fScore: fScore[current] });

    for (const neighbor of graph[current] || []) {
      if (closedSet.has(neighbor.id)) continue;
      const tentativeG = gScore[current] + neighbor.weight;
      if (tentativeG < gScore[neighbor.id]) {
        previous[neighbor.id] = current;
        gScore[neighbor.id] = tentativeG;
        fScore[neighbor.id] = tentativeG + heuristic(neighbor.id, endId);
        openSet.add(neighbor.id);
        steps.push({ type: 'update', node: neighbor.id, from: current, gScore: tentativeG });
      }
    }
  }

  const path = [];
  let node = endId;
  while (node) {
    path.unshift(node);
    node = previous[node];
  }

  steps.push({ type: 'path', path });
  return { path, distance: gScore[endId], steps };
}

/**
 * BFS visualization
 */
export function bfsVisualization(graph, startId) {
  const visited = new Set();
  const queue = [startId];
  const steps = [];
  const order = [];

  visited.add(startId);

  while (queue.length > 0) {
    const current = queue.shift();
    order.push(current);
    steps.push({ type: 'visit', node: current, queueSize: queue.length });

    for (const neighbor of graph[current] || []) {
      if (!visited.has(neighbor.id)) {
        visited.add(neighbor.id);
        queue.push(neighbor.id);
        steps.push({ type: 'discover', node: neighbor.id, from: current });
      }
    }
  }

  return { order, steps };
}

/**
 * Generate mock time series data
 */
export function generateTimeSeriesData(points = 20, baseValue = 50, variance = 15) {
  const data = [];
  let value = baseValue;
  const now = Date.now();

  for (let i = 0; i < points; i++) {
    value += (Math.random() - 0.5) * variance;
    value = Math.max(0, Math.min(100, value));
    data.push({
      time: new Date(now - (points - i) * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      value: Math.round(value * 10) / 10,
    });
  }
  return data;
}

/**
 * Generate mock throughput data
 */
export function generateThroughputData() {
  const stations = ['CI-1', 'CI-2', 'CI-3', 'SEC-1', 'SEC-2', 'SORT-1', 'SORT-2'];
  return stations.map((station) => ({
    station,
    throughput: Math.floor(Math.random() * 80) + 20,
    capacity: 100,
    utilization: Math.floor(Math.random() * 60) + 30,
  }));
}

/**
 * Generate mock congestion time series
 */
export function generateCongestionData(points = 30) {
  const data = [];
  const now = Date.now();
  let adaptive = 40;
  let traditional = 55;

  for (let i = 0; i < points; i++) {
    adaptive += (Math.random() - 0.55) * 8;
    traditional += (Math.random() - 0.45) * 10;
    adaptive = Math.max(5, Math.min(70, adaptive));
    traditional = Math.max(20, Math.min(95, traditional));
    data.push({
      time: new Date(now - (points - i) * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      adaptive: Math.round(adaptive),
      traditional: Math.round(traditional),
    });
  }
  return data;
}
