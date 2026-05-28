import { motion } from 'framer-motion';
import { Info, Heart } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import useTheme from '../hooks/useTheme';
import { TECH_STACK, FEATURES } from '../lib/constants';

export default function AboutPage() {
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
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs mb-5 border`}
            style={{
              backgroundColor: isDark ? 'rgba(0, 212, 255, 0.1)' : '#eff6ff',
              color: isDark ? '#00d4ff' : '#2563eb',
              borderColor: isDark ? 'rgba(0, 212, 255, 0.2)' : '#bfdbfe',
            }}
          >
            <Info size={12} />
            About the Project
          </div>
          <h1
            className={`text-3xl sm:text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            About <span className="gradient-text">AirFlow Optimizer</span>
          </h1>
          <p
            className="text-sm max-w-lg mx-auto leading-relaxed"
            style={{ color: isDark ? '#9ca3af' : '#4b5563' }}
          >
            A comprehensive demonstration of Data Structures and Algorithms
            applied to real-world airport baggage handling optimization.
          </p>
        </motion.div>

        {/* Project Overview */}
        <GlassCard className="mb-8" delay={0.1} padding="p-6">
          <h2
            className={`text-base font-bold mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            Project Overview
          </h2>
          <div
            className="text-sm leading-relaxed space-y-4"
            style={{ color: isDark ? '#d1d5db' : '#374151' }}
          >
            <p>
              The{' '}
              <strong>
                Adaptive Airport Baggage Flow Optimization System
              </strong>{' '}
              simulates a real airport's baggage handling infrastructure using
              graph-based models. The airport conveyor network is represented as
              a weighted directed graph where nodes are processing stations
              (check-in, security, sorting, gates) and edges are conveyor belts.
            </p>
            <p>
              The system uses multiple algorithms working in concert:{' '}
              <strong>Dijkstra's algorithm</strong> for standard routing,{' '}
              <strong>A* search</strong> for urgent bags,{' '}
              <strong>BFS/DFS</strong> for emergency rerouting,{' '}
              <strong>priority queues</strong> for bag prioritization, and{' '}
              <strong>greedy load balancing</strong> for congestion management.
            </p>
            <p>
              Edge weights are dynamically updated based on real-time
              congestion, queue sizes, and conveyor failures — enabling the
              system to continuously adapt and optimize baggage flow.
            </p>
          </div>
        </GlassCard>

        {/* Tech Stack */}
        <div className="mb-8">
          <h2
            className={`text-base font-bold mb-5 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            Technology Stack
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {TECH_STACK.map((tech, i) => {
              const Icon = LucideIcons[tech.icon] || LucideIcons.Box;
              return (
                <GlassCard
                  key={tech.name}
                  delay={i * 0.05}
                  padding="p-5"
                  className="text-center"
                >
                  <Icon
                    size={22}
                    style={{ color: tech.color }}
                    className="mx-auto mb-2.5"
                  />
                  <div
                    className={`text-xs font-bold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {tech.name}
                  </div>
                  <div className="text-[10px] opacity-50 mt-1 leading-tight">
                    {tech.description}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* Key Features */}
        <GlassCard className="mb-8" delay={0.2} padding="p-6">
          <h2
            className={`text-base font-bold mb-5 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            Key Features
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {FEATURES.map((feature) => {
              const Icon = LucideIcons[feature.icon] || LucideIcons.Star;
              return (
                <div
                  key={feature.title}
                  className="flex items-start gap-3.5"
                >
                  <div
                    className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(0, 212, 255, 0.1)' }}
                  >
                    <Icon size={15} style={{ color: '#00d4ff' }} />
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-semibold mb-1 ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {feature.title}
                    </div>
                    <div
                      className="text-[10px] leading-relaxed"
                      style={{ opacity: 0.5 }}
                    >
                      {feature.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center py-10"
        >
          <p
            className="text-sm flex items-center justify-center gap-1.5"
            style={{ color: isDark ? '#6b7280' : '#9ca3af' }}
          >
            Built with{' '}
            <Heart size={14} style={{ color: '#ef4444' }} /> for airport
            optimization
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
