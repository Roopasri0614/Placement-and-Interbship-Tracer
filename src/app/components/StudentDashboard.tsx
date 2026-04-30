import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApplications } from '../context/ApplicationsContext';
import { getProfile, getJobs, uploadResume } from '../lib/api';
import { motion } from 'framer-motion';
import {
  Upload, Briefcase, LayoutDashboard, UserCircle,
  Bell, ChevronRight, CheckCircle, XCircle, AlertCircle,
  FileText, Target, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router';

type StatusColor = 'green' | 'blue' | 'red' | 'orange' | 'gray' | 'purple';

const statusConfig: Record<string, { color: StatusColor; label: string }> = {
  Applied:   { color: 'blue',   label: 'Applied' },
  Pending:   { color: 'orange', label: 'Pending' },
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

export function StudentDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const { user, updateUser } = useAuth();
  const { applications, loading: appsLoading, applyToJob, hasApplied } = useApplications();
  const navigate = useNavigate();

  useEffect(() => {
    getProfile().then(setProfile).catch(() => {});
    getJobs().then(setJobs).catch(() => {});
  }, []);

  const displayName = profile?.name || user?.name?.trim() || user?.email?.split('@')[0] || 'Student';
  const skillList = (profile?.skills ?? user?.skills ?? []) as string[];
  const projectCount = profile?.projects?.length ?? 0;
  const hasResume = !!(profile?.resumeUrl || user?.resumeUrl);
  const hasExperience = (profile?.workExperience?.length ?? 0) > 0;

  const totalApps     = applications.length;
  const interviewApps = applications.filter((a: any) => a.status === 'Interview').length;
  const selectedApps  = applications.filter((a: any) => a.status === 'Selected').length;
  const rejectedApps  = applications.filter((a: any) => a.status === 'Rejected').length;

  const completionItems = [
    { done: hasResume,             label: 'Resume Uploaded' },
    { done: skillList.length >= 3, label: `Skills Added: ${skillList.length}` },
    { done: projectCount > 0,      label: `Projects Added: ${projectCount}` },
    { done: hasExperience,         label: 'Experience Added' },
  ];
  const completionPct = Math.round((completionItems.filter(i => i.done).length / completionItems.length) * 100);

  const recentApps = [...applications]
    .sort((a: any, b: any) => new Date(b.appliedAt || 0).getTime() - new Date(a.appliedAt || 0).getTime())
    .slice(0, 3);

  const recommendedJobs = jobs
    .filter((j: any) => !hasApplied(j._id || j.id))
    .slice(0, 4);

  const nextSteps = [
    !hasResume            && 'Upload your resume',
    skillList.length < 5  && 'Add 2 more technical skills',
    totalApps < 3         && 'Apply to at least 3 jobs',
    projectCount === 0    && 'Complete your projects section',
  ].filter(Boolean) as string[];

  const notifications: string[] = [];
  if (jobs.length > 0) notifications.push(`New job posted: ${jobs[0].role} at ${jobs[0].company}`);
  const interviewApp = applications.find((a: any) => a.status === 'Interview');
  if (interviewApp) notifications.push(`Your application at ${(interviewApp as any).company} moved to Interview stage`);
  if (!hasResume) notifications.push('Profile incomplete: Add experience section');
  if (skillList.length < 5) notifications.push('Profile incomplete: Add more skills');

  async function handleResumeUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadMsg('');
    try {
      const result = await uploadResume(file);
      // Re-fetch full profile so skills appear everywhere immediately
      const freshProfile = await getProfile();
      setProfile(freshProfile);
      updateUser({
        resumeUrl:      result.fileUrl,
        name:           freshProfile.name           || user?.name,
        skills:         freshProfile.skills         ?? [],
        department:     freshProfile.department     || user?.department,
        cgpa:           freshProfile.cgpa           ?? user?.cgpa,
        phone:          freshProfile.phone          || (user as any)?.phone,
        linkedin:       freshProfile.linkedin       || (user as any)?.linkedin,
        github:         freshProfile.github         || (user as any)?.github,
      });
      const count = result.extractedSkills?.length ?? 0;
      setUploadMsg(count > 0
        ? `✅ Resume uploaded! ${count} skills extracted.`
        : '✅ Resume uploaded! Add skills manually in Profile if none were detected.');
    } catch (err: any) {
      setUploadMsg('❌ ' + (err.message || 'Upload failed'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleApply(job: any) {
    try {
      await applyToJob({
        jobId: job._id || job.id,
        company: job.company,
        role: job.role,
        location: job.location,
        type: job.type,
      });
    } catch {}
  }

  const formatDate = (d: string) => {
    if (!d) return '—';
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/10 to-purple-600/10 border border-white/10 rounded-3xl p-6">
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {displayName} 👋
        </h1>
        <p className="text-gray-400 mt-1 mb-5">
          Track your applications, improve your profile, and discover new opportunities
        </p>
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold cursor-pointer hover:shadow-lg hover:shadow-blue-500/30 transition-all text-sm">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading…' : 'Upload Resume'}
            <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} disabled={uploading} />
          </label>
          <button onClick={() => navigate('/jobs')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-all text-sm">
            <Briefcase className="w-4 h-4" />View Jobs
          </button>
          <button onClick={() => navigate('/applications')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-all text-sm">
            <LayoutDashboard className="w-4 h-4" />Track Applications
          </button>
          <button onClick={() => navigate('/profile')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-all text-sm">
            <UserCircle className="w-4 h-4" />Update Profile
          </button>
        </div>
        {uploadMsg && (
          <p className={`mt-3 text-sm font-medium ${uploadMsg.includes('fail') ? 'text-red-400' : 'text-green-400'}`}>
            {uploadMsg}
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Applications', value: appsLoading ? '…' : totalApps,     icon: FileText,    color: 'text-blue-400',   bg: 'from-blue-500/20 to-blue-600/5' },
          { label: 'Interviews',   value: appsLoading ? '…' : interviewApps, icon: Target,      color: 'text-purple-400', bg: 'from-purple-500/20 to-purple-600/5' },
          { label: 'Selected',     value: appsLoading ? '…' : selectedApps,  icon: CheckCircle, color: 'text-green-400',  bg: 'from-green-500/20 to-green-600/5' },
          { label: 'Rejected',     value: appsLoading ? '…' : rejectedApps,  icon: XCircle,     color: 'text-red-400',    bg: 'from-red-500/20 to-red-600/5' },
        ].map(stat => (
          <motion.div key={stat.label} whileHover={{ scale: 1.02 }}
            className={`backdrop-blur-xl bg-gradient-to-br ${stat.bg} border border-white/10 rounded-2xl p-5`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className={`text-4xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color} opacity-40`} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Applications + Profile Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-xl font-bold text-white mb-5">Recent Applications</h2>
          {recentApps.length === 0 ? (
            <p className="text-gray-400 text-sm py-8 text-center">No applications yet. Browse jobs and apply!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-500 border-b border-white/10">
                    <th className="text-left pb-3 font-medium">Company</th>
                    <th className="text-left pb-3 font-medium">Role</th>
                    <th className="text-left pb-3 font-medium hidden sm:table-cell">Date</th>
                    <th className="text-left pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentApps.map((app: any) => {
                    const sc = statusConfig[app.status] || { color: 'gray' as StatusColor, label: app.status };
                    return (
                      <tr key={app._id || app.id} className="hover:bg-white/3 transition-colors">
                        <td className="py-3 text-white font-medium">{app.company}</td>
                        <td className="py-3 text-gray-300 truncate max-w-[120px]">{app.role}</td>
                        <td className="py-3 text-gray-500 hidden sm:table-cell">{formatDate(app.appliedAt)}</td>
                        <td className="py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${colorClasses[sc.color]}`}>
                            {sc.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <button onClick={() => navigate('/applications')}
            className="mt-5 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
            View All Applications <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-xl font-bold text-white mb-5">Profile Status</h2>
          <div className="space-y-3 mb-5">
            {completionItems.map(item => (
              <div key={item.label} className="flex items-center gap-3">
                {item.done
                  ? <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  : <XCircle className="w-5 h-5 text-gray-600 flex-shrink-0" />}
                <span className={`text-sm ${item.done ? 'text-gray-200' : 'text-gray-500'}`}>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="mb-5">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-400">Profile Completion</span>
              <span className="text-white font-semibold">{completionPct}%</span>
            </div>
            <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${completionPct}%` }}
                transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
            </div>
          </div>
          <button onClick={() => navigate('/profile')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all">
            Complete Profile <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Recommended Jobs */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
        <h2 className="text-xl font-bold text-white mb-5">Recommended Jobs</h2>
        {recommendedJobs.length === 0 ? (
          <p className="text-gray-400 text-sm py-4 text-center">
            {jobs.length === 0 ? 'Loading jobs…' : "You've applied to all available jobs! Check back later."}
          </p>
        ) : (
          <div className="space-y-3">
            {recommendedJobs.map((job: any) => (
              <motion.div key={job._id || job.id} whileHover={{ x: 4 }}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-base font-bold text-white">{job.company[0]}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-semibold text-sm truncate">{job.role}</p>
                    <p className="text-gray-400 text-xs">{job.company} · {job.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${job.type === 'Internship' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                    {job.type}
                  </span>
                  <button
                    onClick={() => handleApply(job)}
                    disabled={hasApplied(job._id || job.id)}
                    className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/30">
                    {hasApplied(job._id || job.id) ? 'Applied' : 'Apply'}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        <button onClick={() => navigate('/jobs')}
          className="mt-5 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
          View More Jobs <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Next Steps + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="backdrop-blur-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h2 className="text-xl font-bold text-white">Next Best Actions</h2>
          </div>
          {nextSteps.length === 0 ? (
            <p className="text-green-400 text-sm mb-5">🎉 Great job! Your profile looks complete.</p>
          ) : (
            <ul className="space-y-2.5 mb-5">
              {nextSteps.map((step, i) => (
                <li key={i} className="flex items-center gap-2.5 text-sm text-gray-300">
                  <AlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  {step}
                </li>
              ))}
            </ul>
          )}
          <button onClick={() => navigate('/analytics')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-blue-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
            Run Skill Gap Analyzer <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Bell className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Notifications</h2>
          </div>
          {notifications.length === 0 ? (
            <p className="text-gray-400 text-sm py-2">No new notifications.</p>
          ) : (
            <ul className="space-y-3">
              {notifications.slice(0, 4).map((n, i) => (
                <motion.li key={i} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-start gap-2.5 text-sm text-gray-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0 animate-pulse" />
                  {n}
                </motion.li>
              ))}
            </ul>
          )}
          <button onClick={() => navigate('/applications')}
            className="mt-5 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
            View All Notifications <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}