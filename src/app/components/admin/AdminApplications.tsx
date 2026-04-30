import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, CheckCircle, XCircle, Clock, Filter, ChevronDown, Search } from 'lucide-react';
import { getAllApplications, updateApplicationStatus } from '../../lib/api';

type StatusColor = 'green' | 'blue' | 'red' | 'orange' | 'purple' | 'gray';

const statusConfig: Record<string, { color: StatusColor; label: string }> = {
  Applied:   { color: 'blue',   label: 'Applied' },
  Pending:   { color: 'orange', label: 'Pending' },
  Eligible:  { color: 'blue',   label: 'Eligible' },
  Interview: { color: 'purple', label: 'Interview' },
  Selected:  { color: 'green',  label: 'Selected' },
  Rejected:  { color: 'red',    label: 'Rejected' },
};

const colorClasses: Record<StatusColor, string> = {
  green:  'bg-green-500/20 text-green-400 border-green-500/30',
  blue:   'bg-blue-500/20 text-blue-400 border-blue-500/30',
  red:    'bg-red-500/20 text-red-400 border-red-500/30',
  orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  gray:   'bg-gray-500/20 text-gray-400 border-gray-500/30',
  purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

const statusOptions = ['Applied', 'Pending', 'Eligible', 'Interview', 'Selected', 'Rejected'];

export function AdminApplications() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    getAllApplications()
      .then(setApps)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      const updated = await updateApplicationStatus(id, newStatus);
      setApps(apps.map(a => (a._id || a.id) === id ? { ...a, status: updated.status } : a));
    } catch {}
    setUpdatingId(null);
  };

  let filtered = filterStatus === 'All' ? apps : apps.filter(a => a.status === filterStatus);
  if (searchTerm) {
    const q = searchTerm.toLowerCase();
    filtered = filtered.filter(a =>
      a.userEmail?.toLowerCase().includes(q) ||
      a.company?.toLowerCase().includes(q) ||
      a.role?.toLowerCase().includes(q)
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          All Applications
        </h1>
        <p className="text-gray-400 mt-1">Complete oversight of all student applications across the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: apps.length, icon: ClipboardList, color: 'blue' },
          { label: 'Interview', value: apps.filter(a => a.status === 'Interview').length, icon: Clock, color: 'purple' },
          { label: 'Selected', value: apps.filter(a => a.status === 'Selected').length, icon: CheckCircle, color: 'green' },
          { label: 'Rejected', value: apps.filter(a => a.status === 'Rejected').length, icon: XCircle, color: 'red' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5">
            <stat.icon className={`w-5 h-5 text-${stat.color}-400 mb-2`} />
            <p className={`text-2xl sm:text-3xl font-bold text-${stat.color}-400`}>{stat.value}</p>
            <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search by student, company, or role..."
          className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 text-sm" />
        <div className="flex gap-2 flex-wrap">
          {['All', ...statusOptions].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-semibold border transition-all ${
                filterStatus === s ? 'bg-blue-500/30 text-blue-300 border-blue-500/40' : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 overflow-hidden">
        {loading ? (
          <p className="text-gray-400 text-center py-8">Loading applications...</p>
        ) : filtered.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No applications found.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
            <table className="w-full text-xs sm:text-sm min-w-[600px]">
              <thead>
                <tr className="text-gray-500 border-b border-white/10">
                  <th className="text-left pb-3 font-medium">Student</th>
                  <th className="text-left pb-3 font-medium">Company</th>
                  <th className="text-left pb-3 font-medium">Role</th>
                  <th className="text-left pb-3 font-medium">Applied</th>
                  <th className="text-left pb-3 font-medium">Status</th>
                  <th className="text-left pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((app: any) => {
                  const sc = statusConfig[app.status] || { color: 'gray' as StatusColor, label: app.status };
                  return (
                    <tr key={app._id || app.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 text-white font-medium">{app.userEmail}</td>
                      <td className="py-3 text-gray-300">{app.company}</td>
                      <td className="py-3 text-gray-300 truncate max-w-[150px]">{app.role}</td>
                      <td className="py-3 text-gray-500 text-xs">
                        {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                      </td>
                      <td className="py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${colorClasses[sc.color]}`}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="relative">
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app._id || app.id, e.target.value)}
                            disabled={updatingId === (app._id || app.id)}
                            className="appearance-none px-3 py-1.5 pr-7 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50">
                            {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
