/**
 * presets.js
 * Pre-configured simulation scenarios for quick testing and demonstration.
 */

/**
 * @typedef {Object} Preset
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {'small'|'medium'|'large'} size
 * @property {number} trafficIntensity  – 0-1
 * @property {number} speed             – simulation speed multiplier
 * @property {boolean} autoFailures
 * @property {number} failureProbability
 * @property {Object[]} [scheduledEvents] – timed events to inject
 */

/** @type {Preset[]} */
const PRESETS = [
  {
    id: 'normal',
    name: 'Normal Operations',
    description: 'Standard airport operation with moderate traffic and no failures. Good for observing baseline behavior.',
    size: 'medium',
    trafficIntensity: 0.3,
    speed: 1,
    autoFailures: false,
    failureProbability: 0,
    scheduledEvents: [],
  },
  {
    id: 'peak-hour',
    name: 'Peak Hour Rush',
    description: 'High bag volume simulating morning rush hour. All conveyors running near capacity with elevated congestion.',
    size: 'large',
    trafficIntensity: 0.9,
    speed: 1,
    autoFailures: false,
    failureProbability: 0,
    scheduledEvents: [],
  },
  {
    id: 'conveyor-failure',
    name: 'Conveyor Failure Cascade',
    description: 'Random conveyor failures occur throughout the simulation, testing rerouting algorithms and system resilience.',
    size: 'medium',
    trafficIntensity: 0.5,
    speed: 1,
    autoFailures: true,
    failureProbability: 0.005,
    scheduledEvents: [
      // Inject specific failures at known ticks for reproducibility
      { tick: 50, action: 'fail_random_edge' },
      { tick: 150, action: 'fail_random_edge' },
      { tick: 250, action: 'fail_random_edge' },
      { tick: 300, action: 'repair_all' },
      { tick: 400, action: 'fail_random_edge' },
      { tick: 450, action: 'fail_random_edge' },
    ],
  },
  {
    id: 'vip-emergency',
    name: 'VIP Emergency',
    description: 'Many urgent and priority bags flood the system, testing priority queue handling and aging mechanisms.',
    size: 'medium',
    trafficIntensity: 0.7,
    speed: 1.5,
    autoFailures: false,
    failureProbability: 0,
    scheduledEvents: [
      { tick: 30, action: 'inject_urgent_bags', count: 10 },
      { tick: 80, action: 'inject_urgent_bags', count: 8 },
      { tick: 130, action: 'inject_urgent_bags', count: 12 },
      { tick: 200, action: 'inject_urgent_bags', count: 5 },
    ],
  },
  {
    id: 'stress-test',
    name: 'Stress Test',
    description: 'Maximum traffic, large airport, random failures, and frequent urgent bags. Pushes the system to its limits.',
    size: 'large',
    trafficIntensity: 1.0,
    speed: 2,
    autoFailures: true,
    failureProbability: 0.003,
    scheduledEvents: [
      { tick: 20, action: 'inject_urgent_bags', count: 15 },
      { tick: 100, action: 'fail_random_edge' },
      { tick: 150, action: 'inject_urgent_bags', count: 10 },
      { tick: 200, action: 'fail_random_edge' },
      { tick: 250, action: 'fail_random_edge' },
      { tick: 300, action: 'inject_urgent_bags', count: 20 },
      { tick: 350, action: 'repair_all' },
      { tick: 400, action: 'fail_random_edge' },
      { tick: 450, action: 'fail_random_edge' },
      { tick: 500, action: 'inject_urgent_bags', count: 15 },
    ],
  },
];

/**
 * Get all available presets.
 * @returns {Preset[]}
 */
export function getPresets() {
  return PRESETS.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    size: p.size,
    trafficIntensity: p.trafficIntensity,
  }));
}

/**
 * Get a specific preset by id.
 * @param {string} id
 * @returns {Preset | undefined}
 */
export function getPreset(id) {
  return PRESETS.find(p => p.id === id);
}

export default { getPresets, getPreset };
