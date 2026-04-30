import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Filter, BookOpen, Mail, Shield, AlertTriangle } from 'lucide-react';

// Uses the same backend — in production, add /api/admin/students endpoint
// For now, display a management UI with mock data + real stats

interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  cgpa: number;
  skills: string[];
  applications: number;
  status: 'active' | 'at-risk' | 'placed';
  batch: string;
}

const MOCK_STUDENTS: Student[] = [
  { id: '1', name: 'Priya Sharma', email: 'priya@uni.edu', department: 'CSE', cgpa: 9.2, skills: ['React', 'Python'], applications: 5, status: 'placed', batch: '2024' },
  { id: '2', name: 'Rahul Verma', email: 'rahul@uni.edu', department: 'IT', cgpa: 8.8, skills: ['Java', 'Spring'], applications: 3, status: 'active', batch: '2024' },
  { id: '3', name: 'Anita Desai', email: 'anita@uni.edu', department: 'CSE', cgpa: 9.5, skills: ['Node.js', 'MongoDB'], applications: 8, status: 'placed', batch: '2024' },
  { id: '4', name: 'Karthik R', email: 'karthik@uni.edu', department: 'ECE', cgpa: 6.5, skills: ['Python', 'ML'], applications: 1, status: 'at-risk', batch: '2025' },
  { id: '5', name: 'Meera Nair', email: 'meera@uni.edu', department: 'CSE', cgpa: 7.0, skills: ['C++', 'DSA'], applications: 0, status: 'at-risk', batch: '2025' },
  { id: '6', name: 'Arjun Patel', email: 'arjun@uni.edu', department: 'IT', cgpa: 8.3, skills: ['Flutter', 'Dart'], applications: 4, status: 'active', batch: '2025' },
  { id: '7', name: 'Sneha Gupta', email: 'sneha@uni.edu', department: 'CSE', cgpa: 9.1, skills: ['React', 'AWS', 'Docker'], applications: 6, status: 'placed', batch: '2024' },
  { id: '8', name: 'Vikram Singh', email: 'vikram@uni.edu', department: 'MECH', cgpa: 7.5, skills: ['MATLAB', 'Python'], applications: 2, status: 'active', batch: '2025' },
];

export function StudentManager() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [students, setStudents] = useState(MOCK_STUDENTS);

  useEffect(() => {
    let filtered = MOCK_STUDENTS;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.department.toLowerCase().includes(q));
    }
    if (filterStatus !== 'All') {
      filtered = filtered.filter(s => s.status === filterStatus.toLowerCase());
    }
    setStudents(filtered);
  }, [search, filterStatus]);

  const atRisk = MOCK_STUDENTS.filter(s => s.status === 'at-risk').length;
  const placed = MOCK_STUDENTS.filter(s => s.status === 'placed').length;

  const statusColor: Record<string, string> = {
    active: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'at-risk': 'bg-red-500/20 text-red-400 border-red-500/30',
    placed: 'bg-green-500/20 text-green-400 border-green-500/30',
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Student Manager
        </h1>
        <p className="text-gray-400 mt-1">Monitor student progress, identify at-risk students, and track placements</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: MOCK_STUDENTS.length, icon: Users, color: 'blue' },
          { label: 'Placed', value: placed, icon: Shield, color: 'green' },
          { label: 'At Risk', value: atRisk, icon: AlertTriangle, color: 'red' },
          { label: 'Avg CGPA', value: (MOCK_STUDENTS.reduce((s, st) => s + st.cgpa, 0) / MOCK_STUDENTS.length).toFixed(1), icon: BookOpen, color: 'purple' },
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', 'Active', 'At-risk', 'Placed'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-semibold border transition-all ${
                filterStatus === s ? 'bg-blue-500/30 text-blue-300 border-blue-500/40' : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 overflow-hidden">
        <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
          <table className="w-full text-xs sm:text-sm min-w-[600px]">
            <thead>
              <tr className="text-gray-500 border-b border-white/10">
                <th className="text-left pb-3 font-medium">Student</th>
                <th className="text-left pb-3 font-medium">Dept</th>
                <th className="text-left pb-3 font-medium">Batch</th>
                <th className="text-left pb-3 font-medium">CGPA</th>
                <th className="text-left pb-3 font-medium">Apps</th>
                <th className="text-left pb-3 font-medium">Skills</th>
                <th className="text-left pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {s.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="text-white font-medium">{s.name}</p>
                        <p className="text-gray-500 text-xs">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-gray-300">{s.department}</td>
                  <td className="py-3 text-gray-400">{s.batch}</td>
                  <td className="py-3 text-white font-medium">{s.cgpa}</td>
                  <td className="py-3 text-gray-300">{s.applications}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.skills.slice(0, 2).map(sk => (
                        <span key={sk} className="px-2 py-0.5 rounded bg-blue-500/15 text-xs text-blue-300">{sk}</span>
                      ))}
                      {s.skills.length > 2 && <span className="text-xs text-gray-500">+{s.skills.length - 2}</span>}
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusColor[s.status]}`}>
                      {s.status.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
