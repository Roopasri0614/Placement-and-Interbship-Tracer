import { useMemo, useReducer, useRef } from 'react';
import { useEffect, useState } from 'react';
import { getJobs } from '../lib/api';
import { motion } from 'framer-motion';
import {
  Search, Briefcase, Building2, CalendarDays, MapPin,
  Filter, Sparkles, CheckCircle2, Clock3, ChevronRight, SlidersHorizontal,
} from 'lucide-react';
import { useApplications } from '../context/ApplicationsContext';

type Job = {
  id: number;
  company: string;
  role: string;
  location: string;
  type: 'Internship' | 'Full Time';
  mode: 'Remote' | 'Hybrid' | 'Onsite';
  experience: string;
  posted: string;
  deadline: string;
  stipendOrSalary: string;
  skills: string[];
  description: string;
  eligibilityCgpa: number;
};

type JobsState = {
  selectedJob: Job;
  search: string;
  selectedType: 'All' | 'Internship' | 'Full Time';
  selectedMode: 'All' | 'Remote' | 'Hybrid' | 'Onsite';
};

type JobsAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_TYPE'; payload: 'All' | 'Internship' | 'Full Time' }
  | { type: 'SET_MODE'; payload: 'All' | 'Remote' | 'Hybrid' | 'Onsite' }
  | { type: 'SELECT_JOB'; payload: Job };

function jobsReducer(state: JobsState, action: JobsAction): JobsState {
  switch (action.type) {
    case 'SET_SEARCH': return { ...state, search: action.payload };
    case 'SET_TYPE': return { ...state, selectedType: action.payload };
    case 'SET_MODE': return { ...state, selectedMode: action.payload };
    case 'SELECT_JOB': return { ...state, selectedJob: action.payload };
    default: return state;
  }
}

export function JobsListing() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState('');
  const [applyingId, setApplyingId] = useState<string | number | null>(null);

useEffect(() => {
  setJobsLoading(true);
  getJobs().then((data) => {
    const formatted = data.map((job: any, index: number) => ({
      ...job,
      id: job._id || index,
    }));
    setJobs(formatted);
    setJobsError('');
  }).catch((err) => {
    setJobsError(err.message || 'Failed to load jobs');
  }).finally(() => setJobsLoading(false));
}, []);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const { applyToJob, hasApplied, applications, loading } = useApplications();

  const [state, dispatch] = useReducer(jobsReducer, {
  selectedJob: {} as Job,
  search: '',
  selectedType: 'All',
  selectedMode: 'All',
});

