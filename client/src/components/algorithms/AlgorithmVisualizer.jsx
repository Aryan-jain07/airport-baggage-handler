import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import useTheme from '../../hooks/useTheme';

// Simple graph for demo
const DEMO_GRAPH = {
  nodes: [
    { id: 'A', x: 50, y: 150, label: 'CI-1' },
    { id: 'B', x: 180, y: 60, label: 'SEC-1' },
    { id: 'C', x: 180, y: 240, label: 'SEC-2' },
    { id: 'D', x: 320, y: 150, label: 'SORT' },
    { id: 'E', x: 460, y: 80, label: 'G-A1' },
    { id: 'F', x: 460, y: 220, label: 'G-B1' },
  ],
  edges: [
    { from: 'A', to: 'B', w: 3 },
    { from: 'A', to: 'C', w: 5 },
    { from: 'B', to: 'D', w: 4 },
    { from: 'C', to: 'D', w: 2 },
    { from: 'B', to: 'E', w: 7 },
    { from: 'D', to: 'E', w: 3 },
    { from: 'D', to: 'F', w: 4 },
    { from: 'C', to: 'F', w: 6 },
  ],
};

export default function AlgorithmVisualizer({ algorithmId }) {
  const { isDark } = useTheme();
  const [visitedNodes, setVisitedNodes] = useState(new Set());
  const [pathEdges, setPathEdges] = useState(new Set());
  const [currentNode, setCurrentNode] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [step, setStep] = useState(0);

  const nodeMap = {};
  DEMO_GRAPH.nodes.forEach((n) => { nodeMap[n.id] = n; });

  const reset = useCallback(() => {
    setVisitedNodes(new Set());
    setPathEdges(new Set());
    setCurrentNode(null);
    setIsRunning(false);
    setStep(0);
  }, []);

  const runDemo = useCallback(() => {
    reset();
    setIsRunning(true);

    const visitOrder = ['A', 'B', 'C', 'D', 'E'];
    const pathOrder = ['A-B', 'B-D', 'D-E'];

    visitOrder.forEach((nodeId, i) => {
      setTimeout(() => {
        setCurrentNode(nodeId);
        setVisitedNodes((prev) => new Set([...prev, nodeId]));
        setStep(i + 1);
      }, (i + 1) * 600);
    });

    setTimeout(() => {
      pathOrder.forEach((edge, i) => {
        setTimeout(() => {
          setPathEdges((prev) => new Set([...prev, edge]));
        }, i * 400);
      });
    }, visitOrder.length * 600 + 300);

    setTimeout(() => {
      setIsRunning(false);
    }, visitOrder.length * 600 + pathOrder.length * 400 + 500);
  }, [reset]);

  return (
    <GlassCard animate={false} padding="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: '#6b7280' }}
        >
          Algorithm Visualization
        </span>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={runDemo} disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}
          >
            <Play size={11} /> Run
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={reset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
              border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)',
            }}
          >
            <RotateCcw size={11} /> Reset
          </motion.button>
        </div>
      </div>

      {/* SVG Graph */}
      <svg
        viewBox="0 0 520 300"
        className="w-full rounded-xl"
        style={{
          height: 220,
          background: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.03)',
        }}
      >
        {/* Edges */}
        {DEMO_GRAPH.edges.map((edge) => {
          const from = nodeMap[edge.from];
          const to = nodeMap[edge.to];
          const edgeId = `${edge.from}-${edge.to}`;
          const isPath = pathEdges.has(edgeId);
          return (
            <g key={edgeId}>
              <line
                x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                stroke={isPath ? '#00d4ff' : isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'}
                strokeWidth={isPath ? 2.5 : 1.5}
                strokeDasharray={isPath ? '' : '4 3'}
              />
              <text
                x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 8}
                textAnchor="middle" fontSize="10" fill={isDark ? '#475569' : '#94a3b8'}
              >
                {edge.w}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {DEMO_GRAPH.nodes.map((node) => {
          const isVisited = visitedNodes.has(node.id);
          const isCurrent = currentNode === node.id;
          return (
            <g key={node.id}>
              {isCurrent && (
                <circle cx={node.x} cy={node.y} r={24} fill="none" stroke="#00d4ff" strokeWidth="1.5" opacity="0.3">
                  <animate attributeName="r" values="20;28;20" dur="1.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;0.08;0.3" dur="1.2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={node.x} cy={node.y} r={18}
                fill={isVisited ? (isCurrent ? '#00d4ff' : '#10b981') : isDark ? '#1e293b' : '#e2e8f0'}
                stroke={isVisited ? '#00d4ff' : isDark ? '#334155' : '#94a3b8'}
                strokeWidth="1.5"
              />
              <text
                x={node.x} y={node.y + 4}
                textAnchor="middle" fontSize="9" fontWeight="bold"
                fill={isVisited ? '#fff' : isDark ? '#94a3b8' : '#475569'}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 text-[10px]" style={{ color: '#6b7280' }}>
        <span>Step: {step} / {DEMO_GRAPH.nodes.length}</span>
        <span className="font-medium">
          {isRunning ? '● Running...' : step > 0 ? '✓ Complete' : '○ Ready'}
        </span>
      </div>
    </GlassCard>
  );
}
