import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, MessageSquare, Users, Star, Search, X, Send, Plus, Clock, Bell, Video, Hash } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
type Comment = { id: number; author: string; text: string; time: string };

type Experience = {
  id: number; company: string; logo: string; role: string; stage: string;
  rating: number; date: string; preview: string; fullText: string;
  helpful: number; comments: Comment[]; interviewingCount: number;
  difficulty: string; topics: string[]; likedByMe: boolean;
};

type ChatMessage = { id: number; author: string; avatar: string; text: string; time: string };

type StudyGroup = {
  id: number; company: string; logo: string; name: string; members: number;
  nextSession: string; topics: string[]; active: boolean; joined: boolean;
  chat: ChatMessage[];
  description: string;
};

// ─── Seed data ────────────────────────────────────────────────────────────────
const INITIAL_EXPERIENCES: Experience[] = [
  { id: 1, company: 'Google', logo: '🔵', role: 'SDE', stage: 'Final Round', rating: 5, date: '2 days ago', helpful: 24, likedByMe: false, interviewingCount: 12, difficulty: 'Hard', topics: ['System Design','Algorithms','Behavioral'],
    preview: 'Amazing experience! Interviewers were very friendly...',
    fullText: 'Amazing experience! The interviewers were very friendly and structured. Round 1 was a coding problem on graphs. Round 2 focused on system design — I was asked to design YouTube. Round 3 was a Googleyness and Leadership round. Tip: practice STAR format stories and system design fundamentals.',
    comments: [{ id: 1, author: 'Priya S.', text: 'Did they ask DP in the coding round?', time: '1 day ago' }] },
  { id: 2, company: 'Meta', logo: '🔷', role: 'Frontend Engineer', stage: 'Phone Screen', rating: 4, date: '3 days ago', helpful: 18, likedByMe: false, interviewingCount: 8, difficulty: 'Medium', topics: ['React','JavaScript','CSS'],
    preview: 'Standard React questions, focus on performance optimization...',
    fullText: 'Standard React questions — hooks, memo, virtual DOM internals. The interviewer also asked about performance optimization in large lists (virtualization). Tip: know React profiler and bundle analysis tools.',
    comments: [] },
  { id: 3, company: 'Amazon', logo: '🟠', role: 'SDE II', stage: 'Onsite', rating: 3, date: '5 days ago', helpful: 31, likedByMe: false, interviewingCount: 15, difficulty: 'Medium', topics: ['Leadership','Algorithms','System Design'],
    preview: 'Very focused on leadership principles, prepare examples...',
    fullText: 'Amazon is heavily LP-focused. Every round starts with 2–3 behavioral questions before the technical. Prepare at least 2 solid STAR stories for each of their 16 Leadership Principles.',
    comments: [{ id: 1, author: 'Rahul K.', text: 'How many LP rounds in total?', time: '4 days ago' }, { id: 2, author: 'Ananya M.', text: 'I had 5 rounds — all LP heavy!', time: '3 days ago' }] },
  { id: 4, company: 'Microsoft', logo: '🟦', role: 'Software Engineer', stage: 'Final Round', rating: 5, date: '1 week ago', helpful: 27, likedByMe: false, interviewingCount: 10, difficulty: 'Medium', topics: ['Coding','System Design','Behavioral'],
    preview: 'Great culture fit questions, technical bar was reasonable...',
    fullText: 'Microsoft emphasised culture fit significantly. The technical rounds covered trees, graphs and one design round. The bar is reasonable but they really care about collaboration and growth mindset.',
    comments: [] },
  { id: 5, company: 'Netflix', logo: '🔴', role: 'Senior Engineer', stage: 'Technical', rating: 5, date: '1 week ago', helpful: 42, likedByMe: false, interviewingCount: 6, difficulty: 'Very Hard', topics: ['Architecture','Scalability','Leadership'],
    preview: 'Very high bar but respectful process, deep technical dive...',
    fullText: 'Netflix has one of the highest technical bars. I was asked to design a globally distributed recommendation system. They value freedom and responsibility.',
    comments: [{ id: 1, author: 'Dev P.', text: 'How long was the process from application to offer?', time: '5 days ago' }] },
  { id: 6, company: 'Apple', logo: '🍎', role: 'iOS Engineer', stage: 'Onsite', rating: 4, date: '2 weeks ago', helpful: 19, likedByMe: false, interviewingCount: 9, difficulty: 'Hard', topics: ['iOS','Swift','Design Patterns'],
    preview: 'Focus on Swift and iOS fundamentals, design patterns...',
    fullText: 'Apple was very focused on Swift concurrency (async/await, actors), memory management (ARC), and design patterns (MVVM, Coordinator).',
    comments: [] },
];

