import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import useSimulationStore from '../stores/simulationStore';
import { generateTimeSeriesData, generateThroughputData, generateCongestionData } from '../lib/algorithms';

export default function useSimulation() {
  const socketRef = useRef(null);
  const demoIntervalRef = useRef(null);
  const store = useSimulationStore();

  // Connect to backend Socket.IO
  useEffect(() => {
    store.setConnectionStatus('connecting');

    const socket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      timeout: 5000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      store.setConnectionStatus('connected');
      store.addEvent({
        type: 'success',
        timestamp: new Date().toLocaleTimeString(),
        message: 'Connected to backend server',
      });
    });

    socket.on('disconnect', () => {
      store.setConnectionStatus('disconnected');
      store.addEvent({
        type: 'warning',
        timestamp: new Date().toLocaleTimeString(),
        message: 'Disconnected from backend - running in demo mode',
      });
    });

    socket.on('connect_error', () => {
      store.setConnectionStatus('disconnected');
      // Start demo mode
      startDemoMode();
    });

    // Listen for simulation updates
    socket.on('simulation:state', (data) => {
      if (data.nodes) store.updateNodes(data.nodes);
      if (data.edges) store.updateEdges(data.edges);
      if (data.bags) store.updateBags(data.bags);
    });

    socket.on('simulation:event', (event) => {
      store.addEvent(event);
    });

    socket.on('simulation:analytics', (analytics) => {
      store.updateAnalytics(analytics);
      if (analytics.avgDeliveryTime) {
        store.appendDeliveryTime({
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          value: analytics.avgDeliveryTime,
        });
      }
      if (analytics.congestionLevel !== undefined) {
        store.appendCongestion({
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          adaptive: Math.round(analytics.congestionLevel * 100),
          traditional: Math.round(analytics.congestionLevel * 100 * 1.4),
        });
      }
    });

    // Timeout to start demo if no connection
    const demoTimeout = setTimeout(() => {
      if (store.connectionStatus !== 'connected') {
        startDemoMode();
      }
    }, 3000);

    return () => {
      clearTimeout(demoTimeout);
      socket.disconnect();
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
    };
  }, []);

  // Demo mode - simulate data updates
  const startDemoMode = useCallback(() => {
    if (demoIntervalRef.current) return;

    store.setConnectionStatus('disconnected');

    // Initialize chart data
    const initialDelivery = generateTimeSeriesData(20, 14, 4);
    const initialCongestion = generateCongestionData(20);
    const initialThroughput = generateThroughputData();

    initialDelivery.forEach((d) => store.appendDeliveryTime(d));
    initialCongestion.forEach((d) => store.appendCongestion(d));
    store.setThroughputData(initialThroughput);

    // Periodically update mock data
    demoIntervalRef.current = setInterval(() => {
      const state = useSimulationStore.getState();
      if (!state.isRunning) return;

      // Update analytics with slight variations
      const currentAnalytics = state.analytics;
      store.updateAnalytics({
        avgDeliveryTime: Math.max(5, currentAnalytics.avgDeliveryTime + (Math.random() - 0.5) * 2),
        throughput: Math.max(100, currentAnalytics.throughput + Math.floor((Math.random() - 0.5) * 40)),
        congestionLevel: Math.max(0.1, Math.min(0.95, currentAnalytics.congestionLevel + (Math.random() - 0.5) * 0.08)),
        totalBagsProcessed: currentAnalytics.totalBagsProcessed + Math.floor(Math.random() * 5) + 1,
      });

      // Add delivery time point
      store.appendDeliveryTime({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        value: Math.max(5, currentAnalytics.avgDeliveryTime + (Math.random() - 0.5) * 3),
      });

      // Simulate edge congestion changes
      const newEdges = state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          congestion: Math.max(0, Math.min(1, edge.data.congestion + (Math.random() - 0.5) * 0.1)),
        },
      }));
      store.updateEdges(newEdges);

      // Simulate node queue changes
      const newNodes = state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          queueSize: Math.max(0, node.data.queueSize + Math.floor((Math.random() - 0.45) * 3)),
          status: node.data.queueSize > 8 ? 'congested' : 'active',
        },
      }));
      store.updateNodes(newNodes);

      // Random events
      if (Math.random() > 0.6) {
        const eventTypes = ['info', 'success', 'warning'];
        const messages = [
          'Bag BG-' + (1000 + Math.floor(Math.random() * 9000)) + ' routed successfully',
          'Congestion update on conveyor segment',
          'Dynamic weight recalculation completed',
          'Priority bag fast-tracked through security',
          'Load balancing adjustment applied at junction J-2',
          'Throughput optimized on sorting station SORT-1',
        ];
        store.addEvent({
          type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
          timestamp: new Date().toLocaleTimeString(),
          message: messages[Math.floor(Math.random() * messages.length)],
        });
      }

      store.incrementTime();
    }, 2000);
  }, []);

  // Emit actions to backend
  const startSimulation = useCallback(() => {
    store.setRunning(true);
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:start');
    }
    store.addEvent({
      type: 'info',
      timestamp: new Date().toLocaleTimeString(),
      message: 'Simulation started',
    });
  }, []);

  const pauseSimulation = useCallback(() => {
    store.setRunning(false);
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:pause');
    }
    store.addEvent({
      type: 'info',
      timestamp: new Date().toLocaleTimeString(),
      message: 'Simulation paused',
    });
  }, []);

  const resumeSimulation = useCallback(() => {
    store.setRunning(true);
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:resume');
    }
  }, []);

  const resetSimulation = useCallback(() => {
    store.reset();
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:reset');
    }
    store.addEvent({
      type: 'info',
      timestamp: new Date().toLocaleTimeString(),
      message: 'Simulation reset',
    });
  }, []);

  const setSpeed = useCallback((speed) => {
    store.setSpeed(speed);
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:speed', { speed });
    }
  }, []);

  const injectFailure = useCallback((failureType) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:inject-failure', { type: failureType });
    }

    // Demo mode failure simulation
    const state = useSimulationStore.getState();
    const failureMessages = {
      'conveyor-failure': 'Conveyor belt failure injected - rerouting bags',
      'scanner-breakdown': 'Security scanner breakdown - queue building up',
      'peak-rush': 'Peak rush hour activated - bag rate tripled',
      'emergency-flight': 'Emergency flight added - priority routing engaged',
      'traffic-spike': 'Sudden traffic spike detected',
    };

    store.addEvent({
      type: 'error',
      timestamp: new Date().toLocaleTimeString(),
      message: failureMessages[failureType] || `Failure injected: ${failureType}`,
    });

    store.addAlert({
      type: failureType,
      message: failureMessages[failureType],
      severity: 'critical',
    });

    // Simulate failure on a random edge
    if (failureType === 'conveyor-failure') {
      const edgeIdx = Math.floor(Math.random() * state.edges.length);
      const newEdges = [...state.edges];
      newEdges[edgeIdx] = {
        ...newEdges[edgeIdx],
        data: { ...newEdges[edgeIdx].data, failed: true, congestion: 1 },
      };
      store.updateEdges(newEdges);
    }
  }, []);

  const loadPreset = useCallback((presetId) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('simulation:load-preset', { preset: presetId });
    }
    store.addEvent({
      type: 'info',
      timestamp: new Date().toLocaleTimeString(),
      message: `Loading preset scenario: ${presetId}`,
    });
  }, []);

  return {
    ...store,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    resetSimulation,
    setSpeed,
    injectFailure,
    loadPreset,
  };
}
