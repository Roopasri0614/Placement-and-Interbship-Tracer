import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Building, Download, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { getAllApplications, getJobs } from '../../lib/api';

const PIE_COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#ef4444', '#f97316'];

const monthlyTrend = [
  { month: 'Jan', placements: 12, applications: 45 },
  { month: 'Feb', placements: 18, applications: 52 },
  { month: 'Mar', placements: 22, applications: 58 },
  { month: 'Apr', placements: 28, applications: 65 },
  { month: 'May', placements: 35, applications: 72 },
  { month: 'Jun', placements: 42, applications: 78 },
];

const deptData = [
  { dept: 'CSE', placed: 45, total: 60 },
  { dept: 'IT', placed: 32, total: 50 },
  { dept: 'ECE', placed: 20, total: 40 },
  { dept: 'MECH', placed: 15, total: 35 },
  { dept: 'EEE', placed: 12, total: 30 },
];

export function PlacementReports() {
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

  const totalApps = apps.length;
  const selected = apps.filter(a => a.status === 'Selected').length;
  const placementPct = totalApps > 0 ? Math.round((selected / totalApps) * 100) : 0;

  // Status pie chart
  const statusData = ['Applied', 'Interview', 'Selected', 'Rejected', 'Pending'].map(s => ({
    name: s, value: apps.filter(a => a.status === s).length,
  })).filter(d => d.value > 0);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Placement Reports
          </h1>
          <p className="text-gray-400 mt-1">Comprehensive analytics and reports on placement performance</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all">
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Applications', value: loading ? '…' : totalApps, icon: BarChart3, color: 'blue' },
          { label: 'Students Placed', value: loading ? '…' : selected, icon: Users, color: 'green' },
          { label: 'Placement Rate', value: loading ? '…' : `${placementPct}%`, icon: TrendingUp, color: 'purple' },
          { label: 'Active Companies', value: loading ? '…' : jobs.length > 0 ? new Set(jobs.map(j => j.company)).size : 0, icon: Building, color: 'orange' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5">
            <stat.icon className={`w-5 h-5 text-${stat.color}-400 mb-2`} />
            <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
            <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Monthly Placement Trend</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
              <Line type="monotone" dataKey="placements" stroke="#22c55e" strokeWidth={3} dot={{ fill: '#22c55e', r: 5 }} name="Placements" />
              <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#3b82f6', r: 4 }} name="Applications" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Application Status Distribution</h2>
          {statusData.length === 0 ? (
            <p className="text-gray-400 text-center py-16">No application data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Department-wise Placement */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Department-wise Placement</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={deptData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="dept" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
            <Bar dataKey="placed" fill="#22c55e" radius={[8, 8, 0, 0]} name="Placed" />
            <Bar dataKey="total" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Total Students" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
          <p className="text-xs sm:text-sm text-gray-400 mb-1">Highest Placement Dept</p>
          <p className="text-xl sm:text-2xl font-bold text-green-400">CSE — 75%</p>
          <p className="text-[10px] sm:text-xs text-gray-500 mt-1">45 out of 60 students placed</p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
          <p className="text-xs sm:text-sm text-gray-400 mb-1">Top Hiring Company</p>
          <p className="text-xl sm:text-2xl font-bold text-blue-400">TCS — 50 positions</p>
          <p className="text-[10px] sm:text-xs text-gray-500 mt-1">Highest hiring quota this year</p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
          <p className="text-xs sm:text-sm text-gray-400 mb-1">Avg Package</p>
          <p className="text-xl sm:text-2xl font-bold text-purple-400">₹8.5 LPA</p>
          <p className="text-[10px] sm:text-xs text-gray-500 mt-1">+12% from previous year</p>
        </div>
      </div>
    </div>
  );
}
