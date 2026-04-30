import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, ExternalLink, Youtube, BookOpen, FileText, ChevronRight, Upload, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getProfile, getJobs } from '../lib/api';
import { useNavigate } from 'react-router';

// ─── Resource catalogue ───────────────────────────────────────────────────────
const RESOURCES: Record<string, { type: string; title: string; impact: number; url: string }> = {
  'typescript-course':    { type: 'youtube', title: 'TypeScript Complete Course',    impact: 12, url: 'https://www.youtube.com/watch?v=30LWjhZzg50' },
  'ts-docs':              { type: 'docs',    title: 'TypeScript Official Docs',       impact:  5, url: 'https://www.typescriptlang.org/docs/' },
  'system-design-course': { type: 'course',  title: 'System Design Primer',           impact: 20, url: 'https://github.com/donnemartin/system-design-primer' },
  'sd-primer':            { type: 'article', title: 'System Design Interview Guide',  impact:  8, url: 'https://interviewing.io/guides/system-design-interview' },
  'graphql-tutorial':     { type: 'youtube', title: 'GraphQL Full Course',            impact: 10, url: 'https://www.youtube.com/watch?v=ed8SzALpx1Q' },
  'docker-course':        { type: 'course',  title: 'Docker & Containerization',      impact: 15, url: 'https://docs.docker.com/get-started/' },
  'k8s-tutorial':         { type: 'youtube', title: 'Kubernetes Tutorial',            impact: 12, url: 'https://www.youtube.com/watch?v=X48VuDVv0do' },
  'dsa-course':           { type: 'youtube', title: 'DSA Complete Course — Striver',  impact: 20, url: 'https://www.youtube.com/watch?v=0IAPZzGSbME' },
  'node-course':          { type: 'youtube', title: 'Node.js Full Course',            impact: 12, url: 'https://www.youtube.com/watch?v=Oe421EPjeBE' },
  'react-course':         { type: 'youtube', title: 'React Full Course',              impact: 15, url: 'https://www.youtube.com/watch?v=w7ejDZ8SWv8' },
  'git-docs':             { type: 'docs',    title: 'Git Official Documentation',     impact:  8, url: 'https://git-scm.com/docs' },
  'python-course':        { type: 'youtube', title: 'Python Full Course',             impact: 15, url: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc' },
  'ml-course':            { type: 'youtube', title: 'Machine Learning Full Course',   impact: 20, url: 'https://www.youtube.com/watch?v=GwIo3gDZCVQ' },
  'sql-course':           { type: 'youtube', title: 'SQL Full Course',                impact: 12, url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY' },
  'aws-course':           { type: 'course',  title: 'AWS Cloud Practitioner',         impact: 18, url: 'https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/' },
};

// ─── Master skill → resource map ─────────────────────────────────────────────
// Used to auto-suggest resources for ANY skill gap, not just hardcoded ones
const SKILL_RESOURCE_MAP: Record<string, string[]> = {
  'dsa':            ['dsa-course'],
  'git':            ['git-docs'],
  'system design':  ['system-design-course', 'sd-primer'],
  'docker':         ['docker-course'],
  'kubernetes':     ['k8s-tutorial'],
  'typescript':     ['typescript-course', 'ts-docs'],
  'react':          ['react-course'],
  'node.js':        ['node-course'],
  'graphql':        ['graphql-tutorial'],
  'python':         ['python-course'],
  'machine learning': ['ml-course'],
  'deep learning':  ['ml-course'],
  'sql':            ['sql-course'],
  'mysql':          ['sql-course'],
  'postgresql':     ['sql-course'],
  'aws':            ['aws-course'],
};

// ─── Role definitions — EXPANDED to include all common skills ─────────────────
// ✅ FIX: Each role now lists ALL skills it needs, not just 5 hardcoded ones.
// This means your Python, Java, MongoDB, etc. will get ticks when they match.
const ROLES: Record<string, {
  label: string;
  skills: { name: string; level: number; resources: string[]; priority: 'High' | 'Medium' | 'Low' }[];
}> = {
  sde: {
    label: 'Software Engineer',
    skills: [
      { name: 'DSA',            level: 90, resources: ['dsa-course'],            priority: 'High'   },
      { name: 'Git',            level: 80, resources: ['git-docs'],              priority: 'High'   },
      { name: 'System Design',  level: 75, resources: ['system-design-course'],  priority: 'Medium' },
      { name: 'Docker',         level: 65, resources: ['docker-course'],         priority: 'Medium' },
      { name: 'TypeScript',     level: 70, resources: ['typescript-course'],     priority: 'Low'    },
      { name: 'Python',         level: 70, resources: ['python-course'],         priority: 'Low'    },
      { name: 'Java',           level: 70, resources: [],                        priority: 'Low'    },
      { name: 'SQL',            level: 65, resources: ['sql-course'],            priority: 'Low'    },
      { name: 'Linux',          level: 60, resources: [],                        priority: 'Low'    },
      { name: 'REST',           level: 65, resources: [],                        priority: 'Low'    },
    ],
  },
  frontend: {
    label: 'Frontend Intern',
    skills: [
      { name: 'React',          level: 90, resources: ['react-course'],          priority: 'High'   },
      { name: 'TypeScript',     level: 80, resources: ['typescript-course'],     priority: 'High'   },
      { name: 'Git',            level: 80, resources: ['git-docs'],              priority: 'High'   },
      { name: 'HTML',           level: 85, resources: [],                        priority: 'High'   },
      { name: 'CSS',            level: 80, resources: [],                        priority: 'High'   },
      { name: 'JavaScript',     level: 85, resources: [],                        priority: 'High'   },
      { name: 'Docker',         level: 60, resources: ['docker-course'],         priority: 'Medium' },
      { name: 'GraphQL',        level: 65, resources: ['graphql-tutorial'],      priority: 'Low'    },
      { name: 'Figma',          level: 60, resources: [],                        priority: 'Low'    },
    ],
  },
  backend: {
    label: 'Backend Intern',
    skills: [
      { name: 'Node.js',        level: 85, resources: ['node-course'],           priority: 'High'   },
      { name: 'DSA',            level: 80, resources: ['dsa-course'],            priority: 'High'   },
      { name: 'Git',            level: 80, resources: ['git-docs'],              priority: 'High'   },
      { name: 'Docker',         level: 75, resources: ['docker-course'],         priority: 'Medium' },
      { name: 'System Design',  level: 70, resources: ['system-design-course'],  priority: 'Medium' },
      { name: 'MongoDB',        level: 70, resources: [],                        priority: 'Medium' },
      { name: 'MySQL',          level: 65, resources: ['sql-course'],            priority: 'Medium' },
      { name: 'Python',         level: 70, resources: ['python-course'],         priority: 'Low'    },
      { name: 'Go',             level: 65, resources: [],                        priority: 'Low'    },
      { name: 'REST',           level: 70, resources: [],                        priority: 'Low'    },
      { name: 'Linux',          level: 60, resources: [],                        priority: 'Low'    },
      { name: 'AWS',            level: 60, resources: ['aws-course'],            priority: 'Low'    },
    ],
  },
  fullstack: {
    label: 'Full Stack Developer',
    skills: [
      { name: 'React',          level: 85, resources: ['react-course'],          priority: 'High'   },
      { name: 'Node.js',        level: 85, resources: ['node-course'],           priority: 'High'   },
      { name: 'DSA',            level: 75, resources: ['dsa-course'],            priority: 'High'   },
      { name: 'TypeScript',     level: 75, resources: ['typescript-course'],     priority: 'Medium' },
      { name: 'Docker',         level: 65, resources: ['docker-course'],         priority: 'Medium' },
      { name: 'Git',            level: 80, resources: ['git-docs'],              priority: 'High'   },
      { name: 'MongoDB',        level: 65, resources: [],                        priority: 'Medium' },
      { name: 'MySQL',          level: 60, resources: ['sql-course'],            priority: 'Medium' },
      { name: 'HTML',           level: 80, resources: [],                        priority: 'High'   },
      { name: 'CSS',            level: 75, resources: [],                        priority: 'High'   },
      { name: 'REST',           level: 70, resources: [],                        priority: 'Medium' },
      { name: 'AWS',            level: 60, resources: ['aws-course'],            priority: 'Low'    },
    ],
  },
  datascience: {
    label: 'Data Science Intern',
    skills: [
      { name: 'Python',          level: 90, resources: ['python-course'],        priority: 'High'   },
      { name: 'Machine Learning',level: 85, resources: ['ml-course'],            priority: 'High'   },
      { name: 'Deep Learning',   level: 75, resources: ['ml-course'],            priority: 'High'   },
      { name: 'Pandas',          level: 80, resources: [],                       priority: 'High'   },
      { name: 'NumPy',           level: 75, resources: [],                       priority: 'High'   },
      { name: 'Scikit-learn',    level: 75, resources: [],                       priority: 'High'   },
      { name: 'TensorFlow',      level: 70, resources: [],                       priority: 'Medium' },
      { name: 'PyTorch',         level: 70, resources: [],                       priority: 'Medium' },
      { name: 'SQL',             level: 65, resources: ['sql-course'],           priority: 'Medium' },
      { name: 'NLP',             level: 65, resources: [],                       priority: 'Medium' },
      { name: 'Git',             level: 70, resources: ['git-docs'],             priority: 'Low'    },
    ],
  },
  devops: {
    label: 'DevOps Intern',
    skills: [
      { name: 'Docker',          level: 90, resources: ['docker-course'],        priority: 'High'   },
      { name: 'Kubernetes',      level: 80, resources: ['k8s-tutorial'],         priority: 'High'   },
      { name: 'AWS',             level: 85, resources: ['aws-course'],           priority: 'High'   },
      { name: 'Linux',           level: 80, resources: [],                       priority: 'High'   },
      { name: 'Git',             level: 75, resources: ['git-docs'],             priority: 'High'   },
      { name: 'Bash',            level: 70, resources: [],                       priority: 'Medium' },
      { name: 'Python',          level: 65, resources: ['python-course'],        priority: 'Medium' },
      { name: 'CI/CD',           level: 75, resources: [],                       priority: 'Medium' },
      { name: 'Terraform',       level: 65, resources: [],                       priority: 'Low'    },
    ],
  },
};

const priorityColor = { High: 'text-red-400', Medium: 'text-yellow-400', Low: 'text-green-400' };
const priorityBg    = { High: 'bg-red-500/20 border-red-500/30', Medium: 'bg-yellow-500/20 border-yellow-500/30', Low: 'bg-green-500/20 border-green-500/30' };

// ─── Helper: fuzzy skill match ────────────────────────────────────────────────
// ✅ FIX: Two-way substring match so "Node.js" matches "node", "JS" matches "javascript" etc.
function skillsMatch(userSkill: string, roleSkilName: string): boolean {
  const u = userSkill.toLowerCase().trim();
  const r = roleSkilName.toLowerCase().trim();
  return u === r || u.includes(r) || r.includes(u);
}

export function SkillGapAnalyzer() {
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState('sde');
  const [analyzed, setAnalyzed] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      getProfile().catch(() => null),
      getJobs().catch(() => []),
    ]).then(([p, j]) => {
      setProfile(p);
      setJobs(j);
      // Auto-select the best matching role based on user's skills
      if (p?.skills?.length) {
        const userSkillsLower = p.skills.map((s: string) => s.toLowerCase());
        let bestRole = 'sde';
        let bestScore = -1;
        Object.entries(ROLES).forEach(([roleKey, roleData]) => {
          const score = roleData.skills.filter(rs =>
            userSkillsLower.some(us => skillsMatch(us, rs.name))
          ).length;
          if (score > bestScore) { bestScore = score; bestRole = roleKey; }
        });
        setSelectedRole(bestRole);
      }
    }).finally(() => setLoading(false));
  }, []);

  const userSkills: string[] = (profile?.skills ?? user?.skills ?? []);
  const userSkillsLower = useMemo(() => userSkills.map(s => s.toLowerCase()), [userSkills]);
  const roleData = ROLES[selectedRole];

  // ✅ FIX: Now uses the improved skillsMatch() function for both matched and missing
  const matchedSkills = useMemo(() =>
    roleData.skills.filter(rs => userSkillsLower.some(us => skillsMatch(us, rs.name))),
    [roleData, userSkillsLower]
  );

  const missingSkills = useMemo(() =>
    roleData.skills.filter(rs => !userSkillsLower.some(us => skillsMatch(us, rs.name))),
    [roleData, userSkillsLower]
  );

  // Resources for missing skills — use SKILL_RESOURCE_MAP as fallback
  const resourcesToShow = useMemo(() => {
    const keys = new Set<string>();
    missingSkills.forEach(s => {
      if (s.resources.length > 0) {
        s.resources.forEach(r => keys.add(r));
      } else {
        // Try to find resources from the master map
        const found = SKILL_RESOURCE_MAP[s.name.toLowerCase()];
        if (found) found.forEach(r => keys.add(r));
      }
    });
    return Array.from(keys)
      .map(k => [k, RESOURCES[k]] as [string, typeof RESOURCES[string]])
      .filter(([, r]) => r)
      .slice(0, 5);
  }, [missingSkills]);

  // Matching jobs
  const matchingJobs = jobs.filter(j => {
    const jobSkills = (j.skills || []).map((s: string) => s.toLowerCase());
    return jobSkills.some((js: string) => userSkillsLower.some(us => skillsMatch(us, js)));
  }).slice(0, 3);

  const highPriority = missingSkills.filter(s => s.priority === 'High');
  const actions: string[] = [];
  if (highPriority.length > 0) actions.push(`Learn ${highPriority[0].name} first — it's High priority for ${roleData.label}`);
  if (highPriority.length > 1) actions.push(`Next: pick up ${highPriority[1].name}`);
  if (missingSkills.length === 0) actions.push(`You already have all core skills for ${roleData.label}!`);
  actions.push('Update your profile after adding new skills');

  const matchPercent = Math.round((matchedSkills.length / roleData.skills.length) * 100);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <p className="text-gray-400 text-lg">Loading your skill data…</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Skill Gap Analyzer
            </h1>
            <p className="text-gray-400 mt-1">Compare your skills against job role requirements</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedRole}
              onChange={e => { setSelectedRole(e.target.value); setAnalyzed(false); }}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-blue-500/50">
              {Object.entries(ROLES).map(([k, v]) => (
                <option key={k} value={k} className="bg-slate-900">{v.label}</option>
              ))}
            </select>
            <button
              onClick={() => setAnalyzed(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
              <Search className="w-4 h-4" />
              Analyze
            </button>
          </div>
        </div>

        {/* ✅ NEW: Quick match summary bar */}
        {userSkills.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">
                You match <span className="text-white font-semibold">{matchedSkills.length} of {roleData.skills.length}</span> required skills for <span className="text-blue-300">{roleData.label}</span>
              </span>
              <span className={`text-sm font-bold ${matchPercent >= 70 ? 'text-green-400' : matchPercent >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                {matchPercent}% match
              </span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${matchPercent}%` }}
                transition={{ duration: 1 }}
                className={`h-full rounded-full ${matchPercent >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-400' : matchPercent >= 40 ? 'bg-gradient-to-r from-yellow-500 to-orange-400' : 'bg-gradient-to-r from-red-500 to-orange-500'}`}
              />
            </div>
          </div>
        )}
      </div>

      {userSkills.length === 0 && (
        <div className="backdrop-blur-xl bg-orange-500/10 border border-orange-500/30 rounded-3xl p-6 text-center">
          <p className="text-orange-300 font-medium mb-2">No skills found on your profile yet.</p>
          <p className="text-gray-400 text-sm">Go to <button onClick={() => navigate('/profile')} className="text-blue-400 underline">Profile</button> and add your skills, or upload your resume to auto-extract them.</p>
        </div>
      )}

      {/* Skills Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Your Skills — ✅ FIX: tick logic now uses skillsMatch() against the full role skill list */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-lg font-bold text-white mb-1">
            Your Skills
            <span className="ml-2 text-sm font-normal text-gray-400">({userSkills.length} total)</span>
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-green-500/40 border border-green-500/50 mr-1" />
            Green + ✓ = matches a required skill for <span className="text-blue-300">{roleData.label}</span>
          </p>
          {userSkills.length === 0 ? (
            <p className="text-gray-500 text-sm py-4">No skills added yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {userSkills.map((skill: string) => {
                // ✅ FIX: check against ALL role skills using improved matcher
                const isMatched = roleData.skills.some(rs => skillsMatch(skill, rs.name));
                return (
                  <span key={skill}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                      isMatched
                        ? 'bg-green-500/20 text-green-300 border-green-500/30'
                        : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                    }`}>
                    {skill}
                    {isMatched && <span className="ml-1 text-xs font-bold">✓</span>}
                  </span>
                );
              })}
            </div>
          )}

          {/* ✅ NEW: legend */}
          <div className="mt-4 pt-4 border-t border-white/10 flex gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-green-500/30 border border-green-500/40" /> Matches role
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-500/30 border border-blue-500/40" /> Your skill (not required for this role)
            </span>
          </div>
        </div>

        {/* Missing Skills */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">
            Missing Skills
            <span className="ml-2 text-sm font-normal text-gray-400">for {roleData.label}</span>
          </h2>
          {missingSkills.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-green-400 font-medium text-lg">🎉 You have all required skills!</p>
              <p className="text-gray-400 text-sm mt-2">You're well-prepared for a {roleData.label} role.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {missingSkills.map(skill => (
                <div key={skill.name}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-gray-200 text-sm font-medium">{skill.name}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityBg[skill.priority]} ${priorityColor[skill.priority]}`}>
                    {skill.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Priority + Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Priority Skills */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Priority Skills to Learn</h2>
          </div>
          {missingSkills.length === 0 ? (
            <p className="text-green-400 text-sm">All skills covered! Try a different role.</p>
          ) : (
            <div className="space-y-2">
              {(['High', 'Medium', 'Low'] as const).map(p => {
                const skills = missingSkills.filter(s => s.priority === p);
                if (skills.length === 0) return null;
                return (
                  <div key={p} className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                    <span className={`text-xs font-bold w-14 mt-0.5 ${priorityColor[p]}`}>{p}:</span>
                    <span className="text-gray-300 text-sm">{skills.map(s => s.name).join(', ')}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Learning Resources */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">Learning Resources</h2>
          </div>
          {resourcesToShow.length === 0 ? (
            <p className="text-green-400 text-sm">No additional resources needed!</p>
          ) : (
            <div className="space-y-2">
              {resourcesToShow.map(([key, resource]) => {
                const Icon = resource.type === 'youtube' ? Youtube
                           : resource.type === 'course'  ? BookOpen
                           : resource.type === 'docs'    ? FileText
                           : ExternalLink;
                return (
                  <a key={key} href={resource.url} target="_blank" rel="noreferrer"
                    className="group flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-blue-500/40 transition-all">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${resource.type === 'youtube' ? 'text-red-400' : 'text-blue-400'}`} />
                    <span className="text-gray-300 text-sm group-hover:text-white transition-colors truncate">{resource.title}</span>
                    <ExternalLink className="w-3 h-3 text-gray-500 ml-auto flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Actions */}
      <div className="backdrop-blur-xl bg-gradient-to-r from-blue-500/10 to-purple-600/10 border border-white/10 rounded-3xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">Recommended Actions</h2>
        <ul className="space-y-2 mb-6">
          {actions.map((a, i) => (
            <li key={i} className="flex items-center gap-2.5 text-sm text-gray-300">
              <span className="w-5 h-5 rounded-full bg-blue-500/30 text-blue-300 text-xs flex items-center justify-center font-bold flex-shrink-0">{i + 1}</span>
              {a}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/profile')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-all">
            <Upload className="w-4 h-4" />Update Skills
          </button>
          <button onClick={() => navigate('/profile')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-all">
            <FileText className="w-4 h-4" />Upload Resume
          </button>
          <button onClick={() => navigate('/jobs')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
            <Search className="w-4 h-4" />View Matching Jobs <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}