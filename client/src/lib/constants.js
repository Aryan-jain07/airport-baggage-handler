// ========== NODE TYPE CONFIGURATION ==========
export const NODE_TYPES = {
  CHECK_IN: {
    label: 'Check-In',
    color: '#3b82f6',
    bgColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: 'rgba(59, 130, 246, 0.5)',
    icon: 'CheckSquare',
  },
  SECURITY: {
    label: 'Security',
    color: '#f59e0b',
    bgColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.5)',
    icon: 'Shield',
  },
  JUNCTION: {
    label: 'Junction',
    color: '#64748b',
    bgColor: 'rgba(100, 116, 139, 0.15)',
    borderColor: 'rgba(100, 116, 139, 0.5)',
    icon: 'GitBranch',
  },
  SORTING: {
    label: 'Sorting',
    color: '#7c3aed',
    bgColor: 'rgba(124, 58, 237, 0.15)',
    borderColor: 'rgba(124, 58, 237, 0.5)',
    icon: 'Package',
  },
  GATE: {
    label: 'Gate',
    color: '#10b981',
    bgColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.5)',
    icon: 'PlaneTakeoff',
  },
};

// ========== ALGORITHM DATA ==========
export const ALGORITHMS = [
  {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    icon: 'Route',
    category: 'Pathfinding',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    brief: 'Finds shortest path using weighted graph traversal with a priority queue.',
    description:
      "Dijkstra's algorithm finds the shortest path from a source node to all other nodes in the graph. In our airport baggage system, it calculates the fastest route from check-in counters to departure gates, considering conveyor belt speeds, queue lengths, and current congestion levels.",
    airportRole:
      'Primary routing engine for finding optimal bag paths from check-in to gates. Dynamically re-routes when congestion is detected or conveyors fail.',
    advantages: [
      'Guarantees shortest path',
      'Efficient with priority queue optimization',
      'Handles dynamic weight updates',
      'Well-suited for non-negative edge weights',
    ],
    color: '#00d4ff',
  },
  {
    id: 'astar',
    name: 'A* Search Algorithm',
    icon: 'Star',
    category: 'Pathfinding',
    timeComplexity: 'O(E)',
    spaceComplexity: 'O(V)',
    brief: 'Heuristic-guided search that uses estimated distance to speed up pathfinding.',
    description:
      "A* improves upon Dijkstra's by using a heuristic function to estimate the remaining distance to the goal. This allows it to explore fewer nodes while still finding optimal paths. For airport baggage, the heuristic considers physical distance between nodes.",
    airportRole:
      'Used when the destination gate is known, providing faster route calculations than Dijkstra by focusing search toward the target gate.',
    advantages: [
      'Faster than Dijkstra for point-to-point queries',
      'Uses heuristic to prune search space',
      'Optimal with admissible heuristic',
      'Reduces computation time significantly',
    ],
    color: '#7c3aed',
  },
  {
    id: 'priority-queue',
    name: 'Priority Queue (Min-Heap)',
    icon: 'Layers',
    category: 'Data Structure',
    timeComplexity: 'O(log n) insert/extract',
    spaceComplexity: 'O(n)',
    brief: 'Efficiently manages bag priorities based on urgency, flight time, and status.',
    description:
      'A min-heap priority queue ensures that the most urgent bags (those with imminent flight departures or VIP status) are processed first. This data structure enables O(log n) insertion and extraction of the highest-priority element.',
    airportRole:
      'Manages the processing order at security checkpoints, sorting stations, and gate queues. Bags with closer departure times get priority.',
    advantages: [
      'O(log n) insert and extract-min operations',
      'Dynamic priority adjustments',
      'Fair scheduling with urgency-based ordering',
      'Prevents missed flights for tight connections',
    ],
    color: '#10b981',
  },
  {
    id: 'bfs-dfs',
    name: 'BFS / DFS Traversal',
    icon: 'Network',
    category: 'Graph Traversal',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    brief: 'Breadth-first and depth-first search for analyzing airport graph connectivity.',
    description:
      'BFS explores the graph level by level, finding shortest paths in unweighted graphs. DFS explores deeply before backtracking. Together, they are used for connectivity analysis, cycle detection, and finding alternative paths when conveyors fail.',
    airportRole:
      'Used for system diagnostics - checking if all gates are reachable, finding isolated sections after failures, and validating graph connectivity.',
    advantages: [
      'Complete graph exploration',
      'Connectivity verification',
      'Cycle and bottleneck detection',
      'Foundation for more complex algorithms',
    ],
    color: '#f59e0b',
  },
  {
    id: 'greedy-load-balancing',
    name: 'Greedy Load Balancing',
    icon: 'Scale',
    category: 'Optimization',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    brief: 'Distributes bags across conveyors to minimize maximum congestion.',
    description:
      'The greedy load balancing algorithm distributes incoming bags across available conveyor paths to minimize the maximum load on any single conveyor. At each step, it assigns the next bag to the least loaded available path.',
    airportRole:
      'Balances bag distribution across parallel conveyor belts at sorting hubs and junctions, preventing any single belt from becoming a bottleneck.',
    advantages: [
      'Prevents conveyor overload',
      'Simple and fast decision-making',
      'Adapts to real-time load changes',
      'Reduces overall system congestion',
    ],
    color: '#ec4899',
  },
  {
    id: 'queue-scheduling',
    name: 'Queue Scheduling (FIFO + Priority)',
    icon: 'ListOrdered',
    category: 'Scheduling',
    timeComplexity: 'O(1) enqueue/dequeue',
    spaceComplexity: 'O(n)',
    brief: 'Manages processing order at each station using hybrid FIFO and priority-based scheduling.',
    description:
      'Each processing station (security, sorting, gate) maintains a queue. The scheduling algorithm combines FIFO ordering with priority overrides based on flight departure times, ensuring fairness while preventing missed flights.',
    airportRole:
      'Controls the order of bag processing at every station. Normal flow follows FIFO, but bags with tight connection times are promoted in the queue.',
    advantages: [
      'Fair base ordering with FIFO',
      'Priority override for urgent bags',
      'O(1) standard operations',
      'Prevents starvation with aging mechanism',
    ],
    color: '#06b6d4',
  },
  {
    id: 'dynamic-weights',
    name: 'Dynamic Weight Updating',
    icon: 'RefreshCw',
    category: 'Optimization',
    timeComplexity: 'O(E) per update cycle',
    spaceComplexity: 'O(E)',
    brief: 'Continuously adjusts edge weights based on real-time congestion and failures.',
    description:
      'Edge weights in the airport graph are dynamically updated based on current conditions: queue lengths, conveyor speeds, failure states, and historical throughput. This enables the routing algorithms to always work with current data.',
    airportRole:
      'The backbone of the adaptive system. Monitors all conveyors and stations, updating weights every simulation tick. Failed conveyors get infinite weight, congested ones get higher weights.',
    advantages: [
      'Real-time adaptation to conditions',
      'Responds to failures instantly',
      'Considers multiple factors in weight calculation',
      'Enables truly adaptive routing',
    ],
    color: '#f43f5e',
  },
];

