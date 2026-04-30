import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Briefcase, Code, GraduationCap, Upload, Trash2, Download,
  X, Plus, Loader2, ChevronDown, ChevronRight, Edit3, Check,
  Globe, Github, Linkedin, Twitter, Phone, Mail, MapPin,
  FileText, BookOpen, Mic, Trophy, FlaskConical,
  Zap, Coffee, BarChart3, Star, Tag,
  Settings,
} from 'lucide-react';
import { getProfile, updateProfile, getResume, uploadResume, deleteResume } from '../lib/api';
import { useAuth } from '../context/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LangEntry { name: string; proficiency: string; }
interface WorkExp { company: string; role: string; type: string; startDate: string; endDate: string; current: boolean; description: string; location: string; }
interface Project { title: string; description: string; techStack: string[]; link: string; startDate: string; endDate: string; impact: string; }
interface Certification { name: string; issuer: string; issueDate: string; expiryDate: string; credentialId: string; url: string; }
interface Competition { name: string; organizer: string; position: string; date: string; description: string; }
interface Publication { title: string; journal: string; date: string; doi: string; url: string; description: string; }
interface Patent { title: string; patentNumber: string; date: string; description: string; status: string; }
interface Conference { name: string; role: string; date: string; description: string; location: string; }
interface Scholarship { name: string; issuer: string; amount: string; date: string; description: string; }
interface ExtraCurricular { activity: string; role: string; duration: string; description: string; }
interface Preferences { preferredRoles: string[]; preferredLocations: string[]; jobType: string[]; workMode: string[]; expectedSalary: string; noticePeriod: string; willingToRelocate: boolean; }

// ✅ REMOVED from interface: Award, TestScore, Volunteering, WriteUp, CareerBreak
interface FullProfile {
  _id?: string;
  name: string; email: string; avatar: string; registrationNumber: string;
  phone: string; alternateEmail: string; dateOfBirth: string; gender: string;
  address: string; linkedin: string; github: string; portfolio: string; twitter: string; about: string;
  cgpa: number; department: string; batch: string; section: string; semester: string;
  tenthPercent: number; twelfthPercent: number; backlogs: number; activeBacklogs: number;
  resumeUrl: string; skills: string[]; languages: LangEntry[];
  workExperience: WorkExp[]; projects: Project[]; certifications: Certification[];
  competitions: Competition[];
  publications: Publication[]; patents: Patent[]; conferencesWorkshops: Conference[];
  scholarships: Scholarship[]; extraCurricular: ExtraCurricular[];
  preferences: Preferences; tags: string[]; points: number;
  pointOfContact: { name: string; email: string; phone: string; };
}

// ✅ REMOVED from EMPTY_PROFILE: awards, testScores, volunteering, writeUps, careerBreaks
const EMPTY_PROFILE: FullProfile = {
  name:'', email:'', avatar:'👤', registrationNumber:'',
  phone:'', alternateEmail:'', dateOfBirth:'', gender:'',
  address:'', linkedin:'', github:'', portfolio:'', twitter:'', about:'',
  cgpa:0, department:'', batch:'', section:'', semester:'',
  tenthPercent:0, twelfthPercent:0, backlogs:0, activeBacklogs:0,
  resumeUrl:'', skills:[], languages:[],
  workExperience:[], projects:[], certifications:[],
  competitions:[],
  publications:[], patents:[], conferencesWorkshops:[],
  scholarships:[], extraCurricular:[],
  preferences:{ preferredRoles:[], preferredLocations:[], jobType:[], workMode:[], expectedSalary:'', noticePeriod:'', willingToRelocate:true },
  tags:[], points:0,
  pointOfContact:{ name:'', email:'', phone:'' },
};

// ─── Helper UI Components ─────────────────────────────────────────────────────

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-5 ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ icon: Icon, title, color, count }: { icon: any; title: string; color: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon className={`w-5 h-5 ${color}`} />
      <h3 className="text-base font-bold text-white">{title}</h3>
      {count !== undefined && (
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-white/10 text-gray-400">{count}</span>
      )}
    </div>
  );
}

function StatBadge({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className={`p-3 rounded-xl border ${color} text-center`}>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5 leading-tight">{label}</p>
    </div>
  );
}

function EditInput({ label, value, onChange, type = 'text', placeholder = '' }: any) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none border border-white/10 focus:border-blue-400 placeholder-gray-600"
      />
    </div>
  );
}

function EditTextarea({ label, value, onChange, rows = 3 }: any) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1 block">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        className="w-full bg-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none border border-white/10 focus:border-blue-400 resize-none placeholder-gray-600"
      />
    </div>
  );
}

function TagList({ items, onRemove }: { items: string[]; onRemove: (i: number) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-500/30 text-xs text-blue-300">
          {item}
          <button onClick={() => onRemove(i)} className="hover:text-red-400"><X className="w-3 h-3" /></button>
        </span>
      ))}
    </div>
  );
}

