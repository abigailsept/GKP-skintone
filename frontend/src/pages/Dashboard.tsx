import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Palette, TrendingUp, Users } from 'lucide-react';
import { fetchDashboardStats } from '../api/client';
import GkpLogo from '../components/GkpLogo';
import LoadingScreen from '../components/LoadingScreen';
import type { DashboardStats } from '../types';

const CHART_COLORS = ['#B8ACEF', '#A99AE8', '#7D6BE8', '#D9D2FF', '#8B7FF5'];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch(() => setError('Failed to load dashboard data. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading analytics..." />;
  }

  if (error || !stats) {
    return (
      <div className="py-20 text-center">
        <p className="text-gkp-error">{error || 'No data available'}</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Analyses', value: stats.total_analyses, icon: Users, color: 'text-gkp-deep' },
    { label: 'Avg Confidence', value: `${stats.average_confidence}%`, icon: TrendingUp, color: 'text-gkp-success' },
    { label: 'Top Shade', value: stats.top_shades[0]?.name || 'N/A', icon: Palette, color: 'text-gkp-soft' },
    { label: 'Categories', value: stats.skin_tone_distribution.length, icon: Activity, color: 'text-gkp-accent' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gkp-deep dark:text-gkp-lavender">Analytics Dashboard</h1>
          <p className="mt-2 text-gkp-muted dark:text-dark-text/60">
            Executive insights for GKP Shade Match AI
          </p>
        </div>
        <GkpLogo size="md" className="hidden sm:block" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-6 transition-shadow hover:shadow-[0_6px_24px_rgba(125,107,232,0.12)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gkp-muted dark:text-dark-text/50">{label}</p>
                <p className={`mt-1 font-display text-2xl font-bold ${color}`}>{value}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gkp-pale/50 dark:bg-gkp-deep/20">
                <Icon className={`h-6 w-6 ${color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h3 className="font-display mb-4 text-lg font-bold text-gkp-deep dark:text-gkp-lavender">Most Recommended Shades</h3>
          {stats.top_shades.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.top_shades} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#D9D2FF" />
                <XAxis type="number" tick={{ fill: '#6B6780', fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#6B6780', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #D9D2FF' }} />
                <Bar dataKey="count" fill="#7D6BE8" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-gkp-muted">No data yet</p>
          )}
        </div>

        <div className="glass-card p-6">
          <h3 className="font-display mb-4 text-lg font-bold text-gkp-deep dark:text-gkp-lavender">Skin Tone Distribution</h3>
          {stats.skin_tone_distribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.skin_tone_distribution}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(props) => {
                    const name = props.name ?? '';
                    const pct = props.percent ?? 0;
                    return `${name} ${(pct * 100).toFixed(0)}%`;
                  }}
                >
                  {stats.skin_tone_distribution.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #D9D2FF' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-gkp-muted">No data yet</p>
          )}
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-display mb-4 text-lg font-bold text-gkp-deep dark:text-gkp-lavender">Undertone Distribution</h3>
        {stats.undertone_distribution.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.undertone_distribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D9D2FF" />
              <XAxis dataKey="undertone" tick={{ fill: '#6B6780', fontSize: 12 }} />
              <YAxis tick={{ fill: '#6B6780', fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #D9D2FF' }} />
              <Bar dataKey="count" fill="#A99AE8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="py-8 text-center text-gkp-muted">No data yet</p>
        )}
      </div>

      {stats.recent_analyses.length > 0 && (
        <div className="glass-card overflow-hidden">
          <div className="gradient-gkp px-4 py-3">
            <h3 className="font-display text-lg font-bold text-white">Recent Analyses</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gkp-pale/50 text-left text-gkp-muted dark:border-gkp-deep/15 dark:text-dark-text/50">
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Skin Tone</th>
                  <th className="p-4 font-semibold">Undertone</th>
                  <th className="p-4 font-semibold">Shade</th>
                  <th className="p-4 font-semibold">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_analyses.map((row) => (
                  <tr key={row.id} className="border-b border-gkp-pale/30 transition-colors hover:bg-gkp-pale/20 dark:border-gkp-deep/10 dark:hover:bg-gkp-deep/10">
                    <td className="p-4">{new Date(row.created_at).toLocaleString()}</td>
                    <td className="p-4">{row.skin_tone_category}</td>
                    <td className="p-4">{row.undertone}</td>
                    <td className="p-4 font-medium">{row.recommended_shade}</td>
                    <td className="p-4 font-semibold text-gkp-deep dark:text-gkp-lavender">{row.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
