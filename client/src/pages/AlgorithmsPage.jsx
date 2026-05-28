import { motion } from 'framer-motion';
import { Code2 } from 'lucide-react';
import AlgorithmCard from '../components/algorithms/AlgorithmCard';
import AlgorithmVisualizer from '../components/algorithms/AlgorithmVisualizer';
import GlassCard from '../components/common/GlassCard';
import useTheme from '../hooks/useTheme';
import { ALGORITHMS } from '../lib/constants';

export default function AlgorithmsPage() {
  const { isDark } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen px-6 sm:px-8 py-12"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 flex flex-col items-center"
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs mb-5"
            style={{
              background: isDark ? 'rgba(124, 58, 237, 0.1)' : '#f5f3ff',
              color: isDark ? '#a78bfa' : '#7c3aed',
              border: `1px solid ${isDark ? 'rgba(124, 58, 237, 0.2)' : '#e9d5ff'}`,
            }}
          >
            <Code2 size={12} />
            Data Structures &amp; Algorithms
          </div>
          <h1
            className="text-3xl sm:text-4xl font-black mb-4"
            style={{ color: isDark ? '#ffffff' : '#111827' }}
          >
            Algorithms &amp; <span className="gradient-text">Analysis</span>
          </h1>
          <p
            className="text-sm max-w-md mx-auto leading-relaxed"
            style={{ color: isDark ? '#9ca3af' : '#6b7280', lineHeight: '1.75' }}
          >
            Explore the algorithms powering the airport baggage optimization system.
            Each algorithm plays a specific role in routing, prioritization, and congestion management.
          </p>
        </motion.div>

        {/* Visualizer */}
        <div className="mb-10">
          <AlgorithmVisualizer algorithmId="dijkstra" />
        </div>

        {/* Algorithm grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {ALGORITHMS.map((algo) => (
            <AlgorithmCard key={algo.id} algorithm={algo} />
          ))}
        </div>

        {/* Comparison table */}
        <GlassCard animate={false} padding="p-6">
          <h2
            className="text-lg font-bold mb-5"
            style={{ color: isDark ? '#ffffff' : '#111827' }}
          >
            Algorithm Comparison
          </h2>
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-xs min-w-[540px]">
              <thead>
                <tr
                  style={{
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}`,
                  }}
                >
                  <th className="text-left py-3.5 px-4 text-[13px] font-semibold">Algorithm</th>
                  <th className="text-left py-3.5 px-4 text-[13px] font-semibold">Time</th>
                  <th className="text-left py-3.5 px-4 text-[13px] font-semibold">Space</th>
                  <th className="text-left py-3.5 px-4 text-[13px] font-semibold">Primary Use</th>
                  <th className="text-left py-3.5 px-4 text-[13px] font-semibold">Category</th>
                </tr>
              </thead>
              <tbody>
                {ALGORITHMS.map((algo) => (
                  <tr
                    key={algo.id}
                    style={{
                      borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : '#f3f4f6'}`,
                    }}
                  >
                    <td className="py-3.5 px-4">
                      <span className="font-medium" style={{ color: algo.color }}>{algo.name}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono" style={{ opacity: 0.6 }}>{algo.timeComplexity}</td>
                    <td className="py-3.5 px-4 font-mono" style={{ opacity: 0.6 }}>{algo.spaceComplexity}</td>
                    <td className="py-3.5 px-4 max-w-[200px] truncate" style={{ opacity: 0.7 }}>{algo.brief}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10px] whitespace-nowrap"
                        style={{
                          background: isDark ? 'rgba(255,255,255,0.05)' : '#f3f4f6',
                        }}
                      >
                        {algo.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </motion.div>
  );
}