// ========== CONGESTION THRESHOLDS ==========
export const CONGESTION = {
  LOW: { max: 0.3, color: '#10b981', label: 'Low' },
  MODERATE: { max: 0.6, color: '#f59e0b', label: 'Moderate' },
  HIGH: { max: 0.85, color: '#f97316', label: 'High' },
  CRITICAL: { max: 1.0, color: '#ef4444', label: 'Critical' },
};

export const getCongestionColor = (level) => {
  if (level <= CONGESTION.LOW.max) return CONGESTION.LOW.color;
  if (level <= CONGESTION.MODERATE.max) return CONGESTION.MODERATE.color;
  if (level <= CONGESTION.HIGH.max) return CONGESTION.HIGH.color;
  return CONGESTION.CRITICAL.color;
};

export const getCongestionLabel = (level) => {
  if (level <= CONGESTION.LOW.max) return CONGESTION.LOW.label;
  if (level <= CONGESTION.MODERATE.max) return CONGESTION.MODERATE.label;
  if (level <= CONGESTION.HIGH.max) return CONGESTION.HIGH.label;
  return CONGESTION.CRITICAL.label;
};

// ========== PRESET SCENARIOS ==========
export const SCENARIOS = [
  {
    id: 'normal',
    name: 'Normal Operations',
    description: 'Standard airport flow with moderate traffic',
    bagRate: 5,
    congestion: 0.3,
    failureProbability: 0.02,
    icon: 'Plane',
  },
  {
    id: 'rush-hour',
    name: 'Rush Hour',
    description: 'Peak traffic with high bag volumes',
    bagRate: 15,
    congestion: 0.7,
    failureProbability: 0.05,
    icon: 'Users',
  },
  {
    id: 'equipment-failure',
    name: 'Equipment Failure',
    description: 'Multiple conveyor failures requiring re-routing',
    bagRate: 8,
    congestion: 0.5,
    failureProbability: 0.3,
    icon: 'AlertTriangle',
  },
  {
    id: 'emergency',
    name: 'Emergency Scenario',
    description: 'Critical failures with maximum stress test',
    bagRate: 20,
    congestion: 0.9,
    failureProbability: 0.4,
    icon: 'Siren',
  },
];

