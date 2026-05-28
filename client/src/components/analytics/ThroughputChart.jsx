import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import GlassCard from '../common/GlassCard';
import useTheme from '../../hooks/useTheme';
import { getCongestionColor } from '../../lib/constants';
import { generateThroughputData } from '../../lib/algorithms';
import { useMemo } from 'react';

export default function ThroughputChart() {
  const { isDark } = useTheme();
  const data = useMemo(() => generateThroughputData(), []);

  const gridStroke = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
  const tickFill = isDark ? '#475569' : '#94a3b8';

  return (
    <GlassCard animate={false} padding="p-5">
      <h3
        className="text-xs font-semibold uppercase tracking-widest mb-5"
        style={{ color: isDark ? '#6b7280' : '#6b7280' }}
      >
        Station Utilization (%)
      </h3>
      <div style={{ width: '100%', height: 240, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={24} margin={{ top: 8, right: 12, left: -8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis dataKey="station" tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: tickFill }} tickLine={false} axisLine={false} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                background: isDark ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.95)',
                border: '1px solid rgba(0,212,255,0.15)',
                borderRadius: 10,
                fontSize: 11,
                padding: '8px 12px',
                color: isDark ? '#e2e8f0' : '#1e293b',
              }}
              formatter={(value) => [`${value}%`, 'Utilization']}
            />
            <Bar dataKey="utilization" radius={[6, 6, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={getCongestionColor(entry.utilization / 100)} fillOpacity={0.7} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
