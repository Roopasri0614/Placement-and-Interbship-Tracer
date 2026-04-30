import { motion } from 'framer-motion';
import { Building, Star, TrendingUp, Users, ExternalLink, Calendar } from 'lucide-react';

interface Company {
  id: string;
  name: string;
  industry: string;
  hiring: number;
  responseRate: number;
  satisfaction: number;
  health: 'excellent' | 'good' | 'poor';
  lastVisit: string;
  contactPerson: string;
  contactEmail: string;
}

const COMPANIES: Company[] = [
  { id: '1', name: 'Google', industry: 'Technology', hiring: 12, responseRate: 92, satisfaction: 4.9, health: 'excellent', lastVisit: '2024-12', contactPerson: 'John Smith', contactEmail: 'john@google.com' },
  { id: '2', name: 'Microsoft', industry: 'Technology', hiring: 10, responseRate: 88, satisfaction: 4.7, health: 'excellent', lastVisit: '2024-11', contactPerson: 'Sarah Lee', contactEmail: 'sarah@microsoft.com' },
  { id: '3', name: 'Amazon', industry: 'E-Commerce', hiring: 15, responseRate: 85, satisfaction: 4.5, health: 'good', lastVisit: '2024-10', contactPerson: 'Mike Davis', contactEmail: 'mike@amazon.com' },
  { id: '4', name: 'TCS', industry: 'IT Services', hiring: 50, responseRate: 78, satisfaction: 4.2, health: 'good', lastVisit: '2025-01', contactPerson: 'Raj Kumar', contactEmail: 'raj@tcs.com' },
  { id: '5', name: 'Infosys', industry: 'IT Services', hiring: 40, responseRate: 72, satisfaction: 4.0, health: 'good', lastVisit: '2025-01', contactPerson: 'Priya Nair', contactEmail: 'priya@infosys.com' },
  { id: '6', name: 'Startup XYZ', industry: 'Startup', hiring: 3, responseRate: 45, satisfaction: 3.5, health: 'poor', lastVisit: '2024-08', contactPerson: 'Alex Chen', contactEmail: 'alex@startupxyz.com' },
];

const healthColor: Record<string, string> = {
  excellent: 'bg-green-500',
  good: 'bg-blue-500',
  poor: 'bg-red-500',
};

const healthBadge: Record<string, string> = {
  excellent: 'bg-green-500/20 text-green-400 border-green-500/30',
  good: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  poor: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export function CompanyManager() {
  const totalHiring = COMPANIES.reduce((s, c) => s + c.hiring, 0);
  const avgResponse = Math.round(COMPANIES.reduce((s, c) => s + c.responseRate, 0) / COMPANIES.length);
  const avgSatisfaction = (COMPANIES.reduce((s, c) => s + c.satisfaction, 0) / COMPANIES.length).toFixed(1);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Company Manager
        </h1>
        <p className="text-gray-400 mt-1 text-sm sm:text-base">Track company relationships, hiring quotas, and engagement health</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Partner Companies', value: COMPANIES.length, icon: Building, color: 'blue' },
          { label: 'Total Positions', value: totalHiring, icon: Users, color: 'purple' },
          { label: 'Avg Response Rate', value: `${avgResponse}%`, icon: TrendingUp, color: 'green' },
          { label: 'Avg Satisfaction', value: avgSatisfaction, icon: Star, color: 'yellow' },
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

      {/* Company List */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-white">Company Directory</h2>

        {COMPANIES.map((c, i) => (
          <motion.div key={c.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-base sm:text-lg font-bold text-white">{c.name[0]}</span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <h3 className="text-base sm:text-lg font-bold text-white">{c.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold border ${healthBadge[c.health]}`}>
                      {c.health.charAt(0).toUpperCase() + c.health.slice(1)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-400">{c.industry} · Contact: {c.contactPerson}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 mt-4">
              <div className="p-2 sm:p-2.5 rounded-lg bg-white/5">
                <p className="text-[10px] sm:text-xs text-gray-400">Positions</p>
                <p className="text-sm sm:text-lg font-bold text-white">{c.hiring}</p>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-white/5">
                <p className="text-[10px] sm:text-xs text-gray-400">Response Rate</p>
                <p className="text-sm sm:text-lg font-bold text-white">{c.responseRate}%</p>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-white/5">
                <p className="text-[10px] sm:text-xs text-gray-400">Satisfaction</p>
                <p className="text-sm sm:text-lg font-bold text-white flex items-center gap-1">
                  {c.satisfaction} <Star className="w-3 h-3 text-yellow-400" />
                </p>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-white/5">
                <p className="text-[10px] sm:text-xs text-gray-400">Last Visit</p>
                <p className="text-sm sm:text-lg font-bold text-white flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-gray-400" /> {c.lastVisit}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 p-2 sm:p-2.5 rounded-lg bg-white/5 flex items-center">
                <a href={`mailto:${c.contactEmail}`} className="text-blue-400 hover:text-blue-300 text-[10px] sm:text-xs flex items-center gap-1 transition-colors truncate">
                  <ExternalLink className="w-3 h-3 flex-shrink-0" /> <span className="truncate">{c.contactEmail}</span>
                </a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
