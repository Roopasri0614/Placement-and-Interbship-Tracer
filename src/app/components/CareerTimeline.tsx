import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Award, Building, Calendar, DollarSign } from 'lucide-react';

const alumniPaths = [
  {
    id: 1,
    name: 'Sarah Chen',
    gpa: 3.8,
    startingSkills: ['React', 'Python', 'SQL'],
    timeline: [
      { year: 0, company: 'Microsoft', role: 'SDE I', salary: 120000, achievements: 'Shipped 3 features', logo: '🟦' },
      { year: 1, company: 'Microsoft', role: 'SDE I', salary: 130000, achievements: 'Team lead on project', logo: '🟦' },
      { year: 2, company: 'Google', role: 'SDE II', salary: 180000, achievements: 'Promoted early', logo: '🔵' },
      { year: 3, company: 'Google', role: 'SDE II', salary: 200000, achievements: 'Led 5-person team', logo: '🔵' },
      { year: 4, company: 'Meta', role: 'Senior Engineer', salary: 280000, achievements: 'Principal contributor', logo: '🔷' },
      { year: 5, company: 'Meta', role: 'Staff Engineer', salary: 350000, achievements: 'Tech lead', logo: '🔷' },
    ],
  },
  {
    id: 2,
    name: 'Alex Kumar',
    gpa: 3.6,
    startingSkills: ['JavaScript', 'Node.js', 'MongoDB'],
    timeline: [
      { year: 0, company: 'Startup', role: 'Full Stack Dev', salary: 90000, achievements: 'Built MVP', logo: '🚀' },
      { year: 1, company: 'Startup', role: 'Senior Dev', salary: 110000, achievements: 'Scaled to 1M users', logo: '🚀' },
      { year: 2, company: 'Startup', role: 'Tech Lead', salary: 140000, achievements: 'Led 3-person team', logo: '🚀' },
      { year: 3, company: 'Amazon', role: 'SDE II', salary: 190000, achievements: 'Joined AWS team', logo: '🟠' },
      { year: 4, company: 'Amazon', role: 'SDE III', salary: 250000, achievements: 'Promoted', logo: '🟠' },
      { year: 5, company: 'Stripe', role: 'Staff Engineer', salary: 320000, achievements: 'Platform architect', logo: '💜' },
    ],
  },
  {
    id: 3,
    name: 'Jordan Lee',
    gpa: 3.9,
    startingSkills: ['Python', 'ML', 'Data Science'],
    timeline: [
      { year: 0, company: 'Google', role: 'SDE I', salary: 140000, achievements: 'ML pipeline work', logo: '🔵' },
      { year: 1, company: 'Google', role: 'SDE II', salary: 170000, achievements: 'Fast promotion', logo: '🔵' },
      { year: 2, company: 'Google', role: 'SDE II', salary: 190000, achievements: 'Research publication', logo: '🔵' },
      { year: 3, company: 'OpenAI', role: 'ML Engineer', salary: 250000, achievements: 'Research team', logo: '🤖' },
      { year: 4, company: 'OpenAI', role: 'Senior ML Eng', salary: 300000, achievements: 'Model training lead', logo: '🤖' },
      { year: 5, company: 'OpenAI', role: 'Staff ML Eng', salary: 400000, achievements: 'Core team member', logo: '🤖' },
    ],
  },
];

const whatIfScenarios = [
  { gpa: 3.5, skills: 3, outcome: 'Startup → Big Tech (5 years)' },
  { gpa: 3.8, skills: 5, outcome: 'Big Tech → FAANG Senior (4 years)' },
  { gpa: 3.9, skills: 7, outcome: 'FAANG → Staff Engineer (3 years)' },
];

