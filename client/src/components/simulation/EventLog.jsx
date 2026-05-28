import { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';
import useSimulationStore from '../../stores/simulationStore';
import useTheme from '../../hooks/useTheme';

const typeColors = {
  info: '#00d4ff',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
};

const typeIcons = {
  info: '●',
  success: '✓',
  warning: '⚠',
  error: '✕',
};

export default function EventLog() {
  const { isDark } = useTheme();
  const events = useSimulationStore((s) => s.events);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className={`flex items-center gap-2.5 px-4 h-10 shrink-0 border-b ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        <Terminal size={14} style={{ color: '#10b981' }} />
        <span className={`text-[11px] font-semibold uppercase tracking-widest ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Event Log
        </span>
        <span
          className="ml-auto text-[9px] px-2 py-0.5 rounded-full font-mono uppercase tracking-wider"
          style={{ backgroundColor: 'rgba(16,185,129,0.08)', color: '#10b981' }}
        >
          Live
        </span>
      </div>

      {/* Log entries */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 py-2.5 font-mono text-[10px] space-y-1 min-h-0"
        style={{ backgroundColor: isDark ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.02)' }}
      >
        {events.map((event) => (
          <div key={event.id} className="flex gap-2.5 items-start py-0.5 leading-relaxed">
            <span className={`shrink-0 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{event.timestamp}</span>
            <span className="shrink-0" style={{ color: typeColors[event.type] }}>
              {typeIcons[event.type]}
            </span>
            <span className={`break-all ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{event.message}</span>
          </div>
        ))}
        <div className={`flex items-center gap-1.5 mt-2 ${isDark ? 'text-gray-700' : 'text-gray-300'}`}>
          <span className="animate-blink">▌</span>
          <span>awaiting events...</span>
        </div>
      </div>
    </div>
  );
}
