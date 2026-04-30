import { motion } from 'framer-motion';
import { Users, TrendingUp, Clock, Star, Search, Filter } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const talentPool = [
  { skill: 'React', count: 45 },
  { skill: 'Python', count: 38 },
  { skill: 'Java', count: 32 },
  { skill: 'Node.js', count: 28 },
  { skill: 'AWS', count: 25 },
];

const candidates = [
  {
    id: 1,
    name: 'Alex Chen',
    gpa: 3.8,
    skills: ['React', 'Python', 'AWS'],
    matchScore: 92,
    projects: 8,
    availability: 'Immediate',
    placementProb: 85
  },
  {
    id: 2,
    name: 'Sarah Kumar',
    gpa: 3.9,
    skills: ['Java', 'Spring', 'Docker'],
    matchScore: 88,
    projects: 6,
    availability: '2 weeks',
    placementProb: 78
  },
  {
    id: 3,
    name: 'Jordan Lee',
    gpa: 3.7,
    skills: ['JavaScript', 'Node.js', 'MongoDB'],
    matchScore: 85,
    projects: 10,
    availability: 'Immediate',
    placementProb: 82
  },
];

const engagementData = [
  { metric: 'Response Rate', value: 78, industry: 65 },
  { metric: 'Time to Hire', value: 82, industry: 70 },
  { metric: 'Offer Accept', value: 85, industry: 75 },
];

export function RecruiterDashboard() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Recruiter Analytics
        </h1>
        <p className="text-gray-400 mt-1">Discover top talent and optimize your hiring pipeline</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Candidates', value: '248', icon: Users, color: 'blue' },
          { label: 'Avg Response Rate', value: '78%', icon: TrendingUp, color: 'green' },
          { label: 'Avg Time to Hire', value: '12 days', icon: Clock, color: 'purple' },
          { label: 'Campus Rating', value: '4.8', icon: Star, color: 'yellow' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6"
          >
            <stat.icon className={`w-5 h-5 sm:w-6 sm:h-6 text-${stat.color}-400 mb-2 sm:mb-3`} />
            <p className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Talent Pool Distribution */}
        <div className="col-span-1 lg:col-span-8 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">Skill Distribution</h2>
          
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={talentPool}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="skill" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px'
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Engagement Metrics */}
        <div className="col-span-1 lg:col-span-4 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Your Performance</h2>
          
          <div className="space-y-4">
            {engagementData.map((item, index) => (
              <div key={item.metric}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm text-gray-300">{item.metric}</span>
                  <span className="text-base sm:text-lg font-bold text-white">{item.value}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="relative h-full">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 1, delay: index * 0.2 }}
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                    />
                    <div
                      className="absolute top-0 h-full w-0.5 bg-orange-400"
                      style={{ left: `${item.industry}%` }}
                    />
                  </div>
                </div>
                <p className="text-[10px] sm:text-xs text-gray-400 mt-1">Industry avg: {item.industry}%</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Candidates */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white">Top Matched Candidates</h2>
          <div className="flex gap-2 sm:gap-3">
            <button className="px-3 sm:px-4 py-2 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-white hover:bg-white/10">
              <Filter className="w-4 h-4" />
            </button>
            <button className="px-3 sm:px-4 py-2 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-white hover:bg-white/10">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {candidates.map((candidate, index) => (
            <motion.div
              key={candidate.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/50 cursor-pointer transition-all"
            >
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {candidate.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">{candidate.name}</h3>
                    <p className="text-xs sm:text-sm text-gray-400">GPA: {candidate.gpa} • {candidate.projects} projects</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-center">
                    <p className="text-xl sm:text-2xl font-bold text-green-400">{candidate.matchScore}%</p>
                    <p className="text-[10px] sm:text-xs text-gray-400">Match Score</p>
                  </div>
                  <button onClick={() => alert('Schedule Interview functionality coming soon!')} className="px-4 sm:px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs sm:text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 whitespace-nowrap">
                    Schedule Interview
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-4">
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map(skill => (
                    <span key={skill} className="px-2 sm:px-3 py-1 rounded-lg bg-blue-500/20 text-[10px] sm:text-xs text-blue-300">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="sm:ml-auto self-start sm:self-auto px-3 py-1 rounded-full bg-green-500/20 text-[10px] sm:text-xs text-green-400 font-semibold">
                  {candidate.availability}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
