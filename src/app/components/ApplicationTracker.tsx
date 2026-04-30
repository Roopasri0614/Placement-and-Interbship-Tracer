import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApplications } from '../context/ApplicationsContext';
import { AlertCircle, BookOpen, TrendingUp, Clock, X, MapPin, Briefcase, DollarSign, Calendar, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { ApplicationStatus, AppliedJob } from '../context/ApplicationsContext';

type TrackerCard = {
  _id: string;
  company: string;
  role: string;
  location: string;
  type: string;
  mode: string;
  deadline: string;
  stipendOrSalary: string;
  skills: string[];
  matchScore: number;
  status: ApplicationStatus;
  stage: number;
  daysWaiting: number;
  missingSkills: string[];
  peerSuccessRate: number;
  estimatedTimeline: string;
  logo: string;
  ghosting: boolean;
  appliedAt: string;
};

const stages = ['Applied', 'Screening', 'Interview', 'Offer/Reject'];

const companyLogos: Record<string, string> = {
  Google: '🔵', Amazon: '🟠', Microsoft: '🟦', Infosys: '💠',
  Zoho: '🟢', TCS: '🔷', Wipro: '🟣', Meta: '🔷', Apple: '🍎',
  Netflix: '🔴', Flipkart: '🟡', Swiggy: '🧡',
};

const statusToStage: Record<ApplicationStatus, number> = {
  Applied: 0, Pending: 1, Eligible: 1, Interview: 2, Selected: 3, Rejected: 3,
};

const statusColors: Record<ApplicationStatus, string> = {
  Applied:   'bg-blue-500/20 text-blue-300 border border-blue-500/30',
  Pending:   'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
  Eligible:  'bg-purple-500/20 text-purple-300 border border-purple-500/30',
  Interview: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  Selected:  'bg-green-500/20 text-green-300 border border-green-500/30',
  Rejected:  'bg-red-500/20 text-red-300 border border-red-500/30',
};

const statusIcons: Record<ApplicationStatus, React.ReactNode> = {
  Applied:   <Clock className="w-4 h-4" />,
  Pending:   <Loader2 className="w-4 h-4" />,
  Eligible:  <CheckCircle2 className="w-4 h-4" />,
  Interview: <Calendar className="w-4 h-4" />,
  Selected:  <CheckCircle2 className="w-4 h-4" />,
  Rejected:  <XCircle className="w-4 h-4" />,
};

function calculateMatchScore(skills: string[]) {
  if (!skills || skills.length === 0) return 70;
  return Math.min(98, 65 + skills.length * 6);
}

function calculateMissingSkills(skills: string[]) {
  const suggestions = ['DSA', 'System Design', 'Communication', 'Aptitude'];
  return suggestions.filter(s => !skills.map(x => x.toLowerCase()).includes(s.toLowerCase())).slice(0, 3);
}

function calculateTimeline(status: ApplicationStatus) {
  switch (status) {
    case 'Applied':   return '1-2 weeks';
    case 'Pending':   return '3-5 days';
    case 'Eligible':  return 'Profile shortlisted';
    case 'Interview': return 'Interview expected soon';
    case 'Selected':  return 'Offer received 🎉';
    case 'Rejected':  return 'Closed';
    default:          return 'TBD';
  }
}

function calculateDaysWaiting(dateStr?: string) {
  if (!dateStr) return 0;
  const diff = new Date().getTime() - new Date(dateStr).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ── Detail Modal ──────────────────────────────────────────────────────────────
function DetailModal({ app, onClose }: { app: TrackerCard; onClose: () => void }) {
  const stageLabels = ['Applied', 'Screening', 'Interview', 'Offer/Reject'];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg backdrop-blur-xl bg-slate-900/95 border border-white/20 rounded-3xl p-8 overflow-y-auto max-h-[90vh]">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-3xl">
              {app.logo}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{app.company}</h2>
              <p className="text-gray-400">{app.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status badge */}
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold mb-6 ${statusColors[app.status]}`}>
          {statusIcons[app.status]}
          {app.status}
        </div>

        {/* Progress timeline */}
        <div className="mb-6">
          <p className="text-xs text-gray-400 mb-3 uppercase tracking-wider">Application Stage</p>
          <div className="flex items-center gap-0">
            {stageLabels.map((s, i) => {
              const isActive = i <= app.stage;
              const isCurrent = i === app.stage;
              return (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                      isCurrent ? 'border-blue-400 bg-blue-500/30 text-blue-300' :
                      isActive  ? 'border-green-500 bg-green-500/20 text-green-400' :
                                  'border-white/20 bg-white/5 text-gray-600'
                    }`}>
                      {isActive && !isCurrent ? '✓' : i + 1}
                    </div>
                    <p className={`text-xs mt-1 whitespace-nowrap ${isCurrent ? 'text-blue-300 font-semibold' : isActive ? 'text-green-400' : 'text-gray-600'}`}>{s}</p>
                  </div>
                  {i < stageLabels.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 mb-5 ${i < app.stage ? 'bg-green-500/50' : 'bg-white/10'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[
            { icon: <MapPin className="w-4 h-4 text-blue-400" />,    label: 'Location',    value: app.location || '—' },
            { icon: <Briefcase className="w-4 h-4 text-purple-400" />, label: 'Job Type',  value: app.type || '—' },
            { icon: <Clock className="w-4 h-4 text-yellow-400" />,   label: 'Work Mode',   value: app.mode || '—' },
            { icon: <DollarSign className="w-4 h-4 text-green-400" />,label: 'Stipend/Salary', value: app.stipendOrSalary || '—' },
            { icon: <Calendar className="w-4 h-4 text-orange-400" />, label: 'Applied On',  value: formatDate(app.appliedAt) },
            { icon: <Calendar className="w-4 h-4 text-red-400" />,   label: 'Deadline',    value: formatDate(app.deadline) },
          ].map(({ icon, label, value }) => (
            <div key={label} className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                {icon}
                <span className="text-xs text-gray-400">{label}</span>
              </div>
              <p className="text-sm font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>

        {/* Skills */}
        {app.skills?.length > 0 && (
          <div className="mb-6">
            <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Required Skills</p>
            <div className="flex flex-wrap gap-2">
              {app.skills.map(skill => (
                <span key={skill} className="px-3 py-1 rounded-lg text-xs bg-blue-500/10 border border-blue-500/20 text-blue-300">{skill}</span>
              ))}
            </div>
          </div>
        )}

        {/* Match & peer */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-white/10 text-center">
            <div className="text-3xl font-bold text-white mb-1">{app.matchScore}%</div>
            <p className="text-xs text-gray-400">Profile Match</p>
          </div>
          <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-white/10 text-center">
            <div className="text-3xl font-bold text-white mb-1">{app.peerSuccessRate}%</div>
            <p className="text-xs text-gray-400">Peer Success Rate</p>
          </div>
        </div>

        {/* Missing skills */}
        {app.missingSkills.length > 0 && (
          <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-orange-400" />
              <p className="text-sm font-semibold text-orange-300">Skills to Strengthen</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {app.missingSkills.map(skill => (
                <span key={skill} className="px-3 py-1 rounded-lg text-xs bg-orange-500/20 text-orange-300 border border-orange-500/30">{skill}</span>
              ))}
            </div>
          </div>
        )}

        {/* Ghosting alert */}
        {app.ghosting && (
          <div className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-300">Possible Ghosting</p>
              <p className="text-xs text-red-400 mt-0.5">No response in {app.daysWaiting} days. Consider following up.</p>
            </div>
          </div>
        )}

        <p className="mt-6 text-xs text-center text-gray-500">Waiting {app.daysWaiting} day{app.daysWaiting !== 1 ? 's' : ''} · {app.estimatedTimeline}</p>
      </motion.div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export function ApplicationTracker() {
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const [detailApp,   setDetailApp]   = useState<TrackerCard | null>(null);
  const [sortBy, setSortBy]           = useState<'match' | 'deadline' | 'response'>('match');
  const { applications } = useApplications();

  const trackerApplications: TrackerCard[] = useMemo(() => {
    return applications.map(app => {
      const matchScore = calculateMatchScore(app.skills);
      const dateStr    = app.createdAt ?? app.appliedAt;
      return {
        _id:               app._id ?? String(app.jobId),
        company:           app.company,
        role:              app.role,
        location:          app.location || '',
        type:              app.type     || '',
        mode:              app.mode     || '',
        deadline:          app.deadline || '',
        stipendOrSalary:   app.stipendOrSalary || '',
        skills:            app.skills || [],
        matchScore,
        status:            app.status,
        stage:             statusToStage[app.status],
        daysWaiting:       calculateDaysWaiting(dateStr),
        missingSkills:     calculateMissingSkills(app.skills),
        peerSuccessRate:   Math.min(95, Math.max(55, matchScore - 8)),
        estimatedTimeline: calculateTimeline(app.status),
        logo:              companyLogos[app.company] ?? '🏢',
        ghosting:          app.status === 'Applied' && calculateDaysWaiting(dateStr) > 10,
        appliedAt:         dateStr || '',
      };
    });
  }, [applications]);

  const sorted = [...trackerApplications].sort((a, b) => {
    if (sortBy === 'match')    return b.matchScore - a.matchScore;
    if (sortBy === 'deadline') return a.daysWaiting - b.daysWaiting;
    return a.daysWaiting - b.daysWaiting;
  });

  return (
    <div className="p-8 space-y-6">
      <AnimatePresence>
        {detailApp && <DetailModal app={detailApp} onClose={() => setDetailApp(null)} />}
      </AnimatePresence>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Application Tracker
          </h1>
          <p className="text-gray-400 mt-1">
            Track your journey across {trackerApplications.length} application{trackerApplications.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-3">
          {(['match','deadline','response'] as const).map(s => (
            <button key={s} onClick={() => setSortBy(s)}
              className={`px-4 py-2 rounded-xl transition-all capitalize ${sortBy === s ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' : 'backdrop-blur-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white'}`}>
              {s === 'match' ? 'Match %' : s === 'deadline' ? 'Deadline' : 'Response Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Journey Overview */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Journey Overview</h2>
        <div className="relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-green-500/30" />
          <div className="relative flex justify-between items-center py-8">
            {stages.map((stage, idx) => {
              const count = trackerApplications.filter(a => a.stage === idx).length;
              return (
                <div key={stage} className="flex flex-col items-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: idx * 0.1 }} className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-4 border-slate-950">
                      <span className="text-2xl font-bold text-white">{count}</span>
                    </div>
                    {count > 0 && (
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-xs font-bold text-white">
                        {count}
                      </motion.div>
                    )}
                  </motion.div>
                  <p className="mt-3 text-sm font-semibold text-white">{stage}</p>
                  <p className="text-xs text-gray-400">{count} application{count !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Application Cards */}
      {sorted.length === 0 ? (
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-10 text-center">
          <h3 className="text-xl font-bold text-white">No applications yet</h3>
          <p className="text-gray-400 mt-2">Apply from the Jobs Listing page and your applications will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sorted.map((app, idx) => (
            <motion.div key={app._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onMouseEnter={() => setSelectedApp(app._id)}
              onMouseLeave={() => setSelectedApp(null)}
              className="relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 cursor-pointer overflow-hidden group"
              onClick={() => setDetailApp(app)}>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: selectedApp === app._id ? 0.1 : 0 }}
                className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600" />

              <div className="relative">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-3xl">
                      {app.logo}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{app.company}</h3>
                      <p className="text-sm text-gray-400">{app.role}</p>
                      {app.location && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{app.location}</p>}
                    </div>
                  </div>

                  {/* Match Score Dial */}
                  <div className="relative">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle cx="40" cy="40" r="32" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="none" />
                      <circle cx="40" cy="40" r="32"
                        stroke={app.matchScore >= 90 ? '#10b981' : app.matchScore >= 80 ? '#3b82f6' : '#f59e0b'}
                        strokeWidth="6" fill="none"
                        strokeDasharray={`${(app.matchScore / 100) * 200} 200`} strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-white">{app.matchScore}%</span>
                    </div>
                  </div>
                </div>

                {/* Status + progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-2">
                    <span>Progress</span>
                    <span className={`font-semibold flex items-center gap-1 ${
                      app.status === 'Selected' ? 'text-green-400' :
                      app.status === 'Rejected' ? 'text-red-400' : 'text-white'}`}>
                      {app.status}
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(app.stage / (stages.length - 1)) * 100}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className={`h-full rounded-full ${
                        app.status === 'Selected' ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
                        app.status === 'Rejected' ? 'bg-gradient-to-r from-red-500 to-rose-400' :
                        'bg-gradient-to-r from-blue-500 to-purple-600'}`} />
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-300">{app.estimatedTimeline}</span>
                  {app.ghosting && (
                    <div className="ml-auto flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30">
                      <AlertCircle className="w-4 h-4 text-red-400" />
                      <span className="text-xs text-red-400 font-semibold">Ghosting Detected</span>
                    </div>
                  )}
                </div>

                {/* Expanded Details on Hover */}
                <motion.div initial={{ height: 0, opacity: 0 }}
                  animate={{ height: selectedApp === app._id ? 'auto' : 0, opacity: selectedApp === app._id ? 1 : 0 }}
                  className="overflow-hidden">
                  <div className="space-y-3 pt-4 border-t border-white/10">
                    {app.missingSkills.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-gray-300 mb-2">Skills to Improve:</p>
                        <div className="flex flex-wrap gap-2">
                          {app.missingSkills.map(skill => (
                            <div key={skill} className="px-3 py-1 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center gap-2">
                              <span className="text-xs text-orange-300">{skill}</span>
                              <BookOpen className="w-3 h-3 text-orange-400" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-gray-300">Peer Success Rate</span>
                      </div>
                      <span className="text-sm font-bold text-white">{app.peerSuccessRate}%</span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      {/* FIX: Both buttons now open the detail modal */}
                      <button
                        onClick={e => { e.stopPropagation(); setDetailApp(app); }}
                        className="flex-1 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-shadow">
                        View Status
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); setDetailApp(app); }}
                        className="px-4 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors">
                        Details
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Days waiting badge */}
                <div className="absolute top-6 right-6">
                  <div className="backdrop-blur-xl bg-slate-900/80 px-3 py-1 rounded-full">
                    <span className="text-xs text-gray-400">{app.daysWaiting}d waiting</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}