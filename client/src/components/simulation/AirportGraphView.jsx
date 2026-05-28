import { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CustomNode from './CustomNode';
import CustomEdge from './CustomEdge';
import useSimulationStore from '../../stores/simulationStore';
import useTheme from '../../hooks/useTheme';

const nodeTypes = { custom: CustomNode };
const edgeTypes = { custom: CustomEdge };

export default function AirportGraphView() {
  const { isDark } = useTheme();
  const storeNodes = useSimulationStore((s) => s.nodes);
  const storeEdges = useSimulationStore((s) => s.edges);

  const [nodes, setNodes, onNodesChange] = useNodesState(storeNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(storeEdges);

  // Sync store changes
  useMemo(() => {
    setNodes(storeNodes);
    setEdges(storeEdges);
  }, [storeNodes, storeEdges]);

  const onNodeClick = useCallback((_, node) => {
    console.log('Node clicked:', node);
  }, []);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border border-white/[0.06]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        className={isDark ? 'dark' : 'light'}
      >
        <Background
          variant="dots"
          gap={20}
          size={1}
          color={isDark ? 'rgba(0,212,255,0.08)' : 'rgba(0,0,0,0.08)'}
        />
        <Controls
          showInteractive={false}
          className={isDark ? 'dark' : ''}
        />
        <MiniMap
          nodeColor={(node) => {
            const types = {
              CHECK_IN: '#3b82f6',
              SECURITY: '#f59e0b',
              JUNCTION: '#64748b',
              SORTING: '#7c3aed',
              GATE: '#10b981',
            };
            return types[node.data?.nodeType] || '#64748b';
          }}
          maskColor={isDark ? 'rgba(10,14,26,0.8)' : 'rgba(255,255,255,0.8)'}
          style={{ borderRadius: 12 }}
        />
      </ReactFlow>
    </div>
  );
}
