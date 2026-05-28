/**
 * bagGenerator.js
 * Generates random bag data for the simulation.
 */

const AIRLINES = ['AA', 'UA', 'DL', 'SW', 'BA', 'LH', 'EK', 'SQ', 'QF', 'AF', 'JL', 'KE'];
const PRIORITY_WEIGHTS = { NORMAL: 0.7, PRIORITY: 0.2, URGENT: 0.1 };

/**
 * Pick a random priority level based on weighted distribution.
 * @returns {'NORMAL'|'PRIORITY'|'URGENT'}
 */
function randomPriority() {
  const r = Math.random();
  if (r < PRIORITY_WEIGHTS.URGENT) return 'URGENT';
  if (r < PRIORITY_WEIGHTS.URGENT + PRIORITY_WEIGHTS.PRIORITY) return 'PRIORITY';
  return 'NORMAL';
}

/**
 * Generate a realistic flight number.
 * @returns {string}
 */
function randomFlightNumber() {
  const airline = AIRLINES[Math.floor(Math.random() * AIRLINES.length)];
  const number = Math.floor(100 + Math.random() * 900);
  return `${airline}${number}`;
}

/**
 * Generate bag data for one bag.
 *
 * @param {string} originNode       – check-in node id
 * @param {string} destinationGate  – gate node id
 * @param {number} currentTick      – current simulation tick
 * @returns {{
 *   originNode: string,
 *   destinationGate: string,
 *   flightNumber: string,
 *   priority: 'NORMAL'|'PRIORITY'|'URGENT',
 *   departureTime: number
 * }}
 */
export function generateBag(originNode, destinationGate, currentTick) {
  const priority = randomPriority();

  // Departure time: URGENT bags have tighter deadlines
  let ticksUntilDeparture;
  switch (priority) {
    case 'URGENT':
      ticksUntilDeparture = 100 + Math.floor(Math.random() * 100);   // 10-20s at base rate
      break;
    case 'PRIORITY':
      ticksUntilDeparture = 200 + Math.floor(Math.random() * 200);   // 20-40s
      break;
    default:
      ticksUntilDeparture = 300 + Math.floor(Math.random() * 500);   // 30-80s
  }

  return {
    originNode,
    destinationGate,
    flightNumber: randomFlightNumber(),
    priority,
    departureTime: currentTick + ticksUntilDeparture,
  };
}

/**
 * Generate a batch of bags.
 * @param {string[]} checkInIds
 * @param {string[]} gateIds
 * @param {number} count
 * @param {number} currentTick
 * @returns {Array<ReturnType<typeof generateBag>>}
 */
export function generateBagBatch(checkInIds, gateIds, count, currentTick) {
  const bags = [];
  for (let i = 0; i < count; i++) {
    const origin = checkInIds[Math.floor(Math.random() * checkInIds.length)];
    const gate = gateIds[Math.floor(Math.random() * gateIds.length)];
    bags.push(generateBag(origin, gate, currentTick));
  }
  return bags;
}

export default generateBag;
