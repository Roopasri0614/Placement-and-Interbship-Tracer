import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Clock, BarChart3, PieChart as PieIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { getAllApplications, getJobs } from '../../lib/api';

const PIE_COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#ef4444', '#f97316', '#6b7280'];

export function HiringAnalytics() {
  const [apps, setApps] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAllApplications().catch(() => []),
      getJobs().catch(() => []),
    ]).then(([a, j]) => {
      setApps(a);
      setJobs(j);
    }).finally(() => setLoading(false));
  }, []);

  // Status breakdown
  const statusCounts = ['Applied', 'Pending', 'Interview', 'Selected', 'Rejected'].map(s => ({
    name: s, value: apps.filter(a => a.status === s).length,
  })).filter(s => s.value > 0);

  // Applications per company
  const companyMap: Record<string, number> = {};
  apps.forEach(a => { companyMap[a.company] = (companyMap[a.company] || 0) + 1; });
  const companyData = Object.entries(companyMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([company, count]) => ({ company, count }));

  // Job type distribution
  const typeMap: Record<string, number> = {};
  jobs.forEach(j => { typeMap[j.type] = (typeMap[j.type] || 0) + 1; });
  const typeData = Object.entries(typeMap).map(([name, value]) => ({ name, value }));

  const totalApps = apps.length;
  const selectedPct = totalApps > 0 ? Math.round((apps.filter(a => a.status === 'Selected').length / totalApps) * 100) : 0;
  const responseRate = totalApps > 0 ? Math.round(((totalApps - apps.filter(a => a.status === 'Applied').length) / totalApps) * 100) : 0;

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Hiring Analytics
        </h1>
        <p className="text-gray-400 mt-1">Insights into your hiring pipeline and performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Applications', value: totalApps, icon: Users, color: 'blue' },
          { label: 'Jobs Posted', value: jobs.length, icon: BarChart3, color: 'purple' },
          { label: 'Selection Rate', value: `${selectedPct}%`, icon: TrendingUp, color: 'green' },
          { label: 'Response Rate', value: `${responseRate}%`, icon: Clock, color: 'orange' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5">
            <stat.icon className={`w-5 h-5 text-${stat.color}-400 mb-2`} />
            <p className="text-2xl sm:text-3xl font-bold text-white">{loading ? '…' : stat.value}</p>
            <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Status Breakdown Pie */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-4">Application Status Breakdown</h2>
          {statusCounts.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusCounts.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Applications per Company */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-white mb-4">Applications per Company</h2>
          {companyData.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={companyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="company" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Bar dataKey="count" fill="#a855f7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Job Type Distribution */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-white mb-4">Job Type Distribution</h2>
        {typeData.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No jobs posted yet</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {typeData.map((t, i) => (
              <div key={t.name} className="p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                <p className="text-2xl sm:text-3xl font-bold text-white">{t.value}</p>
                <p className="text-[10px] sm:text-sm text-gray-400 mt-1">{t.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