// ========== FEATURES LIST ==========
export const FEATURES = [
  {
    title: 'Real-Time Graph Visualization',
    description:
      'Interactive airport network graph with animated bag flow, congestion heatmaps, and dynamic edge weights.',
    icon: 'Network',
  },
  {
    title: 'Adaptive Routing Engine',
    description:
      'Dijkstra & A* powered routing that dynamically adapts to congestion, failures, and priority bags.',
    icon: 'Route',
  },
  {
    title: 'Congestion Analytics',
    description:
      'Real-time KPI dashboard with throughput metrics, delivery times, and congestion trend analysis.',
    icon: 'BarChart3',
  },
  {
    title: 'Failure Simulation',
    description:
      'Inject conveyor failures, scanner breakdowns, and traffic spikes to test system resilience.',
    icon: 'AlertTriangle',
  },
  {
    title: 'Priority Queue Management',
    description:
      'Smart bag prioritization based on flight departure times, VIP status, and connection urgency.',
    icon: 'ListOrdered',
  },
  {
    title: 'Algorithm Visualization',
    description:
      'Step-by-step visualization of pathfinding algorithms with complexity analysis and comparisons.',
    icon: 'Code2',
  },
];

// ========== MOCK DATA FOR DEMO MODE ==========
export const MOCK_ANALYTICS = {
  avgDeliveryTime: 14.3,
  throughput: 847,
  congestionLevel: 0.42,
  delayedBags: 23,
  missedFlights: 2,
  totalBagsProcessed: 3421,
  systemUptime: 99.7,
  activeConveyors: 28,
  totalConveyors: 30,
};

export const MOCK_EVENTS = [
  { id: 1, type: 'info', timestamp: '13:01:22', message: 'Simulation started - Normal Operations mode' },
  { id: 2, type: 'success', timestamp: '13:01:23', message: 'Bag BG-1042 routed via Dijkstra: CI-2 → SEC-1 → J-3 → SORT-1 → G-A4' },
  { id: 3, type: 'warning', timestamp: '13:01:25', message: 'Congestion detected on conveyor SEC-1 → J-2 (78% capacity)' },
  { id: 4, type: 'info', timestamp: '13:01:26', message: 'Dynamic weight update: Edge J-2→SORT-1 weight increased to 8.4' },
  { id: 5, type: 'success', timestamp: '13:01:27', message: 'Bag BG-1043 delivered to Gate A7 in 12.3 minutes' },
  { id: 6, type: 'error', timestamp: '13:01:29', message: 'Conveyor failure detected: J-3 → SORT-2 (offline)' },
  { id: 7, type: 'warning', timestamp: '13:01:29', message: 'Re-routing 5 bags through alternative path J-3 → SORT-1' },
  { id: 8, type: 'success', timestamp: '13:01:30', message: 'All affected bags successfully re-routed' },
  { id: 9, type: 'info', timestamp: '13:01:32', message: 'Priority bag BG-1044 (VIP) promoted in security queue' },
  { id: 10, type: 'success', timestamp: '13:01:34', message: 'Bag BG-1044 fast-tracked to Gate B2 in 8.7 minutes' },
];

