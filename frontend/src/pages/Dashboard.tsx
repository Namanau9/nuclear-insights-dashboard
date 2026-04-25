import type { ComponentType } from 'react';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Globe2, ShieldAlert } from 'lucide-react';
import ArsenalChart from '../charts/ArsenalChart';
import WorldMap from '../map/WorldMap';
import { fetchJson } from '../lib/api';

interface DashboardMetrics {
  nuclear_states_count: number;
  global_warheads_estimate: number;
  treaties_count: number;
}

interface TrendPoint {
  year: string;
  US: number;
  Russia: number;
}

interface NuclearState {
  country: string;
  lat: number;
  lon: number;
  warheads_estimated: number;
  color_hex: string;
}

interface DashboardPayload {
  metrics: DashboardMetrics;
  arsenal_trend: TrendPoint[];
  nuclear_states: NuclearState[];
}

interface StatCardProps {
  title: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  delay: number;
}

const StatCard = ({ title, value, icon: Icon, delay }: StatCardProps) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="scifi-panel p-5 flex items-start justify-between relative overflow-hidden group"
  >
    <div className="absolute -right-6 -top-6 text-primary/10 group-hover:text-primary/20 transition-colors duration-500">
      <Icon className="w-32 h-32" />
    </div>
    <div className="relative z-10">
      <p className="text-primary font-mono text-xs uppercase tracking-[0.2em] mb-1">[{title}]</p>
      <h3 className="text-3xl font-black font-mono text-white animate-pulse-glow hover:animate-glitch">{value}</h3>
    </div>
    <div className="relative z-10 p-3 border border-primary/30 bg-primary/10 rounded-none shadow-[0_0_10px_rgba(0,240,255,0.2)]">
      <Icon className="w-6 h-6 text-primary" />
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [states, setStates] = useState<NuclearState[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<DashboardPayload>('/api/data/dashboard')
      .then((data: DashboardPayload) => {
        setMetrics(data.metrics);
        setTrend(data.arsenal_trend);
        setStates(data.nuclear_states);
        setError(null);
      })
      .catch((error) => {
        console.error('Failed to load dashboard data:', error);
        setError('Dashboard data is unavailable. Check the backend connection and try again.');
      });
  }, []);

  const nuclearStatesValue = metrics ? `${metrics.nuclear_states_count}` : '-';
  const globalWarheadsValue = metrics ? `~${metrics.global_warheads_estimate.toLocaleString()}` : '-';
  const treatiesValue = metrics ? `${metrics.treaties_count}+` : '-';

  return (
    <div className="space-y-6">
      <header className="mb-10 relative">
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-3">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-warning">Global Nuclear</span> Dashboard
        </h1>
        <p className="text-textMuted font-medium text-lg max-w-2xl">Educational data on global nuclear arsenals and historical trends. No classified BS, just straight facts.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Nuclear States" value={nuclearStatesValue} icon={Globe2} delay={0.1} />
        <StatCard title="Est. Global Warheads" value={globalWarheadsValue} icon={ShieldAlert} delay={0.2} />
        <StatCard title="Treaties Signed" value={treatiesValue} icon={Activity} delay={0.3} />
      </div>

      {error ? (
        <div className="scifi-panel border border-accent/40 bg-accent/10 px-5 py-4 text-sm text-white">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[500px]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="lg:col-span-2 scifi-panel p-4 flex flex-col h-full"
        >
          <h2 className="text-lg font-mono font-bold text-primary mb-4 px-2 tracking-widest uppercase">&gt; Global Distribution Map_</h2>
          <div className="flex-1 rounded-none overflow-hidden border border-primary/20 bg-background/50 relative">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,240,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none z-10 mix-blend-screen opacity-30"></div>
            <WorldMap states={states} />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="scifi-panel p-4 flex flex-col h-full"
        >
          <h2 className="text-lg font-mono font-bold text-primary mb-4 px-2 tracking-widest uppercase">&gt; Arsenal Trends_</h2>
          <div className="flex-1 relative">
            <ArsenalChart data={trend} />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
