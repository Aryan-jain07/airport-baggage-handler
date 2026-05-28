import { memo } from 'react';
import { getBezierPath, EdgeLabelRenderer } from '@xyflow/react';
import { getCongestionColor } from '../../lib/constants';

function CustomEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data, style,
}) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
  });

  const congestion = data?.congestion || 0;
  const isFailed = data?.failed || false;
  const color = isFailed ? '#ef4444' : getCongestionColor(congestion);
  const strokeWidth = isFailed ? 2 : Math.max(1.5, congestion * 4 + 1);

  return (
    <>
      {/* Background glow */}
      <path
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth + 4}
        strokeOpacity={0.15}
        className="react-flow__edge-path"
      />
      {/* Main edge */}
      <path
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={isFailed ? '8 4' : '6 3'}
        className="react-flow__edge-path"
        style={{
          animation: isFailed ? 'none' : `flow-dots ${2 - congestion}s linear infinite`,
          ...style,
        }}
      />
      {/* Weight label */}
      {data?.weight && (
        <EdgeLabelRenderer>
          <div
            className="absolute text-[9px] font-mono px-1 rounded"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              color: color,
              backgroundColor: 'rgba(10,14,26,0.7)',
              pointerEvents: 'none',
            }}
          >
            {isFailed ? '✕' : data.weight.toFixed(1)}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export default memo(CustomEdge);
