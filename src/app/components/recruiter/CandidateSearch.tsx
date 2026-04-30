import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, User, Star, Code, BookOpen, MapPin, Mail } from 'lucide-react';

// In a real app this would call a backend API — for now we show a search UI
// that filters from a seeded list.

interface Candidate {
  id: string;
  name: string;
  email: string;
  department: string;
  cgpa: number;
  skills: string[];
  projects: number;
  matchScore: number;
  availability: string;
}

const MOCK_CANDIDATES: Candidate[] = [
  { id: '1', name: 'Priya Sharma', email: 'priya@uni.edu', department: 'CSE', cgpa: 9.2, skills: ['React', 'Python', 'AWS', 'Docker'], projects: 8, matchScore: 95, availability: 'Immediate' },
  { id: '2', name: 'Rahul Verma', email: 'rahul@uni.edu', department: 'IT', cgpa: 8.8, skills: ['Java', 'Spring Boot', 'MySQL'], projects: 5, matchScore: 88, availability: '2 weeks' },
  { id: '3', name: 'Anita Desai', email: 'anita@uni.edu', department: 'CSE', cgpa: 9.5, skills: ['JavaScript', 'Node.js', 'MongoDB', 'React'], projects: 10, matchScore: 92, availability: 'Immediate' },
  { id: '4', name: 'Karthik R', email: 'karthik@uni.edu', department: 'ECE', cgpa: 8.5, skills: ['Python', 'Machine Learning', 'TensorFlow'], projects: 4, matchScore: 78, availability: '1 month' },
  { id: '5', name: 'Meera Nair', email: 'meera@uni.edu', department: 'CSE', cgpa: 9.0, skills: ['C++', 'Data Structures', 'Algorithms', 'Java'], projects: 6, matchScore: 85, availability: 'Immediate' },
  { id: '6', name: 'Arjun Patel', email: 'arjun@uni.edu', department: 'IT', cgpa: 8.3, skills: ['Flutter', 'Dart', 'Firebase'], projects: 7, matchScore: 80, availability: '2 weeks' },
];

export function CandidateSearch() {
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [candidates, setCandidates] = useState(MOCK_CANDIDATES);

  useEffect(() => {
    let filtered = MOCK_CANDIDATES;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.department.toLowerCase().includes(q));
    }
    if (skillFilter) {
      const skills = skillFilter.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      filtered = filtered.filter(c => skills.some(sk => c.skills.some(cs => cs.toLowerCase().includes(sk))));
    }
    if (minCgpa) {
      const min = parseFloat(minCgpa);
      if (!isNaN(min)) filtered = filtered.filter(c => c.cgpa >= min);
    }
    setCandidates(filtered);
  }, [search, skillFilter, minCgpa]);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Candidate Search
        </h1>
        <p className="text-gray-400 mt-1">Find the right candidates for your openings</p>
      </div>

      {/* Filters */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, dept..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
          <div className="relative">
            <Code className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="Filter by skills (comma-separated)"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
          <div className="relative">
            <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)}
              placeholder="Minimum CGPA"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">Results ({candidates.length})</h2>
        </div>

        {candidates.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No candidates match your criteria.</p>
        ) : (
          <div className="space-y-4">
            {candidates.map((c, i) => (
              <motion.div key={c.id}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all cursor-pointer">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {c.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-white">{c.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{c.department}</span>
                        <span>CGPA: {c.cgpa}</span>
                        <span>{c.projects} projects</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-center">
                      <p className="text-xl sm:text-2xl font-bold text-green-400">{c.matchScore}%</p>
                      <p className="text-[10px] sm:text-xs text-gray-400">Match</p>
                    </div>
                    <div className="text-center">
                      <p className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold whitespace-nowrap ${
                        c.availability === 'Immediate' ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'
                      }`}>{c.availability}</p>
                    </div>
                    <button onClick={() => alert('View Profile functionality coming soon!')} className="px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white text-[10px] sm:text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all whitespace-nowrap">
                      View Profile
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {c.skills.map(skill => (
                    <span key={skill} className="px-3 py-1 rounded-lg bg-blue-500/15 text-xs text-blue-300">{skill}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