const INITIAL_STUDY_GROUPS: StudyGroup[] = [
  { id: 1, company: 'Google', logo: '🔵', name: 'Google SDE Prep', members: 24, nextSession: 'Tomorrow, 6 PM',
    topics: ['System Design','Algorithms'], active: true, joined: false,
    description: 'Weekly mock interviews and system design sessions for Google SDE roles. All levels welcome.',
    chat: [
      { id: 1, author: 'Arjun M.', avatar: '👨', text: 'Hey everyone! Anyone done the LLD round recently?', time: '10:30 AM' },
      { id: 2, author: 'Priya S.', avatar: '👩', text: 'Yes! They asked me to design a parking lot. Pretty standard LLD.', time: '10:32 AM' },
      { id: 3, author: 'Rahul K.', avatar: '🧑', text: 'Our next session will cover Graphs + BFS/DFS. Join tomorrow at 6 PM!', time: '11:00 AM' },
    ]},
  { id: 2, company: 'Meta', logo: '🔷', name: 'Meta Interview Circle', members: 18, nextSession: 'Friday, 7 PM',
    topics: ['React','Frontend System Design'], active: true, joined: false,
    description: 'Frontend-focused prep for Meta roles. We share resources and do peer code reviews.',
    chat: [
      { id: 1, author: 'Sneha R.', avatar: '👩', text: 'Meta uses a lot of virtual DOM questions. Must know reconciliation!', time: '9:15 AM' },
      { id: 2, author: 'Vikram B.', avatar: '👨', text: 'Anyone have good resources for React performance optimization?', time: '9:20 AM' },
    ]},
  { id: 3, company: 'Amazon', logo: '🟠', name: 'Amazon LP Practice', members: 31, nextSession: 'Wednesday, 5 PM',
    topics: ['Leadership Principles','Behavioral'], active: true, joined: false,
    description: 'Dedicated group for practicing Amazon Leadership Principles. We do mock STAR method rounds.',
    chat: [
      { id: 1, author: 'Divya K.', avatar: '👩', text: 'Remember: every LP answer needs a concrete result/metric!', time: '2:00 PM' },
      { id: 2, author: 'Kiran P.', avatar: '🧑', text: 'I just cleared Amazon L5 SDE! AMA 🎉', time: '3:30 PM' },
      { id: 3, author: 'Ananya M.', avatar: '👩', text: 'Congrats!! Did you get any system design in the behavioral round?', time: '3:32 PM' },
    ]},
  { id: 4, company: 'Startups', logo: '🚀', name: 'Startup Interview Prep', members: 15, nextSession: 'Next Monday',
    topics: ['Full Stack','Product Thinking'], active: false, joined: false,
    description: 'Prepare for startup interviews that focus on product sense, full-stack coding, and execution.',
    chat: [
      { id: 1, author: 'Nikhil S.', avatar: '👨', text: 'Startups care more about what you\'ve built than your degree!', time: 'Yesterday' },
    ]},
];

