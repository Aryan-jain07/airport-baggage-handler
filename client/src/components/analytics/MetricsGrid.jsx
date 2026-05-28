import KPICard from './KPICard';
import useSimulationStore from '../../stores/simulationStore';

export default function MetricsGrid() {
  const analytics = useSimulationStore((s) => s.analytics);

  const kpis = [
    {
      label: 'Avg Delivery Time',
      value: analytics.avgDeliveryTime,
      icon: 'Clock',
      suffix: ' min',
      decimals: 1,
      color: 'cyan',
      trend: -8,
    },
    {
      label: 'Throughput',
      value: analytics.throughput,
      icon: 'TrendingUp',
      suffix: ' bags/hr',
      color: 'emerald',
      trend: 12,
    },
    {
      label: 'Congestion Level',
      value: analytics.congestionLevel * 100,
      icon: 'Activity',
      suffix: '%',
      color: analytics.congestionLevel > 0.6 ? 'danger' : analytics.congestionLevel > 0.3 ? 'amber' : 'emerald',
      trend: analytics.congestionLevel > 0.5 ? 5 : -3,
    },
    {
      label: 'Delayed Bags',
      value: analytics.delayedBags,
      icon: 'AlertCircle',
      color: 'amber',
      trend: -15,
    },
    {
      label: 'Missed Flights',
      value: analytics.missedFlights,
      icon: 'XCircle',
      color: 'danger',
      trend: 0,
    },
    {
      label: 'Total Processed',
      value: analytics.totalBagsProcessed,
      icon: 'Package',
      color: 'purple',
      trend: 18,
    },
    {
      label: 'System Uptime',
      value: analytics.systemUptime,
      icon: 'Shield',
      suffix: '%',
      decimals: 1,
      color: 'emerald',
      trend: 0,
    },
    {
      label: 'Active Conveyors',
      value: analytics.activeConveyors,
      icon: 'Cog',
      suffix: `/${analytics.totalConveyors}`,
      color: analytics.activeConveyors < analytics.totalConveyors ? 'amber' : 'emerald',
      trend: 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {kpis.map((kpi, i) => (
        <KPICard key={kpi.label} {...kpi} delay={i * 0.08} />
      ))}
    </div>
  );
}
