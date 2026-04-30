import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Trash2, MapPin, Clock, DollarSign, Users } from 'lucide-react';
import { getJobs, deleteJob } from '../../lib/api';

export function ManageJobs() {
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
    if (!confirm('Are you sure you want to delete this job?')) return;
    setDeleting(id);
    try {
      await deleteJob(id);
      setJobs(jobs.filter(j => (j._id || j.id) !== id));
    } catch {}
    setDeleting(null);
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Manage Jobs
        </h1>
        <p className="text-gray-400 mt-1">View, edit, and manage your posted job listings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Jobs', value: jobs.length, icon: Briefcase, color: 'blue' },
          { label: 'Internships', value: jobs.filter(j => j.type === 'Internship').length, icon: Clock, color: 'purple' },
          { label: 'Full Time', value: jobs.filter(j => j.type === 'Full Time').length, icon: Users, color: 'green' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <stat.icon className={`w-6 h-6 text-${stat.color}-400 mb-2`} />
            <p className="text-3xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Job List */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
        <h2 className="text-xl font-bold text-white mb-5">Your Job Listings</h2>

        {loading ? (
          <p className="text-gray-400 text-center py-8">Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No jobs posted yet. Create your first listing!</p>
        ) : (
          <div className="space-y-4">
            {jobs.map((job, index) => (
              <motion.div key={job._id || job.id}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-white">{job.company?.[0] || 'J'}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{job.role}</h3>
                      <p className="text-sm text-gray-400">{job.company}</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                        {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>}
                        {job.stipendOrSalary && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" /> {job.stipendOrSalary}</span>}
                        <span className={`px-2 py-0.5 rounded-full font-medium ${job.type === 'Internship' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                          {job.type}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(job._id || job.id)}
                    disabled={deleting === (job._id || job.id)}
                    className="p-2.5 rounded-xl hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all disabled:opacity-50">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                {job.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {job.skills.map((s: string) => (
                      <span key={s} className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-xs text-blue-300">{s}</span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
