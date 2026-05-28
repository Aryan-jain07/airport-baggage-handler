import { motion } from 'framer-motion';
import { Workflow } from 'lucide-react';
import ArchitectureDiagram from '../components/architecture/ArchitectureDiagram';
import useTheme from '../hooks/useTheme';

export default function SystemArchitecture() {
  const { isDark } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen px-6 sm:px-8 py-12"
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14 flex flex-col items-center"
        >
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs mb-5 ${
              isDark
                ? 'border'
                : 'border'
            }`}
            style={{
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : '#fffbeb',
              color: isDark ? '#f59e0b' : '#d97706',
              borderColor: isDark ? 'rgba(245, 158, 11, 0.2)' : '#fde68a',
            }}
          >
            <Workflow size={12} />
            System Design
          </div>
          <h1
            className={`text-3xl sm:text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            System <span className="gradient-text">Architecture</span>
          </h1>
          <p
            className="text-sm max-w-lg mx-auto leading-relaxed"
            style={{ color: isDark ? '#9ca3af' : '#4b5563' }}
          >
            The data pipeline from bag input to optimized delivery. Click each
            stage to learn more.
          </p>
        </motion.div>

        {/* Architecture diagram */}
        <div className="py-8">
          <ArchitectureDiagram />
        </div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <h2
            className={`text-xl sm:text-2xl font-bold mb-6 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            Data Flow Summary
          </h2>
          <div
            className="max-w-xl mx-auto text-sm leading-relaxed space-y-5"
            style={{ color: isDark ? '#9ca3af' : '#4b5563' }}
          >
            <p>
              When a bag enters the system at check-in, the{' '}
              <strong style={{ color: '#00d4ff' }}>Graph Builder</strong> maps
              it onto the airport conveyor network. The{' '}
              <strong style={{ color: '#7c3aed' }}>Routing Engine</strong> uses
              Dijkstra's or A* to compute the optimal path.
            </p>
            <p>
              The{' '}
              <strong style={{ color: '#f59e0b' }}>Congestion Analyzer</strong>{' '}
              continuously monitors all conveyor segments. When congestion is
              detected, the{' '}
              <strong style={{ color: '#ef4444' }}>
                Dynamic Weight Modifier
              </strong>{' '}
              updates edge weights to reflect current conditions.
            </p>
            <p>
              Finally, the{' '}
              <strong style={{ color: '#10b981' }}>
                Optimization Engine
              </strong>{' '}
              applies load balancing and queue scheduling to minimize delivery
              times and prevent bottlenecks, all visualized in real-time.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