export const MOCK_NODES = [
  { id: 'ci-1', type: 'custom', position: { x: 50, y: 100 }, data: { label: 'CI-1', nodeType: 'CHECK_IN', queueSize: 3, status: 'active' } },
  { id: 'ci-2', type: 'custom', position: { x: 50, y: 250 }, data: { label: 'CI-2', nodeType: 'CHECK_IN', queueSize: 5, status: 'active' } },
  { id: 'ci-3', type: 'custom', position: { x: 50, y: 400 }, data: { label: 'CI-3', nodeType: 'CHECK_IN', queueSize: 2, status: 'active' } },
  { id: 'sec-1', type: 'custom', position: { x: 250, y: 150 }, data: { label: 'SEC-1', nodeType: 'SECURITY', queueSize: 7, status: 'active' } },
  { id: 'sec-2', type: 'custom', position: { x: 250, y: 350 }, data: { label: 'SEC-2', nodeType: 'SECURITY', queueSize: 4, status: 'active' } },
  { id: 'j-1', type: 'custom', position: { x: 450, y: 100 }, data: { label: 'J-1', nodeType: 'JUNCTION', queueSize: 2, status: 'active' } },
  { id: 'j-2', type: 'custom', position: { x: 450, y: 250 }, data: { label: 'J-2', nodeType: 'JUNCTION', queueSize: 6, status: 'congested' } },
  { id: 'j-3', type: 'custom', position: { x: 450, y: 400 }, data: { label: 'J-3', nodeType: 'JUNCTION', queueSize: 1, status: 'active' } },
  { id: 'sort-1', type: 'custom', position: { x: 650, y: 175 }, data: { label: 'SORT-1', nodeType: 'SORTING', queueSize: 8, status: 'active' } },
  { id: 'sort-2', type: 'custom', position: { x: 650, y: 375 }, data: { label: 'SORT-2', nodeType: 'SORTING', queueSize: 3, status: 'active' } },
  { id: 'g-a4', type: 'custom', position: { x: 880, y: 80 }, data: { label: 'G-A4', nodeType: 'GATE', queueSize: 4, status: 'active' } },
  { id: 'g-a7', type: 'custom', position: { x: 880, y: 200 }, data: { label: 'G-A7', nodeType: 'GATE', queueSize: 2, status: 'active' } },
  { id: 'g-b2', type: 'custom', position: { x: 880, y: 320 }, data: { label: 'G-B2', nodeType: 'GATE', queueSize: 5, status: 'active' } },
  { id: 'g-b5', type: 'custom', position: { x: 880, y: 440 }, data: { label: 'G-B5', nodeType: 'GATE', queueSize: 1, status: 'active' } },
];

export const MOCK_EDGES = [
  { id: 'e-ci1-sec1', source: 'ci-1', target: 'sec-1', type: 'custom', data: { congestion: 0.3, failed: false, weight: 3.2 } },
  { id: 'e-ci2-sec1', source: 'ci-2', target: 'sec-1', type: 'custom', data: { congestion: 0.6, failed: false, weight: 5.1 } },
  { id: 'e-ci2-sec2', source: 'ci-2', target: 'sec-2', type: 'custom', data: { congestion: 0.2, failed: false, weight: 2.8 } },
  { id: 'e-ci3-sec2', source: 'ci-3', target: 'sec-2', type: 'custom', data: { congestion: 0.4, failed: false, weight: 3.5 } },
  { id: 'e-sec1-j1', source: 'sec-1', target: 'j-1', type: 'custom', data: { congestion: 0.5, failed: false, weight: 4.2 } },
  { id: 'e-sec1-j2', source: 'sec-1', target: 'j-2', type: 'custom', data: { congestion: 0.78, failed: false, weight: 7.3 } },
  { id: 'e-sec2-j2', source: 'sec-2', target: 'j-2', type: 'custom', data: { congestion: 0.35, failed: false, weight: 3.8 } },
  { id: 'e-sec2-j3', source: 'sec-2', target: 'j-3', type: 'custom', data: { congestion: 0.15, failed: false, weight: 2.1 } },
  { id: 'e-j1-sort1', source: 'j-1', target: 'sort-1', type: 'custom', data: { congestion: 0.4, failed: false, weight: 3.9 } },
  { id: 'e-j2-sort1', source: 'j-2', target: 'sort-1', type: 'custom', data: { congestion: 0.65, failed: false, weight: 6.1 } },
  { id: 'e-j2-sort2', source: 'j-2', target: 'sort-2', type: 'custom', data: { congestion: 0.3, failed: false, weight: 3.4 } },
  { id: 'e-j3-sort2', source: 'j-3', target: 'sort-2', type: 'custom', data: { congestion: 0.9, failed: true, weight: 999 } },
  { id: 'e-sort1-ga4', source: 'sort-1', target: 'g-a4', type: 'custom', data: { congestion: 0.25, failed: false, weight: 2.5 } },
  { id: 'e-sort1-ga7', source: 'sort-1', target: 'g-a7', type: 'custom', data: { congestion: 0.45, failed: false, weight: 4.0 } },
  { id: 'e-sort2-gb2', source: 'sort-2', target: 'g-b2', type: 'custom', data: { congestion: 0.55, failed: false, weight: 5.2 } },
  { id: 'e-sort2-gb5', source: 'sort-2', target: 'g-b5', type: 'custom', data: { congestion: 0.2, failed: false, weight: 2.3 } },
];

