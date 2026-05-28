import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Luggage, Network, BarChart3, Shield, Zap, Code2 } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import NeonButton from '../components/common/NeonButton';
import AnimatedCounter from '../components/common/AnimatedCounter';
import ParticleBackground from '../components/common/ParticleBackground';
import useTheme from '../hooks/useTheme';
import { FEATURES } from '../lib/constants';

const featureIcons = { Network, Route: Zap, BarChart3, AlertTriangle: Shield, ListOrdered: Luggage, Code2 };

const stats = [
  { label: 'Bags Optimized', value: 15420, suffix: '+' },
  { label: 'Avg Delivery', value: 12, suffix: ' min' },
  { label: 'Route Efficiency', value: 94, suffix: '%' },
  { label: 'Algorithms', value: 7, suffix: '' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  return (
    <div className="relative overflow-hidden">
      <ParticleBackground />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-6 sm:px-8 grid-overlay">
        <div className="relative z-10 w-full max-w-4xl mx-auto text-center py-24">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-10 ${
              isDark ? 'border' : 'bg-blue-50 border border-blue-200'
            }`}
            style={isDark ? { backgroundColor: 'rgba(0,212,255,0.08)', color: '#00d4ff', borderColor: 'rgba(0,212,255,0.2)' } : { color: '#2563eb' }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: '#10b981' }} />
            Airport Operations Intelligence System
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.1] mb-8"
          >
            <span className={isDark ? 'text-white' : 'text-gray-900'}>Adaptive Airport</span>
            <br />
            <span className="gradient-text-animated">Baggage Flow</span>
            <br />
            <span className={isDark ? 'text-white' : 'text-gray-900'}>Optimization</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className={`text-sm sm:text-base max-w-lg mx-auto mb-14 leading-relaxed ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}
          >
            A real-time simulation system that optimizes baggage routing using{' '}
            <span className="font-semibold" style={{ color: '#00d4ff' }}>Dijkstra's</span>,{' '}
            <span className="font-semibold" style={{ color: '#7c3aed' }}>A*</span>,{' '}
            <span className="font-semibold" style={{ color: '#10b981' }}>Priority Queues</span>, and{' '}
            <span className="font-semibold" style={{ color: '#f59e0b' }}>Dynamic Load Balancing</span>.
          </motion.p>

          {/* Simple decorative divider instead of clumpy conveyor */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mx-auto mb-14 h-px w-48 origin-center"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, transparent, #00d4ff, transparent)'
                : 'linear-gradient(90deg, transparent, #2563eb, transparent)',
            }}
          />

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-2"
          >
            <NeonButton size="lg" icon={ArrowRight} onClick={() => navigate('/simulation')}>
              Launch Simulation
            </NeonButton>
            <NeonButton size="lg" variant="ghost" icon={Code2} onClick={() => navigate('/algorithms')}>
              View Algorithms
            </NeonButton>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-20 px-6 sm:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl sm:text-5xl font-black gradient-text">
                  <AnimatedCounter value={stat.value} />{stat.suffix}
                </div>
                <div className={`text-sm mt-2.5 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className={`text-3xl sm:text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Powered by <span className="gradient-text">Advanced Algorithms</span>
            </h2>
            <p className={`text-sm leading-relaxed max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Real data structures and algorithms driving real-time baggage optimization
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {FEATURES.map((feature, i) => {
              const Icon = featureIcons[feature.icon] || Network;
              return (
                <GlassCard key={feature.title} delay={i * 0.1} glowColor="cyan">
                  <div className="flex items-start gap-4 p-5">
                    <div
                      className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(0,212,255,0.1)' }}
                    >
                      <Icon size={22} style={{ color: '#00d4ff' }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`text-sm font-bold mb-1.5 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {feature.title}
                      </h3>
                      <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <section className="relative py-16 px-8 border-t border-white/[0.06]">
        <div className="max-w-5xl mx-auto text-center">
          <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
            Built with React, Node.js, Socket.IO, and advanced graph algorithms
          </p>
        </div>
      </section>
    </div>
  );
}