function AddTagInput({ onAdd, placeholder }: { onAdd: (val: string) => void; placeholder: string }) {
  const [val, setVal] = useState('');
  return (
    <div className="flex gap-2 mt-2">
      <input
        type="text" value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && val.trim()) { onAdd(val.trim()); setVal(''); } }}
        placeholder={placeholder}
        className="flex-1 bg-white/10 text-white text-xs rounded-lg px-3 py-1.5 outline-none border border-white/10 focus:border-blue-400 placeholder-gray-600"
      />
      <button
        onClick={() => { if (val.trim()) { onAdd(val.trim()); setVal(''); } }}
        className="px-3 py-1.5 rounded-lg bg-blue-500/30 text-blue-400 text-xs hover:bg-blue-500/50"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function Collapsible({ title, icon: Icon, color, defaultOpen = false, children, badge }: any) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card>
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center gap-2 group">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-sm font-semibold text-white flex-1 text-left">{title}</span>
        {badge !== undefined && <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-gray-400">{badge}</span>}
        {open ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-white/10">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

const AVATARS = ['👤','👨‍💻','👩‍💻','🧑‍💻','👨‍🎓','👩‍🎓','🧑‍🎓','😎','🚀','🦄','🐱','🐸'];
const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Fluent', 'Native'];
const JOB_TYPES = ['Internship', 'Full Time', 'Part Time', 'Contract'];
const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

// ─── Main Component ───────────────────────────────────────────────────────────

export function ProfileDNA() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState<FullProfile>(EMPTY_PROFILE);
  const [form, setForm] = useState<FullProfile>(EMPTY_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [resume, setResume] = useState<{ fileName: string; fileUrl: string; extractedSkills: string[] } | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeMsg, setResumeMsg] = useState('');
  const [showExtracted, setShowExtracted] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [stats] = useState({ eligible: 47, applied: 24, eligibleNotApplied: 23, offers: 0 });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Load ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const [p, r] = await Promise.allSettled([getProfile(), getResume()]);
        if (p.status === 'fulfilled') {
          const merged = { ...EMPTY_PROFILE, ...p.value };
          setProfile(merged);
          setForm(merged);
        } else {
          const msg = (p.reason as Error)?.message || 'Failed to fetch profile';
          setLoadError(msg);
          // If unauthorized, the token is likely expired — clear it so user re-logs in
          if (msg.includes('fetch profile') || msg.includes('401')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
        if (r.status === 'fulfilled' && r.value) setResume(r.value);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const set = useCallback(<K extends keyof FullProfile>(key: K, val: FullProfile[K]) => {
    setForm(p => ({ ...p, [key]: val }));
  }, []);

  // ── Save ──────────────────────────────────────────────────────────────────
  // ✅ FIXED: now passes the full `form` object so ALL fields are saved
  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateProfile(form as any);
      const merged = { ...EMPTY_PROFILE, ...updated };
      setProfile(merged);
      setForm(merged);
      updateUser({
        name: merged.name,
        avatar: merged.avatar,
        cgpa: merged.cgpa,
        department: merged.department,
        skills: merged.skills,
        resumeUrl: merged.resumeUrl,
      });
      setIsEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  // ── Resume Upload ─────────────────────────────────────────────────────────
 const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;
 
  setUploadingResume(true);
  setResumeMsg('');
 
  try {
    const result = await uploadResume(file);
    setResume(result);
 
    // Refresh profile from backend — backend has already written all fields
    const refreshed = await getProfile();
    const merged = { ...EMPTY_PROFILE, ...refreshed };
 
    setProfile(merged);
    setForm(merged);
 
    // FIX: The backend already writes all extracted fields to the DB.
    // We still do a safety patch for any fields the backend wrote but
    // that the refreshed profile somehow missed — but now we always
    // prefer the extracted value regardless of what was already in DB.
    const ep = result?.extractedProfile || {};
    const skillsFromResume = result?.extractedSkills || [];
    const patchData: Record<string, unknown> = {};

    // Always overwrite with extracted values (no !refreshed.X guard)
    if (ep.name)                          patchData.name            = ep.name;
    if (ep.phone)                         patchData.phone           = ep.phone;
    if (ep.linkedin)                      patchData.linkedin        = ep.linkedin;
    if (ep.github)                        patchData.github          = ep.github;
    if (ep.department)                    patchData.department      = ep.department;
    if (ep.cgpa)                          patchData.cgpa            = ep.cgpa;
    if (ep.batch)                         patchData.batch           = ep.batch;
    if (ep.about)                         patchData.about           = ep.about;
    if (ep.tenthPercent)                  patchData.tenthPercent    = ep.tenthPercent;
    if (ep.twelfthPercent)                patchData.twelfthPercent  = ep.twelfthPercent;
    if (ep.projects?.length)              patchData.projects        = ep.projects;
    if (ep.certifications?.length)        patchData.certifications  = ep.certifications;
    if (ep.workExperience?.length)        patchData.workExperience  = ep.workExperience;
    if (skillsFromResume.length)          patchData.skills          = skillsFromResume;

    if (Object.keys(patchData).length > 0) {
      const patched = await updateProfile(patchData);
      const patchMerged = { ...EMPTY_PROFILE, ...patched };
      setProfile(patchMerged);
      setForm(patchMerged);
    }

    // Update auth context so dashboard name/skills update immediately
    updateUser({
      name:       ep.name       || refreshed.name       || '',
      avatar:     refreshed.avatar,
      department: ep.department || refreshed.department || '',
      cgpa:       ep.cgpa       || refreshed.cgpa       || 0,
      skills:     skillsFromResume.length ? skillsFromResume : (refreshed.skills || []),
      resumeUrl:  refreshed.resumeUrl,
    });
 
    // Show extracted skills popup
    if (result?.extractedSkills?.length) {
      setShowExtracted(true);
    }
 
    // Build success message
    const parts: string[] = [];
    if (result?.extractedSkills?.length) parts.push(`${result.extractedSkills.length} skills`);
    if (ep.projects?.length)             parts.push(`${ep.projects.length} projects`);
    if (ep.certifications?.length)       parts.push(`${ep.certifications.length} certs`);
    if (ep.workExperience?.length)       parts.push(`${ep.workExperience.length} jobs`);
    if (ep.name)                         parts.push(`name: ${ep.name}`);
    if (ep.department)                   parts.push(`dept: ${ep.department}`);
    if (ep.cgpa)                         parts.push(`cgpa: ${ep.cgpa}`);
    if (ep.batch)                        parts.push(`batch: ${ep.batch}`);
 
    setResumeMsg(parts.length > 0
      ? `✓ Uploaded — extracted: ${parts.join(', ')}`
      : '✓ Uploaded successfully'
    );
 
  } catch (err: any) {
    setResumeMsg(err.message || 'Upload failed');
  } finally {
    setUploadingResume(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }
};
 

  const handleDeleteResume = async () => {
  if (!confirm('Delete resume? This will clear all profile data extracted from the resume.')) return;
  try {
    await deleteResume();
 
    // Reset resume widget
    setResume(null);
    setResumeMsg('');
    setShowExtracted(false);
 
    // ✅ Reset ALL resume-extracted fields in local state (matches what backend clears)
    const cleared = {
      ...EMPTY_PROFILE,
      // Keep things the admin/system set that aren't from the resume
      email:              profile.email,              // keep login email
      avatar:             profile.avatar,             // keep chosen avatar
      registrationNumber: profile.registrationNumber, // keep reg number
      section:            profile.section,             // keep section (set by admin)
      semester:           profile.semester,            // keep semester
      backlogs:           profile.backlogs,            // keep backlogs
      activeBacklogs:     profile.activeBacklogs,      // keep active backlogs
      tags:               profile.tags,                // keep admin-assigned tags
      points:             profile.points,              // keep points
      pointOfContact:     profile.pointOfContact,      // keep point of contact
      preferences:        profile.preferences,         // keep job preferences
    };
 
    setProfile(cleared);
    setForm(cleared);
 
    // Also reset auth context so dashboard name/skills update immediately
    updateUser({
      name:       '',
      resumeUrl:  '',
      skills:     [],
      department: '',
      cgpa:       0,
    });
 
  } catch (err: any) {
    alert(err.message);
  }
};
 

  // ── Completeness ──────────────────────────────────────────────────────────
  const completeness = Math.min(100,
    (profile.name ? 10 : 0) + (profile.about ? 10 : 0) +
    (profile.phone ? 5 : 0) + (profile.department ? 5 : 0) +
    (profile.cgpa > 0 ? 5 : 0) + (profile.skills.length >= 5 ? 15 : profile.skills.length * 3) +
    (profile.resumeUrl ? 20 : 0) + (profile.workExperience.length ? 10 : 0) +
    (profile.projects.length ? 10 : 0) + (profile.certifications.length ? 5 : 0) +
    (profile.linkedin ? 5 : 0)
  );

  // ── Array helpers ─────────────────────────────────────────────────────────
  function addItem<T>(key: keyof FullProfile, item: T) {
    setForm(p => ({ ...p, [key]: [...(p[key] as T[]), item] }));
  }
  function removeItem(key: keyof FullProfile, i: number) {
    setForm(p => ({ ...p, [key]: (p[key] as any[]).filter((_: any, idx: number) => idx !== i) }));
  }
  function updateItem<T>(key: keyof FullProfile, i: number, val: T) {
    setForm(p => {
      const arr = [...(p[key] as T[])];
      arr[i] = val;
      return { ...p, [key]: arr };
    });
  }

  const src = isEditing ? form : profile;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen">
      {/* ── Error Banner ─────────────────────────────────────────────────── */}
      {loadError && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          <span className="text-base">⚠️</span>
          <span>{loadError} — please refresh or <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/'; }} className="underline hover:text-red-300">log in again</button>.</span>
        </div>
      )}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs text-gray-500 font-mono">{profile.registrationNumber || 'Registration Number'}</p>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {profile.name || 'Your Profile'}
          </h1>
          <p className="text-gray-400 text-sm">{profile.department} {profile.batch && `• Batch ${profile.batch}`} {profile.section && `• Sec ${profile.section}`}</p>
        </div>

        <div className="flex items-center gap-3">
          {saved && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-green-400 text-sm flex items-center gap-1 font-medium">
              <Check className="w-4 h-4" /> Saved!
            </motion.span>
          )}
          {isEditing && (
            <button onClick={() => { setIsEditing(false); setForm(profile); }}
              className="px-4 py-2 text-sm rounded-xl bg-white/10 text-gray-300 hover:bg-white/20 transition-colors">
              Cancel
            </button>
          )}
          <button
            onClick={isEditing ? handleSave : () => setIsEditing(true)}
            disabled={saving}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all ${
              isEditing ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/25'
            } disabled:opacity-50`}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : isEditing ? <><Check className="w-4 h-4" /> Save All</> : <><Edit3 className="w-4 h-4" /> Edit Profile</>}
          </button>
        </div>
      </div>

      {/* ── Layout: Sidebar + Main ───────────────────────────────────────── */}
      <div className="flex gap-5">

        {/* ════ LEFT SIDEBAR ══════════════════════════════════════════════ */}
        <div className="w-72 shrink-0 space-y-4">

          {/* Avatar Card */}
          <Card className="text-center">
            <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl">
              {src.avatar}
            </div>
            {isEditing && (
              <div className="flex flex-wrap justify-center gap-1 mb-3">
                {AVATARS.map(av => (
                  <button key={av} onClick={() => set('avatar', av)}
                    className={`text-xl p-1 rounded-lg transition-all ${form.avatar === av ? 'bg-blue-500/40 scale-110' : 'hover:bg-white/10'}`}>
                    {av}
                  </button>
                ))}
              </div>
            )}
            {isEditing ? (
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full Name"
                className="w-full text-center text-base font-bold bg-white/10 text-white rounded-xl px-3 py-2 outline-none border border-white/10 focus:border-blue-400 mb-2" />
            ) : (
              <h2 className="text-lg font-bold text-white mb-1">{profile.name || '—'}</h2>
            )}
            <p className="text-xs text-gray-400">{profile.email}</p>
            {profile.registrationNumber && (
              <p className="text-xs font-mono text-purple-400 mt-1">{profile.registrationNumber}</p>
            )}

            {/* Completeness ring */}
            <div className="mt-4 flex flex-col items-center">
              <div className="relative w-16 h-16">
                <svg className="-rotate-90 w-16 h-16">
                  <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" />
                  <circle cx="32" cy="32" r="26" stroke="url(#cGrad)" strokeWidth="6" fill="none"
                    strokeDasharray={2 * Math.PI * 26}
                    strokeDashoffset={2 * Math.PI * 26 * (1 - completeness / 100)}
                    strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
                  <defs>
                    <linearGradient id="cGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#a855f7" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">{completeness}%</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">Profile Complete</p>
            </div>
          </Card>

          {/* Student Stats */}
          <Card>
            <SectionHeader icon={BarChart3} title="Student Stats" color="text-blue-400" />
            <div className="space-y-2">
              <StatBadge label="Eligible Jobs" value={stats.eligible} color="border-blue-500/30 bg-blue-500/10" />
              <StatBadge label="Applied Jobs" value={stats.applied} color="border-green-500/30 bg-green-500/10" />
              <StatBadge label="Eligible Not Applied" value={stats.eligibleNotApplied} color="border-yellow-500/30 bg-yellow-500/10" />
              <StatBadge label="Offer(s)" value={stats.offers} color="border-purple-500/30 bg-purple-500/10" />
              <StatBadge label="Points" value={profile.points || 0} color="border-pink-500/30 bg-pink-500/10" />
            </div>
          </Card>

          {/* Resume */}
          <Card>
            <SectionHeader icon={FileText} title="Resume" color="text-orange-400" />
            {resume ? (
              <div className="mb-3 p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <p className="text-xs text-white truncate max-w-[120px]">{resume.fileName}</p>
                <div className="flex gap-1">
                  <a href={`http://localhost:5001${resume.fileUrl}`} target="_blank" rel="noreferrer"
                    className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/40 transition-colors">
                    <Download className="w-3.5 h-3.5" />
                  </a>
                  <button onClick={handleDeleteResume}
                    className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/40 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic mb-3">No resume uploaded</p>
            )}
            <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
            <button onClick={() => fileInputRef.current?.click()} disabled={uploadingResume}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-orange-500/80 to-pink-500/80 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:shadow-lg transition-all disabled:opacity-50">
              {uploadingResume ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Extracting…</> : <><Upload className="w-3.5 h-3.5" /> {resume ? 'Replace' : 'Upload'} Resume</>}
            </button>
            {resumeMsg && <p className={`text-xs mt-2 ${resumeMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>{resumeMsg}</p>}

            {showExtracted && resume?.extractedSkills?.length && (
              <div className="mt-3 p-2 rounded-xl bg-green-500/10 border border-green-500/20">
                <p className="text-xs text-green-400 font-semibold mb-1">Extracted Skills:</p>
                <div className="flex flex-wrap gap-1">
                  {resume.extractedSkills.slice(0, 8).map(s => (
                    <span key={s} className="text-xs px-1.5 py-0.5 rounded bg-green-500/20 text-green-300">{s}</span>
                  ))}
                  {resume.extractedSkills.length > 8 && <span className="text-xs text-gray-400">+{resume.extractedSkills.length - 8} more</span>}
                </div>
                <button onClick={() => setShowExtracted(false)} className="text-xs text-gray-500 mt-1 hover:text-gray-300">Dismiss</button>
              </div>
            )}
          </Card>

          {/* Contact Info */}
          <Card>
            <SectionHeader icon={Phone} title="Contact Information" color="text-cyan-400" />
            <div className="space-y-2.5">
              {isEditing ? (
                <div className="space-y-2">
                  <EditInput label="Phone" value={form.phone} onChange={(v: string) => set('phone', v)} placeholder="+91 9999999999" />
                  <EditInput label="Alternate Email" value={form.alternateEmail} onChange={(v: string) => set('alternateEmail', v)} />
                  <EditInput label="Registration No." value={form.registrationNumber} onChange={(v: string) => set('registrationNumber', v)} />
                  <EditInput label="Date of Birth" value={form.dateOfBirth} onChange={(v: string) => set('dateOfBirth', v)} type="date" />
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Gender</label>
                    <select value={form.gender} onChange={e => set('gender', e.target.value)}
                      className="w-full bg-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none border border-white/10 focus:border-blue-400">
                      <option value="">Select</option>
                      {['Male','Female','Non-binary','Prefer not to say'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <EditTextarea label="Address" value={form.address} onChange={(v: string) => set('address', v)} rows={2} />
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  {[
                    { icon: Phone, label: profile.phone || '—' },
                    { icon: Mail, label: profile.alternateEmail || '—' },
                    { icon: MapPin, label: profile.address || '—' },
                  ].map(({ icon: Icon, label }, i) => (
                    <div key={i} className="flex items-start gap-2 text-gray-300">
                      <Icon className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
                      <span className="text-xs leading-tight">{label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Social Media */}
          <Card>
            <SectionHeader icon={Globe} title="Social Media" color="text-indigo-400" />
            {isEditing ? (
              <div className="space-y-2">
                <EditInput label="LinkedIn" value={form.linkedin} onChange={(v: string) => set('linkedin', v)} placeholder="linkedin.com/in/..." />
                <EditInput label="GitHub" value={form.github} onChange={(v: string) => set('github', v)} placeholder="github.com/..." />
                <EditInput label="Portfolio" value={form.portfolio} onChange={(v: string) => set('portfolio', v)} placeholder="yoursite.com" />
                <EditInput label="Twitter/X" value={form.twitter} onChange={(v: string) => set('twitter', v)} placeholder="@handle" />
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { icon: Linkedin, label: 'LinkedIn', val: profile.linkedin, color: 'text-blue-400' },
                  { icon: Github, label: 'GitHub', val: profile.github, color: 'text-gray-300' },
                  { icon: Globe, label: 'Portfolio', val: profile.portfolio, color: 'text-purple-400' },
                  { icon: Twitter, label: 'Twitter', val: profile.twitter, color: 'text-sky-400' },
                ].map(({ icon: Icon, label, val, color }) => (
                  <div key={label} className="flex items-center gap-2">
                    <Icon className={`w-3.5 h-3.5 ${color}`} />
                    {val ? (
                      <a href={val.startsWith('http') ? val : `https://${val}`} target="_blank" rel="noreferrer"
                        className="text-xs text-blue-400 hover:underline truncate max-w-[160px]">{val}</a>
                    ) : <span className="text-xs text-gray-600">Not set</span>}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Tags */}
          <Card>
            <SectionHeader icon={Tag} title="Student Tags" color="text-yellow-400" />
            {profile.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.tags.map((t, i) => (
                  <span key={i} className="px-2 py-1 rounded-lg bg-yellow-500/20 border border-yellow-500/30 text-xs text-yellow-300">{t}</span>
                ))}
              </div>
            ) : <p className="text-xs text-gray-600 italic">No tags assigned</p>}
          </Card>

          {/* Point of Contact */}
          <Card>
            <SectionHeader icon={User} title="Point of Contact" color="text-teal-400" />
            {isEditing ? (
              <div className="space-y-2">
                <EditInput label="Name" value={form.pointOfContact.name} onChange={(v: string) => set('pointOfContact', { ...form.pointOfContact, name: v })} />
                <EditInput label="Email" value={form.pointOfContact.email} onChange={(v: string) => set('pointOfContact', { ...form.pointOfContact, email: v })} />
                <EditInput label="Phone" value={form.pointOfContact.phone} onChange={(v: string) => set('pointOfContact', { ...form.pointOfContact, phone: v })} />
              </div>
            ) : (
              <div className="space-y-1 text-xs text-gray-300">
                <p className="font-semibold text-white">{profile.pointOfContact.name || '—'}</p>
                <p>{profile.pointOfContact.email || '—'}</p>
                <p>{profile.pointOfContact.phone || '—'}</p>
              </div>
            )}
          </Card>
        </div>

        {/* ════ MAIN RIGHT CONTENT ════════════════════════════════════════ */}
        <div className="flex-1 space-y-4 min-w-0">

          {/* Summary / About */}
          <Card>
            <SectionHeader icon={User} title="Summary" color="text-blue-400" />
            {isEditing ? (
              <EditTextarea label="About yourself" value={form.about} onChange={(v: string) => set('about', v)} rows={4} />
            ) : (
              <p className="text-sm text-gray-300 leading-relaxed">{profile.about || <span className="text-gray-600 italic">No summary added yet.</span>}</p>
            )}
          </Card>

          {/* Academics */}
          <Card>
            <SectionHeader icon={GraduationCap} title="Academics" color="text-green-400" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {isEditing ? (
                <>
                  <EditInput label="CGPA" value={form.cgpa} onChange={(v: string) => set('cgpa', parseFloat(v) || 0)} type="number" />
                  <EditInput label="Department" value={form.department} onChange={(v: string) => set('department', v)} />
                  <EditInput label="Batch" value={form.batch} onChange={(v: string) => set('batch', v)} placeholder="2021-2025" />
                  <EditInput label="Semester" value={form.semester} onChange={(v: string) => set('semester', v)} />
                  <EditInput label="Section" value={form.section} onChange={(v: string) => set('section', v)} />
                  <EditInput label="10th %" value={form.tenthPercent} onChange={(v: string) => set('tenthPercent', parseFloat(v) || 0)} type="number" />
                  <EditInput label="12th %" value={form.twelfthPercent} onChange={(v: string) => set('twelfthPercent', parseFloat(v) || 0)} type="number" />
                  <EditInput label="Backlogs" value={form.backlogs} onChange={(v: string) => set('backlogs', parseInt(v) || 0)} type="number" />
                </>
              ) : (
                <>
                  {[
                    { label: 'CGPA', value: profile.cgpa || '—' },
                    { label: 'Department', value: profile.department || '—' },
                    { label: 'Batch', value: profile.batch || '—' },
                    { label: 'Semester', value: profile.semester || '—' },
                    { label: 'Section', value: profile.section || '—' },
                    { label: '10th %', value: profile.tenthPercent ? `${profile.tenthPercent}%` : '—' },
                    { label: '12th %', value: profile.twelfthPercent ? `${profile.twelfthPercent}%` : '—' },
                    { label: 'Backlogs', value: profile.backlogs ?? '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-2.5 rounded-xl bg-white/5">
                      <p className="text-xs text-gray-500">{label}</p>
                      <p className="text-sm font-bold text-white mt-0.5">{value}</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </Card>

          {/* Skills & Languages */}
          <Card>
            <SectionHeader icon={Code} title="Skills & Languages" color="text-purple-400" count={profile.skills.length} />
            <div className="space-y-4">
              {/* Skills */}
              <div>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Technical Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {(isEditing ? form.skills : profile.skills).map((s, i) => (
                    <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-500/30 text-xs text-purple-200">
                      {s}
                      {isEditing && <button onClick={() => set('skills', form.skills.filter((_, idx) => idx !== i))}><X className="w-3 h-3 hover:text-red-400" /></button>}
                    </span>
                  ))}
                  {(isEditing ? form.skills : profile.skills).length === 0 && <p className="text-xs text-gray-600 italic">No skills added</p>}
                </div>
                {isEditing && (
                  <AddTagInput placeholder="Add skill (press Enter)" onAdd={v => {
                    if (!form.skills.map(s => s.toLowerCase()).includes(v.toLowerCase()))
                      set('skills', [...form.skills, v]);
                  }} />
                )}
              </div>

              {/* Languages */}
              <div>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Languages</p>
                <div className="space-y-2">
                  {(isEditing ? form.languages : profile.languages).map((l, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-sm text-white">{l.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">{l.proficiency}</span>
                      {isEditing && <button onClick={() => removeItem('languages', i)}><X className="w-3.5 h-3.5 text-gray-500 hover:text-red-400" /></button>}
                    </div>
                  ))}
                </div>
                {isEditing && (
                  <button onClick={() => addItem<LangEntry>('languages', { name: '', proficiency: 'Intermediate' })}
                    className="mt-2 text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add Language
                  </button>
                )}
                {isEditing && form.languages.map((l, i) => (
                  <div key={i} className="flex gap-2 mt-2">
                    <input value={l.name} onChange={e => updateItem('languages', i, { ...l, name: e.target.value })} placeholder="Language name"
                      className="flex-1 bg-white/10 text-white text-xs rounded-lg px-3 py-1.5 outline-none border border-white/10 focus:border-blue-400" />
                    <select value={l.proficiency} onChange={e => updateItem('languages', i, { ...l, proficiency: e.target.value })}
                      className="bg-white/10 text-white text-xs rounded-lg px-2 py-1.5 outline-none border border-white/10">
                      {PROFICIENCY_LEVELS.map(lv => <option key={lv} value={lv}>{lv}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Work Experience */}
          <Collapsible title="Work Experience" icon={Briefcase} color="text-orange-400" badge={profile.workExperience.length} defaultOpen>
            <div className="space-y-3">
              {(isEditing ? form.workExperience : profile.workExperience).map((w, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Company" value={w.company} onChange={(v: string) => updateItem('workExperience', i, { ...w, company: v })} />
                      <EditInput label="Role" value={w.role} onChange={(v: string) => updateItem('workExperience', i, { ...w, role: v })} />
                      <EditInput label="Type" value={w.type} onChange={(v: string) => updateItem('workExperience', i, { ...w, type: v })} placeholder="Internship / Full Time" />
                      <EditInput label="Location" value={w.location} onChange={(v: string) => updateItem('workExperience', i, { ...w, location: v })} />
                      <EditInput label="Start Date" value={w.startDate} onChange={(v: string) => updateItem('workExperience', i, { ...w, startDate: v })} type="month" />
                      <EditInput label="End Date" value={w.endDate} onChange={(v: string) => updateItem('workExperience', i, { ...w, endDate: v })} type="month" />
                      <div className="col-span-2">
                        <EditTextarea label="Description" value={w.description} onChange={(v: string) => updateItem('workExperience', i, { ...w, description: v })} rows={2} />
                      </div>
                      <button onClick={() => removeItem('workExperience', i)} className="col-span-2 text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-bold text-white">{w.role} <span className="text-gray-400 font-normal">@ {w.company}</span></p>
                          <p className="text-xs text-gray-500">{w.type} · {w.location} · {w.startDate} – {w.current ? 'Present' : w.endDate}</p>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300">{w.type}</span>
                      </div>
                      {w.description && <p className="text-xs text-gray-400 mt-2">{w.description}</p>}
                    </>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<WorkExp>('workExperience', { company:'', role:'', type:'Internship', startDate:'', endDate:'', current:false, description:'', location:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white hover:border-white/40 flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Work Experience
                </button>
              )}
            </div>
          </Collapsible>

          {/* Projects */}
          <Collapsible title="Projects" icon={FlaskConical} color="text-cyan-400" badge={profile.projects.length}>
            <div className="space-y-3">
              {(isEditing ? form.projects : profile.projects).map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Title" value={p.title} onChange={(v: string) => updateItem('projects', i, { ...p, title: v })} />
                      <EditInput label="Link" value={p.link} onChange={(v: string) => updateItem('projects', i, { ...p, link: v })} />
                      <div className="col-span-2">
                        <EditTextarea label="Description" value={p.description} onChange={(v: string) => updateItem('projects', i, { ...p, description: v })} rows={2} />
                      </div>
                      <div className="col-span-2">
                        <label className="text-xs text-gray-500 mb-1 block">Tech Stack (comma separated)</label>
                        <input value={p.techStack.join(', ')} onChange={e => updateItem('projects', i, { ...p, techStack: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                          className="w-full bg-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none border border-white/10 focus:border-blue-400" />
                      </div>
                      <EditInput label="Start Date" value={p.startDate} onChange={(v: string) => updateItem('projects', i, { ...p, startDate: v })} type="month" />
                      <EditInput label="End Date" value={p.endDate} onChange={(v: string) => updateItem('projects', i, { ...p, endDate: v })} type="month" />
                      <button onClick={() => removeItem('projects', i)} className="col-span-2 text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-sm font-bold text-white">{p.title}</p>
                        {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline">View →</a>}
                      </div>
                      <p className="text-xs text-gray-400 mb-2">{p.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {p.techStack.map(t => <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">{t}</span>)}
                      </div>
                    </>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Project>('projects', { title:'', description:'', techStack:[], link:'', startDate:'', endDate:'', impact:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white hover:border-white/40 flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              )}
            </div>
          </Collapsible>

          {/* Certifications */}
          <Collapsible title="Certifications" icon={Trophy} color="text-yellow-400" badge={profile.certifications.length}>
            <div className="space-y-2">
              {(isEditing ? form.certifications : profile.certifications).map((c, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Name" value={c.name} onChange={(v: string) => updateItem('certifications', i, { ...c, name: v })} />
                      <EditInput label="Issuer" value={c.issuer} onChange={(v: string) => updateItem('certifications', i, { ...c, issuer: v })} />
                      <EditInput label="Issue Date" value={c.issueDate} onChange={(v: string) => updateItem('certifications', i, { ...c, issueDate: v })} type="month" />
                      <EditInput label="Expiry Date" value={c.expiryDate} onChange={(v: string) => updateItem('certifications', i, { ...c, expiryDate: v })} type="month" />
                      <EditInput label="Credential ID" value={c.credentialId} onChange={(v: string) => updateItem('certifications', i, { ...c, credentialId: v })} />
                      <EditInput label="URL" value={c.url} onChange={(v: string) => updateItem('certifications', i, { ...c, url: v })} />
                      <button onClick={() => removeItem('certifications', i)} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{c.name}</p>
                        <p className="text-xs text-gray-500">{c.issuer} · {c.issueDate}</p>
                      </div>
                      {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="text-xs text-yellow-400 hover:underline">View</a>}
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Certification>('certifications', { name:'', issuer:'', issueDate:'', expiryDate:'', credentialId:'', url:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white hover:border-white/40 flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Certification
                </button>
              )}
            </div>
          </Collapsible>

          {/* Competitions */}
          <Collapsible title="Competitions" icon={Zap} color="text-rose-400" badge={profile.competitions.length}>
            <div className="space-y-2">
              {(isEditing ? form.competitions : profile.competitions).map((c, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Name" value={c.name} onChange={(v: string) => updateItem('competitions', i, { ...c, name: v })} />
                      <EditInput label="Organizer" value={c.organizer} onChange={(v: string) => updateItem('competitions', i, { ...c, organizer: v })} />
                      <EditInput label="Position" value={c.position} onChange={(v: string) => updateItem('competitions', i, { ...c, position: v })} />
                      <EditInput label="Date" value={c.date} onChange={(v: string) => updateItem('competitions', i, { ...c, date: v })} type="month" />
                      <div className="col-span-2"><EditTextarea label="Description" value={c.description} onChange={(v: string) => updateItem('competitions', i, { ...c, description: v })} rows={2} /></div>
                      <button onClick={() => removeItem('competitions', i)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{c.name}</p>
                        <p className="text-xs text-gray-500">{c.organizer} · {c.date}</p>
                      </div>
                      {c.position && <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">{c.position}</span>}
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Competition>('competitions', { name:'', organizer:'', position:'', date:'', description:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Competition
                </button>
              )}
            </div>
          </Collapsible>

          {/* Publications */}
          <Collapsible title="Publications" icon={FileText} color="text-violet-400" badge={profile.publications.length}>
            <div className="space-y-2">
              {(isEditing ? form.publications : profile.publications).map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2"><EditInput label="Title" value={p.title} onChange={(v: string) => updateItem('publications', i, { ...p, title: v })} /></div>
                      <EditInput label="Journal / Conference" value={p.journal} onChange={(v: string) => updateItem('publications', i, { ...p, journal: v })} />
                      <EditInput label="Date" value={p.date} onChange={(v: string) => updateItem('publications', i, { ...p, date: v })} type="month" />
                      <EditInput label="DOI" value={p.doi} onChange={(v: string) => updateItem('publications', i, { ...p, doi: v })} />
                      <EditInput label="URL" value={p.url} onChange={(v: string) => updateItem('publications', i, { ...p, url: v })} />
                      <button onClick={() => removeItem('publications', i)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold text-white">{p.title}</p>
                      <p className="text-xs text-gray-500">{p.journal} · {p.date}</p>
                      {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="text-xs text-violet-400 hover:underline">View Publication →</a>}
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Publication>('publications', { title:'', journal:'', date:'', doi:'', url:'', description:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Publication
                </button>
              )}
            </div>
          </Collapsible>

          {/* Patents */}
          <Collapsible title="Patents" icon={Star} color="text-lime-400" badge={profile.patents.length}>
            <div className="space-y-2">
              {(isEditing ? form.patents : profile.patents).map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2"><EditInput label="Title" value={p.title} onChange={(v: string) => updateItem('patents', i, { ...p, title: v })} /></div>
                      <EditInput label="Patent Number" value={p.patentNumber} onChange={(v: string) => updateItem('patents', i, { ...p, patentNumber: v })} />
                      <EditInput label="Date" value={p.date} onChange={(v: string) => updateItem('patents', i, { ...p, date: v })} type="month" />
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Status</label>
                        <select value={p.status} onChange={e => updateItem('patents', i, { ...p, status: e.target.value })}
                          className="w-full bg-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none border border-white/10">
                          {['Filed','Published','Granted'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <button onClick={() => removeItem('patents', i)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{p.title}</p>
                        <p className="text-xs text-gray-500">#{p.patentNumber} · {p.date}</p>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-300">{p.status}</span>
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Patent>('patents', { title:'', patentNumber:'', date:'', description:'', status:'Filed' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Patent
                </button>
              )}
            </div>
          </Collapsible>

          {/* Conferences & Workshops */}
          <Collapsible title="Conferences & Workshops" icon={Mic} color="text-sky-400" badge={profile.conferencesWorkshops.length}>
            <div className="space-y-2">
              {(isEditing ? form.conferencesWorkshops : profile.conferencesWorkshops).map((c, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Name" value={c.name} onChange={(v: string) => updateItem('conferencesWorkshops', i, { ...c, name: v })} />
                      <EditInput label="Role" value={c.role} onChange={(v: string) => updateItem('conferencesWorkshops', i, { ...c, role: v })} placeholder="Attendee / Speaker" />
                      <EditInput label="Date" value={c.date} onChange={(v: string) => updateItem('conferencesWorkshops', i, { ...c, date: v })} type="month" />
                      <EditInput label="Location" value={c.location} onChange={(v: string) => updateItem('conferencesWorkshops', i, { ...c, location: v })} />
                      <button onClick={() => removeItem('conferencesWorkshops', i)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{c.name}</p>
                        <p className="text-xs text-gray-500">{c.role} · {c.location} · {c.date}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Conference>('conferencesWorkshops', { name:'', role:'Attendee', date:'', description:'', location:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Conference / Workshop
                </button>
              )}
            </div>
          </Collapsible>

          {/* Scholarships */}
          <Collapsible title="Scholarships" icon={GraduationCap} color="text-pink-400" badge={profile.scholarships.length}>
            <div className="space-y-2">
              {(isEditing ? form.scholarships : profile.scholarships).map((s, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Name" value={s.name} onChange={(v: string) => updateItem('scholarships', i, { ...s, name: v })} />
                      <EditInput label="Issuer" value={s.issuer} onChange={(v: string) => updateItem('scholarships', i, { ...s, issuer: v })} />
                      <EditInput label="Amount" value={s.amount} onChange={(v: string) => updateItem('scholarships', i, { ...s, amount: v })} />
                      <EditInput label="Date" value={s.date} onChange={(v: string) => updateItem('scholarships', i, { ...s, date: v })} type="month" />
                      <button onClick={() => removeItem('scholarships', i)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{s.name}</p>
                        <p className="text-xs text-gray-500">{s.issuer} · {s.date}</p>
                      </div>
                      {s.amount && <span className="text-xs font-bold text-pink-300">{s.amount}</span>}
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<Scholarship>('scholarships', { name:'', issuer:'', amount:'', date:'', description:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Scholarship
                </button>
              )}
            </div>
          </Collapsible>

          {/* Extra Curricular */}
          <Collapsible title="Extra Curricular Activities" icon={Coffee} color="text-orange-300" badge={profile.extraCurricular.length}>
            <div className="space-y-2">
              {(isEditing ? form.extraCurricular : profile.extraCurricular).map((e, i) => (
                <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                  {isEditing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <EditInput label="Activity" value={e.activity} onChange={(v: string) => updateItem('extraCurricular', i, { ...e, activity: v })} />
                      <EditInput label="Role" value={e.role} onChange={(v: string) => updateItem('extraCurricular', i, { ...e, role: v })} />
                      <EditInput label="Duration" value={e.duration} onChange={(v: string) => updateItem('extraCurricular', i, { ...e, duration: v })} />
                      <div className="col-span-2"><EditTextarea label="Description" value={e.description} onChange={(v: string) => updateItem('extraCurricular', i, { ...e, description: v })} rows={2} /></div>
                      <button onClick={() => removeItem('extraCurricular', i)} className="text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold text-white">{e.activity}</p>
                      <p className="text-xs text-gray-500">{e.role} · {e.duration}</p>
                    </div>
                  )}
                </div>
              ))}
              {isEditing && (
                <button onClick={() => addItem<ExtraCurricular>('extraCurricular', { activity:'', role:'', duration:'', description:'' })}
                  className="w-full py-2 rounded-xl border border-dashed border-white/20 text-xs text-gray-400 hover:text-white flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Activity
                </button>
              )}
            </div>
          </Collapsible>

          {/* ✅ REMOVED: Awards, Test Scores, Volunteering, Write Ups, Career Breaks */}

          {/* Preferences */}
          <Collapsible title="Preferences" icon={Settings} color="text-indigo-400">
            {isEditing ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Preferred Roles</p>
                  <TagList items={form.preferences.preferredRoles} onRemove={i => set('preferences', { ...form.preferences, preferredRoles: form.preferences.preferredRoles.filter((_,idx) => idx !== i) })} />
                  <AddTagInput placeholder="Add role" onAdd={v => set('preferences', { ...form.preferences, preferredRoles: [...form.preferences.preferredRoles, v] })} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Preferred Locations</p>
                  <TagList items={form.preferences.preferredLocations} onRemove={i => set('preferences', { ...form.preferences, preferredLocations: form.preferences.preferredLocations.filter((_,idx) => idx !== i) })} />
                  <AddTagInput placeholder="Add location" onAdd={v => set('preferences', { ...form.preferences, preferredLocations: [...form.preferences.preferredLocations, v] })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <EditInput label="Expected Salary" value={form.preferences.expectedSalary} onChange={(v: string) => set('preferences', { ...form.preferences, expectedSalary: v })} placeholder="₹8-12 LPA" />
                  <EditInput label="Notice Period" value={form.preferences.noticePeriod} onChange={(v: string) => set('preferences', { ...form.preferences, noticePeriod: v })} placeholder="Immediate / 30 days" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-2">Job Type</p>
                  <div className="flex flex-wrap gap-2">
                    {JOB_TYPES.map(t => (
                      <button key={t} onClick={() => {
                        const arr = form.preferences.jobType;
                        set('preferences', { ...form.preferences, jobType: arr.includes(t) ? arr.filter(x => x !== t) : [...arr, t] });
                      }} className={`px-3 py-1 rounded-lg text-xs transition-all ${form.preferences.jobType.includes(t) ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}>{t}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-2">Work Mode</p>
                  <div className="flex gap-2">
                    {WORK_MODES.map(m => (
                      <button key={m} onClick={() => {
                        const arr = form.preferences.workMode;
                        set('preferences', { ...form.preferences, workMode: arr.includes(m) ? arr.filter(x => x !== m) : [...arr, m] });
                      }} className={`px-3 py-1 rounded-lg text-xs transition-all ${form.preferences.workMode.includes(m) ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}>{m}</button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                {profile.preferences.preferredRoles.length > 0 && (
                  <div><p className="text-xs text-gray-500">Preferred Roles</p><div className="flex flex-wrap gap-1 mt-1">{profile.preferences.preferredRoles.map(r => <span key={r} className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">{r}</span>)}</div></div>
                )}
                {profile.preferences.preferredLocations.length > 0 && (
                  <div><p className="text-xs text-gray-500">Preferred Locations</p><div className="flex flex-wrap gap-1 mt-1">{profile.preferences.preferredLocations.map(l => <span key={l} className="text-xs px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300">{l}</span>)}</div></div>
                )}
                {(profile.preferences.expectedSalary || profile.preferences.noticePeriod) && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {profile.preferences.expectedSalary && <div><p className="text-xs text-gray-500">Expected Salary</p><p className="text-sm text-white">{profile.preferences.expectedSalary}</p></div>}
                    {profile.preferences.noticePeriod && <div><p className="text-xs text-gray-500">Notice Period</p><p className="text-sm text-white">{profile.preferences.noticePeriod}</p></div>}
                  </div>
                )}
                {!profile.preferences.preferredRoles.length && !profile.preferences.preferredLocations.length && <p className="text-xs text-gray-600 italic">No preferences set</p>}
              </div>
            )}
          </Collapsible>

        </div>
      </div>
    </div>
  );
}