// ✅ CORRECT useEffect
useEffect(() => {
  if (jobs.length > 0 && !state.selectedJob.id) {
    dispatch({ type: 'SELECT_JOB', payload: jobs[0] });
  }
}, [jobs, state.selectedJob.id]);
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.company.toLowerCase().includes(state.search.toLowerCase()) ||
        job.role.toLowerCase().includes(state.search.toLowerCase()) ||
        job.skills.some((skill) => skill.toLowerCase().includes(state.search.toLowerCase()));
      const matchesType = state.selectedType === 'All' || job.type === state.selectedType;
      const matchesMode = state.selectedMode === 'All' || job.mode === state.selectedMode;
      return matchesSearch && matchesType && matchesMode;
    });
  }, [state.search, state.selectedType, state.selectedMode]);

  const internshipCount = jobs.filter((j) => j.type === 'Internship').length;
  const fullTimeCount = jobs.filter((j) => j.type === 'Full Time').length;

  const handleApply = async (job: Job) => {
    if (hasApplied(job.id) || applyingId) return;
    setApplyingId(job.id);
    try {
      await applyToJob({
        jobId: String(job.id || (job as any)._id),
        company: job.company || 'Unknown',
        role: job.role || 'Unknown',
        location: job.location || '',
        type: job.type || 'Full Time',
        mode: job.mode || 'Onsite',
        deadline: job.deadline || '',
        stipendOrSalary: job.stipendOrSalary || '',
        skills: job.skills || [],
      });
      alert('Successfully applied to ' + job.role + ' at ' + job.company);
    } catch (err: any) {
      alert('Failed to apply: ' + (err.message || 'Unknown error'));
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Latest Job Listings
          </h1>
          <p className="text-gray-400 mt-1">
            Browse internships and placements, filter by your preference, and apply.
          </p>
        </div>
        <button
          onClick={() => detailsRef.current?.scrollIntoView({ behavior: 'smooth' })}
          className="px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all bg-gradient-to-r from-blue-500 to-purple-600 hover:shadow-lg hover:shadow-purple-500/30 text-white"
        >
          <Sparkles className="w-5 h-5" />
          View Selected Job
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: Job List + Details */}
        <div className="col-span-8 space-y-6">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
            {/* Search & Filters */}
            <div className="p-6 border-b border-white/10">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="md:col-span-2 relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    value={state.search}
                    onChange={(e) => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
                    placeholder="Search by company, role, or skill"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white placeholder:text-gray-500 outline-none"
                  />
                </div>
                <div className="flex gap-3">
                  <select
                    value={state.selectedType}
                    onChange={(e) => dispatch({ type: 'SET_TYPE', payload: e.target.value as any })}
                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none"
                  >
                    <option value="All" className="bg-slate-900">All Types</option>
                    <option value="Internship" className="bg-slate-900">Internship</option>
                    <option value="Full Time" className="bg-slate-900">Full Time</option>
                  </select>
                  <select
                    value={state.selectedMode}
                    onChange={(e) => dispatch({ type: 'SET_MODE', payload: e.target.value as any })}
                    className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white outline-none"
                  >
                    <option value="All" className="bg-slate-900">All Modes</option>
                    <option value="Remote" className="bg-slate-900">Remote</option>
                    <option value="Hybrid" className="bg-slate-900">Hybrid</option>
                    <option value="Onsite" className="bg-slate-900">Onsite</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Job Cards */}
            <div className="p-6 space-y-4">
              {jobsLoading ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                  <p className="text-gray-400">Loading jobs…</p>
                </div>
              ) : jobsError ? (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center">
                  <p className="text-red-400 font-semibold">Could not load jobs</p>
                  <p className="text-gray-400 text-sm mt-1">{jobsError}</p>
                  <p className="text-gray-500 text-xs mt-2">Make sure the backend server is running on port 5001</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                  <Briefcase className="w-12 h-12 text-white/20 mx-auto mb-3" />
                  <p className="text-white font-semibold">No jobs found</p>
                  <p className="text-gray-400 text-sm mt-1">Try changing search or filters</p>
                </div>
              ) : (
                filteredJobs.map((job) => {
                  const isApplied = hasApplied(job.id);
                  const isSelected = state.selectedJob.id === job.id;
                  return (
                    <motion.div
                      key={job.id}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => dispatch({ type: 'SELECT_JOB', payload: job })}
                      className={`rounded-2xl p-5 cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-500/20 to-purple-600/20 border-blue-500/50'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-xl font-bold text-white">{job.role}</h3>
                            <div className="flex items-center gap-2 text-gray-400 text-sm mt-1">
                              <Building2 className="w-4 h-4" />
                              <span>{job.company}</span>
                              <span>•</span>
                              <MapPin className="w-4 h-4" />
                              <span>{job.location}</span>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300">{job.type}</span>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300">{job.mode}</span>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-300">{job.stipendOrSalary}</span>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {(job.skills || []).map((skill) => (
                              <span key={skill} className="px-3 py-1 rounded-lg text-xs bg-white/10 text-gray-200">{skill}</span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3 min-w-[180px]">
                          <div className="text-right">
                            <p className="text-sm text-gray-400">Deadline</p>
                            <p className="text-white font-semibold">{job.deadline}</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              dispatch({ type: 'SELECT_JOB', payload: job });
                              detailsRef.current?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm flex items-center gap-2"
                          >
                            View Details <ChevronRight className="w-4 h-4" />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApply(job);
                            }}
                            disabled={isApplied || applyingId === job.id}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                              isApplied
                                ? 'bg-green-500/20 text-green-300 cursor-not-allowed'
                                : applyingId === job.id
                                ? 'bg-blue-500/50 text-white cursor-wait'
                                : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/30'
                            }`}
                          >
                            {isApplied ? '✓ Applied' : applyingId === job.id ? 'Applying...' : 'Apply Now'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Job Details Panel */}
          <div ref={detailsRef} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
              <div>
                <h3 className="text-2xl font-bold text-white">{state.selectedJob.role}</h3>
                <p className="text-gray-400 mt-1">{state.selectedJob.company} • {state.selectedJob.location}</p>
              </div>
              <button
                onClick={() => handleApply(state.selectedJob)}
                disabled={hasApplied(state.selectedJob.id) || applyingId === state.selectedJob.id}
                className={`px-5 py-3 rounded-xl font-semibold transition-all ${
                  hasApplied(state.selectedJob.id)
                    ? 'bg-green-500/20 text-green-300 cursor-not-allowed'
                    : applyingId === state.selectedJob.id
                    ? 'bg-blue-500/50 text-white cursor-wait'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/30'
                }`}
              >
                {hasApplied(state.selectedJob.id) ? '✓ Already Applied' : applyingId === state.selectedJob.id ? 'Applying...' : 'Apply for this Job'}
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <h4 className="text-white font-bold mb-3">Job Description</h4>
                <p className="text-gray-300 leading-7">{state.selectedJob.description}</p>
                <div className="mt-5 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-300">
                    <CalendarDays className="w-4 h-4 text-blue-400" />
                    Posted: {state.selectedJob.posted}
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <Clock3 className="w-4 h-4 text-purple-400" />
                    Experience: {state.selectedJob.experience}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <h4 className="text-white font-bold mb-3">Eligibility & Skills</h4>
                <div className="mb-4">
                  <p className="text-sm text-gray-400 mb-2">Required Skills</p>
                  <div className="flex gap-2 flex-wrap">
                    {(state.selectedJob.skills|| []).map((skill) => (
                      <span key={skill} className="px-3 py-1 rounded-lg text-xs bg-white/10 text-gray-200">{skill}</span>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    Minimum CGPA: {state.selectedJob.eligibilityCgpa}
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    Mode: {state.selectedJob.mode}
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    Job Type: {state.selectedJob.type}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sidebar */}
        <div className="col-span-4 space-y-6">
          <div className="backdrop-blur-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <Filter className="w-6 h-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">Portal Overview</h3>
            </div>
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-300">Total Jobs</span>
                  <span className="text-2xl font-bold text-white">{jobs.length}</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-300">Internships</span>
                  <span className="text-2xl font-bold text-white">{internshipCount}</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(internshipCount / jobs.length) * 100}%` }} className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-300">Full Time</span>
                  <span className="text-2xl font-bold text-white">{fullTimeCount}</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(fullTimeCount / jobs.length) * 100}%` }} className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full" />
                </div>
              </div>
              <div className="pt-4 border-t border-white/10 text-center">
                <p className="text-sm text-gray-400 mb-2">Applied Jobs</p>
                {loading ? (
                  <p className="text-gray-400 text-sm">Loading...</p>
                ) : (
                  <motion.div
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-5xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent"
                  >
                    {applications.length}
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal className="w-5 h-5 text-blue-400" />
              <h3 className="text-xl font-bold text-white">Quick Status</h3>
            </div>
            <div className="space-y-3">
              {jobs.slice(0, 5).map((job) => {
                const applied = hasApplied(job.id);
                return (
                  <div key={job.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{job.company}</p>
                      <p className="text-xs text-gray-400">{job.role}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${applied ? 'bg-green-500/20 text-green-300' : 'bg-orange-500/20 text-orange-300'}`}>
                      {applied ? 'Applied' : 'Open'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="backdrop-blur-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 rounded-3xl p-6">
            <h3 className="text-lg font-bold text-white mb-3">💡 Job Portal Tips</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex gap-2"><span className="text-green-400">✓</span><span>Apply early before deadlines close.</span></li>
              <li className="flex gap-2"><span className="text-orange-400">→</span><span>Update your profile skills to improve matching.</span></li>
              <li className="flex gap-2"><span className="text-blue-400">💡</span><span>Use Skill Analyzer before applying to a role.</span></li>
              <li className="flex gap-2"><span className="text-red-400">!</span><span>Avoid duplicate applications for the same company-role.</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}