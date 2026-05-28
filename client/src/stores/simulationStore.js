import { create } from 'zustand';
import {
  MOCK_NODES,
  MOCK_EDGES,
  MOCK_BAGS,
  MOCK_ANALYTICS,
  MOCK_EVENTS,
} from '../lib/constants';

const useSimulationStore = create((set, get) => ({
  // Connection
  connectionStatus: 'disconnected', // 'connected' | 'disconnected' | 'connecting'

  // Simulation state
  isRunning: false,
  speed: 1,
  elapsedTime: 0,

  // Graph
  nodes: MOCK_NODES,
  edges: MOCK_EDGES,

  // Bags
  bags: MOCK_BAGS,

  // Analytics
  analytics: MOCK_ANALYTICS,

  // Events
  events: MOCK_EVENTS,

  // Alerts
  activeAlerts: [],

  // Chart data
  deliveryTimeHistory: [],
  congestionHistory: [],
  throughputData: [],

  // Actions
  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setRunning: (running) => set({ isRunning: running }),

  setSpeed: (speed) => set({ speed }),

  updateNodes: (nodes) => set({ nodes }),

  updateEdges: (edges) => set({ edges }),

  updateGraph: (nodes, edges) => set({ nodes, edges }),

  updateBags: (bags) => set({ bags }),

  updateAnalytics: (analytics) =>
    set((state) => ({
      analytics: { ...state.analytics, ...analytics },
    })),

  addEvent: (event) =>
    set((state) => ({
      events: [
        ...state.events.slice(-99),
        { ...event, id: Date.now() },
      ],
    })),

  setEvents: (events) => set({ events }),

  addAlert: (alert) =>
    set((state) => ({
      activeAlerts: [...state.activeAlerts, { ...alert, id: Date.now() }],
    })),

  removeAlert: (alertId) =>
    set((state) => ({
      activeAlerts: state.activeAlerts.filter((a) => a.id !== alertId),
    })),

  clearAlerts: () => set({ activeAlerts: [] }),

  appendDeliveryTime: (dataPoint) =>
    set((state) => ({
      deliveryTimeHistory: [...state.deliveryTimeHistory.slice(-29), dataPoint],
    })),

  appendCongestion: (dataPoint) =>
    set((state) => ({
      congestionHistory: [...state.congestionHistory.slice(-29), dataPoint],
    })),

  setThroughputData: (data) => set({ throughputData: data }),

  incrementTime: () => set((state) => ({ elapsedTime: state.elapsedTime + 1 })),

  reset: () =>
    set({
      isRunning: false,
      speed: 1,
      elapsedTime: 0,
      nodes: MOCK_NODES,
      edges: MOCK_EDGES,
      bags: MOCK_BAGS,
      analytics: MOCK_ANALYTICS,
      events: MOCK_EVENTS,
      activeAlerts: [],
      deliveryTimeHistory: [],
      congestionHistory: [],
      throughputData: [],
    }),
}));

export default useSimulationStore;