// ─── Create Group Modal ───────────────────────────────────────────────────────
function CreateGroupModal({ onClose, onCreate }: { onClose: () => void; onCreate: (g: Omit<StudyGroup,'id'|'joined'|'chat'|'members'>) => void }) {
  const [form, setForm] = useState({ name: '', company: '', logo: '🎯', description: '', topics: '', nextSession: '', active: true });
  const logos = ['🎯','💡','🔥','⚡','🚀','📚','🧠','💻'];

  const handleSubmit = () => {
    if (!form.name || !form.company) return;
    onCreate({
      name: form.name, company: form.company, logo: form.logo,
      description: form.description,
      topics: form.topics.split(',').map(t => t.trim()).filter(Boolean),
      nextSession: form.nextSession || 'TBD',
      active: form.active,
    });
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg backdrop-blur-xl bg-slate-900/95 border border-white/20 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Create Study Group</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-4">
          {/* Logo picker */}
          <div>
            <label className="text-xs text-gray-400 mb-2 block">Group Icon</label>
            <div className="flex gap-2">
              {logos.map(l => (
                <button key={l} onClick={() => setForm(p => ({ ...p, logo: l }))}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${form.logo === l ? 'bg-blue-500/30 border-2 border-blue-500' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Group Name *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Google SDE Prep"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Target Company *</label>
              <input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="e.g. Google"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2}
              placeholder="What will this group focus on?"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Topics (comma-separated)</label>
              <input value={form.topics} onChange={e => setForm(p => ({ ...p, topics: e.target.value }))} placeholder="DSA, System Design"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Next Session</label>
              <input value={form.nextSession} onChange={e => setForm(p => ({ ...p, nextSession: e.target.value }))} placeholder="e.g. Friday, 7 PM"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            </div>
          </div>
          <button onClick={handleSubmit}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-shadow">
            Create Group
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Group Chat Modal ─────────────────────────────────────────────────────────
function GroupChatModal({ group, onClose, onSendMessage, onLeave }: {
  group: StudyGroup; onClose: () => void;
  onSendMessage: (groupId: number, text: string) => void;
  onLeave: (groupId: number) => void;
}) {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [group.chat]);

  const send = () => {
    if (!text.trim()) return;
    onSendMessage(group.id, text.trim());
    setText('');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg backdrop-blur-xl bg-slate-900/95 border border-white/20 rounded-3xl overflow-hidden flex flex-col"
        style={{ height: '80vh' }}>

        {/* Chat header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-2xl">
              {group.logo}
            </div>
            <div>
              <h3 className="font-bold text-white">{group.name}</h3>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Users className="w-3 h-3" /> {group.members} members
                </span>
                <span className="text-xs text-blue-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {group.nextSession}
                </span>
                {group.active && <span className="text-xs flex items-center gap-1 text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />Active</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onLeave(group.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors">
              Leave
            </button>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Group info */}
        {group.description && (
          <div className="px-5 py-3 bg-blue-500/5 border-b border-white/5 flex-shrink-0">
            <p className="text-xs text-gray-400">{group.description}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {group.topics.map(t => (
                <span key={t} className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20">{t}</span>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="text-center">
            <span className="text-xs text-gray-500 px-3 py-1 rounded-full bg-white/5"># {group.name} — group chat</span>
          </div>
          {group.chat.map(msg => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.author === 'You' ? 'flex-row-reverse' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-base flex-shrink-0">
                {msg.author === 'You' ? '😊' : msg.avatar}
              </div>
              <div className={`max-w-[75%] ${msg.author === 'You' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className="flex items-baseline gap-2">
                  <span className={`text-xs font-semibold ${msg.author === 'You' ? 'text-blue-400' : 'text-gray-300'}`}>{msg.author}</span>
                  <span className="text-xs text-gray-600">{msg.time}</span>
                </div>
                <div className={`px-4 py-2 rounded-2xl text-sm text-white ${
                  msg.author === 'You'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 rounded-tr-none'
                    : 'bg-white/10 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            </motion.div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10 flex gap-3 flex-shrink-0">
          <input value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder={`Message ${group.name}…`}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 outline-none focus:border-blue-500/50 text-sm" />
          <button onClick={send}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white flex items-center gap-2 hover:shadow-lg hover:shadow-purple-500/30 transition-shadow">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Share Experience Modal ───────────────────────────────────────────────────
function ShareModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (e: Omit<Experience,'id'|'helpful'|'likedByMe'|'comments'|'interviewingCount'>) => void }) {
  const [form, setForm] = useState({ company: '', role: '', stage: 'Phone Screen', rating: 5, difficulty: 'Medium', topics: '', preview: '', fullText: '' });

  const handleSubmit = () => {
    if (!form.company || !form.role || !form.preview) return;
    onSubmit({
      company: form.company, logo: '🏢', role: form.role, stage: form.stage,
      rating: form.rating, date: 'Just now', difficulty: form.difficulty,
      topics: form.topics.split(',').map(t => t.trim()).filter(Boolean),
      preview: form.preview, fullText: form.fullText || form.preview,
    });
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg backdrop-blur-xl bg-slate-900/95 border border-white/20 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Share Your Experience</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Company *</label>
              <input value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="e.g. Google"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Role *</label>
              <input value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} placeholder="e.g. SDE"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Stage</label>
              <select value={form.stage} onChange={e => setForm(p => ({ ...p, stage: e.target.value }))}
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-white outline-none">
                {['Phone Screen','Onsite','Final Round','Technical','HR Round'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Difficulty</label>
              <select value={form.difficulty} onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-white outline-none">
                {['Easy','Medium','Hard','Very Hard'].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Rating</label>
              <select value={form.rating} onChange={e => setForm(p => ({ ...p, rating: Number(e.target.value) }))}
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-white outline-none">
                {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} ★</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Topics (comma-separated)</label>
            <input value={form.topics} onChange={e => setForm(p => ({ ...p, topics: e.target.value }))} placeholder="e.g. DSA, System Design"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Short Preview *</label>
            <input value={form.preview} onChange={e => setForm(p => ({ ...p, preview: e.target.value }))} placeholder="One-line summary"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Full Experience (optional)</label>
            <textarea value={form.fullText} onChange={e => setForm(p => ({ ...p, fullText: e.target.value }))} rows={3}
              placeholder="Share all details to help others prepare..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50 resize-none" />
          </div>
          <button onClick={handleSubmit}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
            Publish Experience
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────
function DetailModal({ exp, onClose, onLike, onComment }: {
  exp: Experience; onClose: () => void; onLike: () => void; onComment: (text: string) => void;
}) {
  const [commentText, setCommentText] = useState('');
  const submit = () => { if (commentText.trim()) { onComment(commentText.trim()); setCommentText(''); } };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-slate-900/95 border border-white/20 rounded-3xl p-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl">{exp.logo}</div>
            <div>
              <h2 className="text-xl font-bold text-white">{exp.company} — {exp.role}</h2>
              <p className="text-sm text-gray-400">{exp.stage} · {exp.date}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400">{exp.stage}</span>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${exp.difficulty === 'Very Hard' ? 'bg-red-500/20 text-red-400' : exp.difficulty === 'Hard' ? 'bg-orange-500/20 text-orange-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{exp.difficulty}</span>
          {exp.topics.map(t => <span key={t} className="px-2 py-1 rounded-lg bg-blue-500/10 text-xs text-blue-300">{t}</span>)}
        </div>
        <p className="text-gray-200 leading-7 mb-6">{exp.fullText}</p>
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
          <button onClick={onLike} className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${exp.likedByMe ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-400 hover:text-blue-400'}`}>
            <ThumbsUp className="w-4 h-4" /><span>{exp.helpful}</span>
          </button>
          <div className="flex items-center gap-1 px-3 py-2 rounded-xl bg-purple-500/10">
            <Users className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400">{exp.interviewingCount} also interviewing</span>
          </div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Comments ({exp.comments.length})</h4>
          <div className="space-y-3 mb-4">
            {exp.comments.length === 0 && <p className="text-sm text-gray-500">No comments yet. Be the first!</p>}
            {exp.comments.map(c => (
              <div key={c.id} className="p-3 rounded-xl bg-white/5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-white">{c.author}</span>
                  <span className="text-xs text-gray-500">{c.time}</span>
                </div>
                <p className="text-sm text-gray-300">{c.text}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <input value={commentText} onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()} placeholder="Write a comment…"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
            <button onClick={submit} className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function CommunityBoard() {
  const [experiences,  setExperiences]  = useState<Experience[]>(INITIAL_EXPERIENCES);
  const [studyGroups,  setStudyGroups]  = useState<StudyGroup[]>(INITIAL_STUDY_GROUPS);
  const [selectedFilter, setFilter]    = useState('all');
  const [searchTerm,   setSearch]      = useState('');
  const [hoveredCard,  setHoveredCard] = useState<number | null>(null);
  const [openDetail,   setOpenDetail]  = useState<Experience | null>(null);
  const [showShare,    setShowShare]   = useState(false);
  const [showCreate,   setShowCreate]  = useState(false);
  const [openGroupChat, setOpenGroupChat] = useState<StudyGroup | null>(null);

  const filtered = experiences.filter(exp => {
    const matchSearch = exp.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        exp.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter = selectedFilter === 'all' || exp.company === selectedFilter;
    return matchSearch && matchFilter;
  });

  const handleLike = (id: number) => {
    setExperiences(prev => prev.map(e =>
      e.id === id ? { ...e, helpful: e.likedByMe ? e.helpful - 1 : e.helpful + 1, likedByMe: !e.likedByMe } : e
    ));
    if (openDetail?.id === id) {
      setOpenDetail(prev => prev ? { ...prev, helpful: prev.likedByMe ? prev.helpful - 1 : prev.helpful + 1, likedByMe: !prev.likedByMe } : prev);
    }
  };

  const handleComment = (id: number, text: string) => {
    const newComment: Comment = { id: Date.now(), author: 'You', text, time: 'Just now' };
    setExperiences(prev => prev.map(e => e.id === id ? { ...e, comments: [...e.comments, newComment] } : e));
    setOpenDetail(prev => prev ? { ...prev, comments: [...prev.comments, newComment] } : prev);
  };

  const handleShareSubmit = (data: Omit<Experience,'id'|'helpful'|'likedByMe'|'comments'|'interviewingCount'>) => {
    setExperiences(prev => [{ ...data, id: Date.now(), helpful: 0, likedByMe: false, comments: [], interviewingCount: 1 }, ...prev]);
  };

  // Study group actions
  const handleJoinGroup = (id: number) => {
    setStudyGroups(prev => prev.map(g =>
      g.id === id ? { ...g, joined: !g.joined, members: g.joined ? g.members - 1 : g.members + 1 } : g
    ));
  };

  const handleOpenGroupChat = (group: StudyGroup) => {
    if (!group.joined) {
      // Auto-join when opening chat
      setStudyGroups(prev => prev.map(g =>
        g.id === group.id ? { ...g, joined: true, members: g.members + 1 } : g
      ));
    }
    // Open updated group
    setStudyGroups(prev => {
      const updated = prev.find(g => g.id === group.id);
      if (updated) setOpenGroupChat({ ...updated, joined: true });
      return prev;
    });
  };

  const handleSendMessage = (groupId: number, text: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const newMsg: ChatMessage = { id: Date.now(), author: 'You', avatar: '😊', text, time: timeStr };
    setStudyGroups(prev => prev.map(g =>
      g.id === groupId ? { ...g, chat: [...g.chat, newMsg] } : g
    ));
    // Update open chat too
    setOpenGroupChat(prev => prev && prev.id === groupId ? { ...prev, chat: [...prev.chat, newMsg] } : prev);
  };

  const handleLeaveFromChat = (groupId: number) => {
    handleJoinGroup(groupId);
    setOpenGroupChat(null);
  };

  const handleCreateGroup = (data: Omit<StudyGroup,'id'|'joined'|'chat'|'members'>) => {
    const newGroup: StudyGroup = { ...data, id: Date.now(), members: 1, joined: true, chat: [] };
    setStudyGroups(prev => [newGroup, ...prev]);
  };

  const totalMembers     = studyGroups.reduce((s, g) => s + g.members, 0);
  const joinedCount      = studyGroups.filter(g => g.joined).length;

  return (
    <div className="p-8 space-y-6">
      <AnimatePresence>
        {showShare    && <ShareModal onClose={() => setShowShare(false)} onSubmit={handleShareSubmit} />}
        {showCreate   && <CreateGroupModal onClose={() => setShowCreate(false)} onCreate={handleCreateGroup} />}
        {openDetail   && <DetailModal exp={openDetail} onClose={() => setOpenDetail(null)} onLike={() => handleLike(openDetail.id)} onComment={t => handleComment(openDetail.id, t)} />}
        {openGroupChat && <GroupChatModal group={openGroupChat} onClose={() => setOpenGroupChat(null)} onSendMessage={handleSendMessage} onLeave={handleLeaveFromChat} />}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">
            Community Experience Board
          </h1>
          <p className="text-gray-400 mt-1">Learn from alumni experiences · Join study groups · Prepare together</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={() => setShowShare(true)}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold shadow-lg shadow-purple-500/20 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Share Experience
        </motion.button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search by company or role..." value={searchTerm} onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 outline-none focus:border-blue-500/50" />
        </div>
        <div className="flex gap-2">
          {['all','Google','Meta','Amazon','Microsoft'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-3 rounded-xl transition-all ${selectedFilter === f ? 'bg-gradient-to-r from-pink-500 to-green-600 text-white' : 'backdrop-blur-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white'}`}>
              {f === 'all' ? 'All' : f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6">
        {/* Experience Grid */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-gray-400">No experiences match your search.</div>
            ) : filtered.map((exp, i) => (
              <motion.div key={exp.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onMouseEnter={() => setHoveredCard(exp.id)} onMouseLeave={() => setHoveredCard(null)}
                className="relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 cursor-pointer group hover:border-green-500/50 transition-all overflow-hidden"
                onClick={() => setOpenDetail(exp)}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-2xl">{exp.logo}</div>
                    <div>
                      <h3 className="font-bold text-white">{exp.company}</h3>
                      <p className="text-sm text-gray-400">{exp.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, j) => <Star key={j} className={`w-4 h-4 ${j < exp.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />)}
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${exp.stage === 'Final Round' ? 'bg-blue-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>{exp.stage}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${exp.difficulty === 'Very Hard' ? 'bg-red-500/20 text-red-400' : exp.difficulty === 'Hard' ? 'bg-orange-500/20 text-orange-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{exp.difficulty}</span>
                </div>
                <p className="text-sm text-gray-300 mb-4 line-clamp-2">{exp.preview}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {exp.topics.map(t => <span key={t} className="px-2 py-1 rounded-lg bg-blue-500/10 text-xs text-blue-300">{t}</span>)}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="flex gap-4 text-sm text-gray-400">
                    <button onClick={e => { e.stopPropagation(); handleLike(exp.id); }}
                      className={`flex items-center gap-1 transition-colors ${exp.likedByMe ? 'text-blue-400' : 'hover:text-blue-400'}`}>
                      <ThumbsUp className="w-4 h-4" /><span>{exp.helpful}</span>
                    </button>
                    <button onClick={e => { e.stopPropagation(); setOpenDetail(exp); }}
                      className="flex items-center gap-1 hover:text-purple-400 transition-colors">
                      <MessageSquare className="w-4 h-4" /><span>{exp.comments.length}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-purple-500/20">
                    <Users className="w-3 h-3 text-purple-400" />
                    <span className="text-xs text-purple-400 font-semibold">{exp.interviewingCount} also interviewing</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">{exp.date}</p>
                {hoveredCard === exp.id && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl rounded-3xl p-6 flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{exp.logo}</span>
                        <div><h3 className="font-bold text-white">{exp.company}</h3><p className="text-sm text-gray-400">{exp.role}</p></div>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, j) => <Star key={j} className={`w-4 h-4 ${j < exp.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-300 mb-4 flex-1">{exp.preview}</p>
                    <button onClick={e => { e.stopPropagation(); setOpenDetail(exp); setHoveredCard(null); }}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
                      Read Full Experience
                    </button>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Study Groups */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Study Groups</h2>
              </div>
              {joinedCount > 0 && (
                <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                  {joinedCount} joined
                </span>
              )}
            </div>
            <div className="space-y-3">
              {studyGroups.map((group, i) => (
                <motion.div key={group.id} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
                    group.joined
                      ? 'bg-blue-500/10 border-blue-500/30 hover:border-blue-400/50'
                      : 'bg-white/5 border-white/10 hover:border-blue-500/40'
                  }`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-xl flex-shrink-0">{group.logo}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white text-sm truncate">{group.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Users className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-400">{group.members} members</span>
                        {group.active && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />}
                      </div>
                    </div>
                    {group.joined && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 flex-shrink-0">✓</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {group.topics.map(t => <span key={t} className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-300">{t}</span>)}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                    <Clock className="w-3 h-3" />
                    <span>{group.nextSession}</span>
                  </div>
                  {/* Action buttons */}
                  <div className="flex gap-2">
                    {group.joined ? (
                      <>
                        <button
                          onClick={() => handleOpenGroupChat(group)}
                          className="flex-1 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-500 to-purple-600 text-white flex items-center justify-center gap-1 hover:shadow-md transition-shadow">
                          <Hash className="w-3 h-3" /> Open Chat
                        </button>
                        <button
                          onClick={() => handleJoinGroup(group.id)}
                          className="px-3 py-2 rounded-xl text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                          Leave
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleJoinGroup(group.id)}
                        className="w-full py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-500 to-purple-600 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                        <Plus className="w-3 h-3" /> Join Group
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <button className="w-full mt-4 py-3 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4" /> Create Study Group
            </button>
          </div>

          {/* Community Stats */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10 rounded-3xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Community Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Total Experiences</span>
                <span className="text-xl font-bold text-white">{experiences.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Study Group Members</span>
                <span className="text-xl font-bold text-white">{totalMembers}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Study Groups</span>
                <span className="text-xl font-bold text-white">{studyGroups.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Groups Joined</span>
                <span className="text-xl font-bold text-green-400">{joinedCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}