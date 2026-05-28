/**
 * socketHandler.js
 * Socket.IO event handler for real-time simulation control and state streaming.
 */

import { getPreset } from '../generators/presets.js';
import { generateBag, generateBagBatch } from '../generators/bagGenerator.js';

/**
 * Set up Socket.IO event handlers.
 *
 * @param {import('socket.io').Server} io
 * @param {import('../simulation/SimulationEngine.js').default} engine
 */
export default function setupSocketHandler(io, engine) {
  // ── Wire up engine callbacks to broadcast to all connected clients ──

  engine.onTick((state) => {
    io.emit('simulation:state', state);
  });

  engine.onEvent((event) => {
    io.emit('simulation:event', event);
  });

  engine.onAnalytics((analytics) => {
    io.emit('simulation:analytics', analytics);
  });

  // ── Handle scheduled preset events ──────────────────────────────

  let presetScheduledEvents = [];
  let activePresetId = null;

  function processScheduledEvents(tick) {
    const due = presetScheduledEvents.filter(e => e.tick === tick);
    for (const event of due) {
      switch (event.action) {
        case 'fail_random_edge': {
          const edges = engine.graph.getAllEdges().filter(e => !e.failed);
          if (edges.length > 0) {
            const randomEdge = edges[Math.floor(Math.random() * edges.length)];
            engine.injectFailure(randomEdge.id);
          }
          break;
        }
        case 'repair_all': {
          const failedEdges = engine.conveyorSystem.getFailedEdges();
          for (const e of failedEdges) {
            engine.repairEdge(e.id);
          }
          break;
        }
        case 'inject_urgent_bags': {
          const checkIns = engine.graph.getAllNodes().filter(n => n.type === 'CHECK_IN');
          const gates = engine.graph.getAllNodes().filter(n => n.type === 'GATE');
          const count = event.count || 5;
          for (let i = 0; i < count; i++) {
            const origin = checkIns[Math.floor(Math.random() * checkIns.length)];
            const gate = gates[Math.floor(Math.random() * gates.length)];
            engine.addBag({
              originNode: origin.id,
              destinationGate: gate.id,
              flightNumber: `VIP${Math.floor(100 + Math.random() * 900)}`,
              priority: 'URGENT',
              departureTime: engine.tick + 80 + Math.floor(Math.random() * 120),
            });
          }
          break;
        }
      }
    }
  }

  // Hook into tick to process preset events
  const originalOnTick = engine._onTick;
  engine.onTick((state) => {
    processScheduledEvents(state.tick);
    if (originalOnTick) originalOnTick(state);
    io.emit('simulation:state', state);
  });

  // ── Connection handler ──────────────────────────────────────────

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Send current state on connection
    socket.emit('simulation:state', engine.getState());

    // ─── Simulation control events ─────────────────────────────

    /**
     * simulation:start
     * Payload: { size?, trafficIntensity?, presetId? }
     */
    socket.on('simulation:start', (data = {}) => {
      try {
        const { size, trafficIntensity, presetId } = data;

        if (presetId) {
          const preset = getPreset(presetId);
          if (!preset) {
            socket.emit('simulation:error', { message: `Unknown preset: ${presetId}` });
            return;
          }
          engine.reset({
            size: preset.size,
            trafficIntensity: preset.trafficIntensity,
            autoFailures: preset.autoFailures,
          });
          engine.setSpeed(preset.speed);
          engine.failureProbability = preset.failureProbability;
          presetScheduledEvents = preset.scheduledEvents || [];
          activePresetId = presetId;
        } else {
          engine.reset({
            size: size || 'medium',
            trafficIntensity: trafficIntensity ?? 0.5,
          });
          presetScheduledEvents = [];
          activePresetId = null;
        }

        engine.start();
        io.emit('simulation:started', { tick: engine.tick, preset: activePresetId });
      } catch (err) {
        socket.emit('simulation:error', { message: err.message });
      }
    });

    /**
     * simulation:pause
     */
    socket.on('simulation:pause', () => {
      engine.pause();
      io.emit('simulation:paused', { tick: engine.tick });
    });

    /**
     * simulation:resume
     */
    socket.on('simulation:resume', () => {
      engine.resume();
      io.emit('simulation:resumed', { tick: engine.tick });
    });

    /**
     * simulation:reset
     * Payload: { size?, trafficIntensity? }
     */
    socket.on('simulation:reset', (data = {}) => {
      engine.reset({
        size: data.size || 'medium',
        trafficIntensity: data.trafficIntensity ?? 0.5,
      });
      presetScheduledEvents = [];
      activePresetId = null;
      io.emit('simulation:state', engine.getState());
    });

    /**
     * simulation:speed
     * Payload: { speed: number }
     */
    socket.on('simulation:speed', (data) => {
      if (data?.speed !== undefined) {
        engine.setSpeed(data.speed);
        io.emit('simulation:speed-changed', { speed: engine.speed });
      }
    });

    /**
     * simulation:inject-failure
     * Payload: { edgeId: string }
     */
    socket.on('simulation:inject-failure', (data) => {
      if (data?.edgeId) {
        engine.injectFailure(data.edgeId);
      } else {
        // Random failure
        const edges = engine.graph.getAllEdges().filter(e => !e.failed);
        if (edges.length > 0) {
          const randomEdge = edges[Math.floor(Math.random() * edges.length)];
          engine.injectFailure(randomEdge.id);
        }
      }
    });

    /**
     * simulation:repair-edge
     * Payload: { edgeId: string }
     */
    socket.on('simulation:repair-edge', (data) => {
      if (data?.edgeId) {
        engine.repairEdge(data.edgeId);
      }
    });

    /**
     * simulation:inject-bags
     * Payload: { count?, priority? }
     */
    socket.on('simulation:inject-bags', (data = {}) => {
      const count = data.count || 5;
      const priority = data.priority || 'NORMAL';

      const checkIns = engine.graph.getAllNodes().filter(n => n.type === 'CHECK_IN');
      const gates = engine.graph.getAllNodes().filter(n => n.type === 'GATE');

      if (checkIns.length === 0 || gates.length === 0) return;

      for (let i = 0; i < count; i++) {
        const origin = checkIns[Math.floor(Math.random() * checkIns.length)];
        const gate = gates[Math.floor(Math.random() * gates.length)];
        engine.addBag({
          originNode: origin.id,
          destinationGate: gate.id,
          flightNumber: `INJ${Math.floor(100 + Math.random() * 900)}`,
          priority,
          departureTime: engine.tick + 200 + Math.floor(Math.random() * 400),
        });
      }
    });

    /**
     * simulation:update-graph
     * Payload: { action: 'addNode'|'removeNode'|'addEdge'|'removeEdge'|'updateEdge', data: {...} }
     */
    socket.on('simulation:update-graph', (update) => {
      if (update?.action && update?.data) {
        engine.updateGraph(update);
      }
    });

    /**
     * simulation:load-preset
     * Payload: { presetId: string }
     */
    socket.on('simulation:load-preset', (data) => {
      const preset = getPreset(data?.presetId);
      if (!preset) {
        socket.emit('simulation:error', { message: `Unknown preset: ${data?.presetId}` });
        return;
      }

      engine.reset({
        size: preset.size,
        trafficIntensity: preset.trafficIntensity,
        autoFailures: preset.autoFailures,
      });
      engine.setSpeed(preset.speed);
      engine.failureProbability = preset.failureProbability;
      presetScheduledEvents = preset.scheduledEvents || [];
      activePresetId = preset.id;

      engine.start();
      io.emit('simulation:started', { tick: engine.tick, preset: activePresetId });
    });

    /**
     * Disconnect
     */
    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });
}
