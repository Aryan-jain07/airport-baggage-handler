import { motion } from 'framer-motion';
import { BarChart3, Clock, Gauge, Package, AlertTriangle, PlaneTakeoff, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import CongestionChart from '../components/analytics/CongestionChart';
import ThroughputChart from '../components/analytics/ThroughputChart';
import ComparisonView from '../components/analytics/ComparisonView';
import useSimulation from '../hooks/useSimulation';
import useTheme from '../hooks/useTheme';

export default function PerformanceDashboard() {
  const { isDark } = useTheme();
  const sim = useSimulation();

  const kpis = [
    { label: 'Avg Delivery Time', value: sim.analytics.avgDeliveryTime?.toFixed(1), unit: 'min', icon: Clock, color: '#00d4ff', trend: 'down', trendValue: '12%' },
    { label: 'Throughput', value: sim.analytics.throughput, unit: 'bags/hr', icon: Package, color: '#10b981', trend: 'up', trendValue: '8%' },
    { label: 'Congestion', value: (sim.analytics.congestionLevel * 100).toFixed(0), unit: '%', icon: Gauge, color: sim.analytics.congestionLevel > 0.6 ? '#ef4444' : '#f59e0b', trend: 'down', trendValue: '15%' },
    { label: 'Delayed Bags', value: sim.analytics.delayedBags, unit: '', icon: AlertTriangle, color: '#f59e0b', trend: 'down', trendValue: '23%' },
    { label: 'Missed Flights', value: sim.analytics.missedFlights, unit: '', icon: PlaneTakeoff, color: '#ef4444', trend: 'down', trendValue: '80%' },
    { label: 'Total Processed', value: sim.analytics.totalBagsProcessed, unit: 'bags', icon: Activity, color: '#7c3aed', trend: 'up', trendValue: '5%' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen px-6 sm:px-8 py-10"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center flex flex-col items-center"
        >
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs mb-4 ${
              isDark
                ? 'border'
                : 'border'
            }`}
            style={{
              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : '#f0fdf4',
              color: isDark ? '#10b981' : '#16a34a',
              borderColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#bbf7d0',
            }}
          >
            <BarChart3 size={12} />
            Performance Analytics
          </div>
          <h1
            className="text-3xl sm:text-4xl font-black"
            style={{ color: isDark ? '#ffffff' : '#111827' }}
          >
            Performance <span className="gradient-text">Dashboard</span>
          </h1>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 mb-10">
          {kpis.map((kpi, i) => {
            const Icon = kpi.icon;
            const TrendIcon = kpi.trend === 'up' ? ArrowUpRight : ArrowDownRight;
            const isGoodTrend = (kpi.trend === 'down' && kpi.label !== 'Throughput' && kpi.label !== 'Total Processed') ||
                                (kpi.trend === 'up' && (kpi.label === 'Throughput' || kpi.label === 'Total Processed'));
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 sm:p-5 rounded-xl border backdrop-blur-xl"
                style={{
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.7)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#e5e7eb',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon size={16} style={{ color: kpi.color }} />
                  <div
                    className="flex items-center gap-0.5 text-[11px] font-medium"
                    style={{ color: isGoodTrend ? '#10b981' : '#ef4444' }}
                  >
                    <TrendIcon size={11} />
                    {kpi.trendValue}
                  </div>
                </div>

                <div
                  className="text-2xl font-black font-mono leading-none mb-2"
                  style={{ color: kpi.color }}
                >
                  {kpi.value}
                  {kpi.unit && (
                    <span
                      className="text-xs font-medium ml-1"
                      style={{ color: isDark ? '#6b7280' : '#9ca3af' }}
                    >
                      {kpi.unit}
                    </span>
                  )}
                </div>

                <div
                  className="text-xs leading-relaxed"
                  style={{ color: isDark ? '#6b7280' : '#6b7280' }}
                >
                  {kpi.label}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="space-y-6 mb-10">
          <CongestionChart />
          <ThroughputChart />
        </div>

        {/* Comparison */}
        <div className="mb-12">
          <ComparisonView />
        </div>
      </div>
    </motion.div>
  );
}