export const MOCK_BAGS = [
  { id: 'BG-1042', status: 'in-transit', flight: 'AA-204', gate: 'G-A4', priority: 'normal', currentNode: 'j-1', progress: 60 },
  { id: 'BG-1043', status: 'delivered', flight: 'UA-118', gate: 'G-A7', priority: 'normal', currentNode: 'g-a7', progress: 100 },
  { id: 'BG-1044', status: 'in-transit', flight: 'DL-307', gate: 'G-B2', priority: 'vip', currentNode: 'sec-1', progress: 30 },
  { id: 'BG-1045', status: 'queued', flight: 'SW-512', gate: 'G-B5', priority: 'urgent', currentNode: 'ci-3', progress: 10 },
  { id: 'BG-1046', status: 'in-transit', flight: 'AA-204', gate: 'G-A4', priority: 'normal', currentNode: 'sort-1', progress: 80 },
];

// ========== CHART COLORS ==========
export const CHART_COLORS = {
  cyan: '#00d4ff',
  purple: '#7c3aed',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  blue: '#3b82f6',
};

// ========== TECH STACK ==========
export const TECH_STACK = [
  { name: 'React 19', description: 'UI framework with hooks and concurrent features', icon: 'Code2', color: '#61dafb' },
  { name: 'Vite', description: 'Lightning-fast build tool and dev server', icon: 'Zap', color: '#646cff' },
  { name: 'Socket.IO', description: 'Real-time bidirectional communication', icon: 'Radio', color: '#25c2a0' },
  { name: 'React Flow', description: 'Interactive graph visualization library', icon: 'GitBranch', color: '#ff6b6b' },
  { name: 'Recharts', description: 'Composable chart library built on D3', icon: 'BarChart3', color: '#8884d8' },
  { name: 'Tailwind CSS', description: 'Utility-first CSS framework', icon: 'Palette', color: '#38bdf8' },
  { name: 'Framer Motion', description: 'Production-ready animation library', icon: 'Play', color: '#ff0055' },
  { name: 'Zustand', description: 'Lightweight state management', icon: 'Database', color: '#f59e0b' },
  { name: 'Node.js', description: 'Server-side JavaScript runtime', icon: 'Server', color: '#68a063' },
  { name: 'Express', description: 'Minimal web application framework', icon: 'Globe', color: '#ffffff' },
];

// ========== ARCHITECTURE STAGES ==========
export const ARCHITECTURE_STAGES = [
  {
    id: 'input',
    title: 'Input Bags',
    description: 'Bags enter the system at check-in counters with flight details, priority status, and destination gate.',
    tech: 'Socket.IO Events',
    icon: 'Package',
    color: '#3b82f6',
  },
  {
    id: 'graph',
    title: 'Graph Builder',
    description: 'Constructs and maintains the airport conveyor network as a weighted directed graph.',
    tech: 'Adjacency List + Node.js',
    icon: 'Network',
    color: '#00d4ff',
  },
  {
    id: 'routing',
    title: 'Routing Engine',
    description: "Computes optimal paths using Dijkstra's and A* algorithms with real-time edge weights.",
    tech: 'Priority Queue + A*',
    icon: 'Route',
    color: '#7c3aed',
  },
  {
    id: 'congestion',
    title: 'Congestion Analyzer',
    description: 'Monitors conveyor loads, queue lengths, and throughput to identify bottlenecks.',
    tech: 'Real-time Analytics',
    icon: 'Activity',
    color: '#f59e0b',
  },
  {
    id: 'weights',
    title: 'Dynamic Weight Modifier',
    description: 'Updates edge weights based on congestion data, failures, and historical patterns.',
    tech: 'Adaptive Algorithms',
    icon: 'RefreshCw',
    color: '#f43f5e',
  },
  {
    id: 'optimization',
    title: 'Optimization Engine',
    description: 'Applies load balancing, queue scheduling, and re-routing to optimize system performance.',
    tech: 'Greedy + Priority Queue',
    icon: 'Cpu',
    color: '#10b981',
  },
  {
    id: 'visualization',
    title: 'Visualization System',
    description: 'Renders the real-time state of the entire airport baggage network with interactive controls.',
    tech: 'React Flow + Recharts',
    icon: 'Monitor',
    color: '#ec4899',
  },
];
