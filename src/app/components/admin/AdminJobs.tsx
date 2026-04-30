import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Trash2, MapPin, Clock, Users, PlusCircle } from 'lucide-react';
import { getJobs, deleteJob } from '../../lib/api';
import { useNavigate } from 'react-router';

export function AdminJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    getJobs()
      .then(setJobs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this job listing?')) return;
    setDeleting(id);
    try {
      await deleteJob(id);
      setJobs(jobs.filter(j => (j._id || j.id) !== id));
    } catch {}
    setDeleting(null);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Job Oversight
          </h1>
          <p className="text-gray-400 mt-1">Manage all job listings across the platform</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Jobs', value: jobs.length, icon: Briefcase, color: 'blue' },
          { label: 'Internships', value: jobs.filter(j => j.type === 'Internship').length, icon: Clock, color: 'purple' },
          { label: 'Full Time', value: jobs.filter(j => j.type === 'Full Time').length, icon: Users, color: 'green' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6">
            <stat.icon className={`w-5 h-5 sm:w-6 sm:h-6 text-${stat.color}-400 mb-2`} />
            <p className="text-2xl sm:text-3xl font-bold text-white">{loading ? '…' : stat.value}</p>
            <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Job List */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-white mb-5">All Job Listings</h2>

        {loading ? (
          <p className="text-gray-400 text-center py-8">Loading...</p>
        ) : jobs.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No jobs listed.</p>
        ) : (
          <div className="space-y-4">
            {jobs.map((job, index) => (
              <motion.div key={job._id || job.id}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 sm:gap-4 flex-1">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-base sm:text-lg font-bold text-white">{job.company?.[0] || 'J'}</span>
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-white leading-tight">{job.role}</h3>
                      <p className="text-xs sm:text-sm text-gray-400 mt-0.5">{job.company} · {job.location}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium ${
                          job.type === 'Internship' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                        }`}>{job.type}</span>
                        {job.mode && <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs bg-purple-500/20 text-purple-400">{job.mode}</span>}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(job._id || job.id)}
                    disabled={deleting === (job._id || job.id)}
                    className="p-2 sm:p-2.5 rounded-xl hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all disabled:opacity-50">
                    <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
