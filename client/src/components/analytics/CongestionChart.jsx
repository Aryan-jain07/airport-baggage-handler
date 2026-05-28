import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import GlassCard from '../common/GlassCard';
import useSimulationStore from '../../stores/simulationStore';
import useTheme from '../../hooks/useTheme';

export default function CongestionChart() {
  const { isDark } = useTheme();
  const congestionHistory = useSimulationStore((s) => s.congestionHistory);
  const deliveryTimeHistory = useSimulationStore((s) => s.deliveryTimeHistory);

  const tooltipStyle = {
    background: isDark ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.95)',
    border: '1px solid rgba(0,212,255,0.15)',
    borderRadius: 10,
    fontSize: 11,
    padding: '8px 12px',
    color: isDark ? '#e2e8f0' : '#1e293b',
  };

  const gridStroke = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
  const tickFill = isDark ? '#475569' : '#94a3b8';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Delivery Time Chart */}
      <GlassCard animate={false} padding="p-5">
        <h3
          className="text-xs font-semibold uppercase tracking-widest mb-5"
          style={{ color: isDark ? '#6b7280' : '#6b7280' }}
        >
          Average Delivery Time (min)
        </h3>
        <div style={{ width: '100%', height: 220, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={deliveryTimeHistory} margin={{ top: 8, right: 12, left: -8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="value" stroke="#00d4ff" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#00d4ff' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Congestion Comparison */}
      <GlassCard animate={false} padding="p-5">
        <h3
          className="text-xs font-semibold uppercase tracking-widest mb-5"
          style={{ color: isDark ? '#6b7280' : '#6b7280' }}
        >
          Congestion: Adaptive vs Traditional (%)
        </h3>
        <div style={{ width: '100%', height: 220, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={congestionHistory} margin={{ top: 8, right: 12, left: -8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="traditional" stroke="#ef4444" fill="rgba(239,68,68,0.06)" strokeWidth={2} name="Traditional" />
              <Area type="monotone" dataKey="adaptive" stroke="#10b981" fill="rgba(16,185,129,0.06)" strokeWidth={2} name="Adaptive" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-5 mt-4 text-[10px]">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#10b981' }} />
            <span style={{ color: isDark ? '#6b7280' : '#6b7280' }}>Adaptive</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#ef4444' }} />
            <span style={{ color: isDark ? '#6b7280' : '#6b7280' }}>Traditional</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
