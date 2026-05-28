import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'framer-motion';
import { CheckSquare, Shield, GitBranch, Package, PlaneTakeoff } from 'lucide-react';
import { NODE_TYPES } from '../../lib/constants';
import useTheme from '../../hooks/useTheme';

const iconMap = { CheckSquare, Shield, GitBranch, Package, PlaneTakeoff };

function CustomNode({ data, selected }) {
  const { isDark } = useTheme();
  const config = NODE_TYPES[data.nodeType] || NODE_TYPES.JUNCTION;
  const Icon = iconMap[config.icon] || GitBranch;
  const isCongested = data.status === 'congested';
  const isFailed = data.status === 'failed';

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`
        relative px-3 py-2 rounded-xl min-w-[80px] text-center
        border-2 transition-all duration-300
        ${isDark ? 'bg-[#0f172a]/90' : 'bg-white/90'}
        backdrop-blur-sm
        ${selected ? 'ring-2 ring-cyan' : ''}
      `}
      style={{
        borderColor: isFailed ? '#ef4444' : isCongested ? '#f59e0b' : config.borderColor,
        boxShadow: isFailed
          ? '0 0 20px rgba(239,68,68,0.4)'
          : isCongested
          ? '0 0 15px rgba(245,158,11,0.3)'
          : `0 0 15px ${config.bgColor}`,
      }}
    >
      <Handle type="target" position={Position.Left} className="!bg-gray-500 !w-2 !h-2 !border-0" />
      <Handle type="source" position={Position.Right} className="!bg-gray-500 !w-2 !h-2 !border-0" />

      <div className="flex flex-col items-center gap-1">
        <Icon size={16} style={{ color: config.color }} />
        <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {data.label}
        </div>
        <div className="text-[10px] opacity-60">{config.label}</div>
        {data.queueSize > 0 && (
          <div
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
            style={{
              backgroundColor: data.queueSize > 6 ? '#ef4444' : data.queueSize > 3 ? '#f59e0b' : '#10b981',
            }}
          >
            {data.queueSize}
          </div>
        )}
      </div>

      {isFailed && (
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-red-500"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

export default memo(CustomNode);