export function CareerTimeline() {
  const [selectedPath, setSelectedPath] = useState(0);
  const [currentYear, setCurrentYear] = useState(0);
  const [compareMode, setCompareMode] = useState(false);

  const selectedAlumni = alumniPaths[selectedPath];

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Alumni Time Machine
          </h1>
          <p className="text-gray-400 mt-1">Explore real career trajectories and plan your path</p>
        </div>

        <button
          onClick={() => setCompareMode(!compareMode)}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            compareMode
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
              : 'backdrop-blur-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white'
          }`}
        >
          {compareMode ? 'Exit Compare Mode' : 'Compare Paths'}
        </button>
      </div>

      {/* Alumni Selector */}
      <div className="grid grid-cols-3 gap-4">
        {alumniPaths.map((alumni, index) => (
          <motion.div
            key={alumni.id}
            whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedPath(index)}
            className={`cursor-pointer backdrop-blur-xl p-6 rounded-3xl transition-all ${
              selectedPath === index
                ? 'bg-gradient-to-br from-blue-500/30 to-purple-600/30 border-2 border-blue-500/50'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                {alumni.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="font-bold text-white">{alumni.name}</h3>
                <p className="text-sm text-gray-400">GPA: {alumni.gpa}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {alumni.startingSkills.map((skill) => (
                <span key={skill} className="px-2 py-0.5 rounded-full bg-blue-500/20 text-xs text-blue-300">
                  {skill}
                </span>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-gray-400">5-year journey</span>
              <span className="text-green-400 font-semibold">
                ${(alumni.timeline[alumni.timeline.length - 1].salary / 1000).toFixed(0)}K
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Timeline */}
      {!compareMode ? (
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">{selectedAlumni.name}'s Journey</h2>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              <span className="text-gray-400 text-sm">Similar starting profile to you</span>
            </div>
          </div>

          {/* Timeline Visualization */}
          <div className="relative">
            {/* Timeline Base Line */}
            <div className="absolute top-24 left-0 right-0 h-1 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-green-500/30" />

            {/* Timeline Nodes */}
            <div className="relative flex justify-between">
              {selectedAlumni.timeline.map((node, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: index * 0.15 }}
                  onMouseEnter={() => setCurrentYear(index)}
                  className="relative flex flex-col items-center group cursor-pointer"
                  style={{ width: '14%' }}
                >
                  {/* Company Card */}
                  <motion.div
                    whileHover={{ scale: 1.05, y: -10 }}
                    className={`w-full p-4 rounded-2xl mb-4 transition-all ${
                      currentYear === index
                        ? 'bg-gradient-to-br from-blue-500/30 to-purple-600/30 border-2 border-blue-500/50'
                        : 'backdrop-blur-xl bg-white/5 border border-white/10'
                    }`}
                  >
                    <div className="text-4xl mb-2 text-center">{node.logo}</div>
                    <h3 className="text-sm font-bold text-white text-center mb-1">{node.company}</h3>
                    <p className="text-xs text-gray-400 text-center mb-2">{node.role}</p>
                    
                    {/* Salary */}
                    <div className="flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-green-500/20">
                      <DollarSign className="w-3 h-3 text-green-400" />
                      <span className="text-xs font-semibold text-green-400">
                        {(node.salary / 1000).toFixed(0)}K
                      </span>
                    </div>

                    {/* Achievements - Show on hover */}
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{
                        height: currentYear === index ? 'auto' : 0,
                        opacity: currentYear === index ? 1 : 0,
                      }}
                      className="overflow-hidden mt-2"
                    >
                      <div className="pt-2 border-t border-white/10">
                        <p className="text-xs text-gray-300 flex items-start gap-1">
                          <Award className="w-3 h-3 text-yellow-400 mt-0.5 flex-shrink-0" />
                          {node.achievements}
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Timeline Node Circle */}
                  <div className={`w-8 h-8 rounded-full border-4 border-slate-950 z-10 transition-all ${
                    currentYear === index
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 scale-125'
                      : 'bg-gray-600'
                  }`} />

                  {/* Year Label */}
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-white text-center">Year {node.year}</p>
                    <div className="flex items-center gap-1 justify-center mt-1">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <p className="text-xs text-gray-400">2020 + {node.year}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Your Current Position Marker */}
          <div className="mt-8 p-4 rounded-2xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
              <p className="text-white font-semibold">You are here</p>
              <p className="text-gray-400 text-sm ml-auto">Similar starting point - GPA: 3.7, 4 skills</p>
            </div>
          </div>
        </div>
      ) : (
        /* Compare Mode - 3 Paths Side by Side */
        <div className="grid grid-cols-3 gap-4">
          {alumniPaths.map((alumni) => (
            <div key={alumni.id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold mx-auto mb-3">
                  {alumni.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h3 className="font-bold text-white">{alumni.name}</h3>
                <p className="text-sm text-gray-400">GPA: {alumni.gpa}</p>
              </div>

              <div className="space-y-3">
                {alumni.timeline.map((node, index) => (
                  <div key={index} className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{node.logo}</span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{node.company}</p>
                        <p className="text-xs text-gray-400">{node.role}</p>
                      </div>
                      <span className="text-xs font-bold text-green-400">
                        ${(node.salary / 1000).toFixed(0)}K
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* What-If Scenario Generator */}
      <div className="backdrop-blur-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10 rounded-3xl p-8">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold text-white">"What If" Scenario Generator</h2>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Input Sliders */}
          <div className="space-y-6">
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Adjust Your GPA</label>
              <input
                type="range"
                min="3.0"
                max="4.0"
                step="0.1"
                defaultValue="3.7"
                className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>3.0</span>
                <span className="text-white font-semibold">3.7</span>
                <span>4.0</span>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-300 mb-2 block">Number of Skills</label>
              <input
                type="range"
                min="1"
                max="10"
                defaultValue="5"
                className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>1</span>
                <span className="text-white font-semibold">5</span>
                <span>10</span>
              </div>
            </div>

            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-shadow">
              Generate Projection
            </button>
          </div>

          {/* Predicted Outcomes */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white mb-3">Predicted Trajectories</h3>
            {whatIfScenarios.map((scenario, index) => (
              <motion.div
                key={index}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">GPA: {scenario.gpa} • Skills: {scenario.skills}</span>
                  <Building className="w-4 h-4 text-blue-400" />
                </div>
                <p className="text-white font-semibold">{scenario.outcome}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
