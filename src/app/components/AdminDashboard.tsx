import { motion } from 'framer-motion';
import { TrendingUp, Users, AlertTriangle, Building, FileText, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const placementTrend = [
  { month: 'Jan', current: 45, previous: 38 },
  { month: 'Feb', current: 52, previous: 42 },
  { month: 'Mar', current: 58, previous: 48 },
  { month: 'Apr', current: 65, previous: 55 },
  { month: 'May', current: 72, previous: 62 },
  { month: 'Jun', current: 78, previous: 68 },
];

const atRiskStudents = [
  { name: 'Student A', gpa: 3.2, applications: 2, prob: 42, risk: 'high', suggestion: 'Resume workshop + mock interviews' },
  { name: 'Student B', gpa: 3.5, applications: 0, prob: 35, risk: 'high', suggestion: 'Application assistance + company matching' },
  { name: 'Student C', gpa: 3.4, applications: 3, prob: 58, risk: 'medium', suggestion: 'Interview prep + skill development' },
];

const companyHealth = [
  { company: 'Google', hiring: 12, response: 85, satisfaction: 4.8, health: 'excellent' },
  { company: 'Meta', hiring: 8, response: 78, satisfaction: 4.5, health: 'good' },
  { company: 'Amazon', hiring: 15, response: 92, satisfaction: 4.6, health: 'excellent' },
  { company: 'Microsoft', hiring: 10, response: 88, satisfaction: 4.7, health: 'excellent' },
  { company: 'Startup XYZ', hiring: 2, response: 45, satisfaction: 3.8, health: 'poor' },
];

export function AdminDashboard() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Predictive Admin Dashboard
        </h1>
        <p className="text-gray-400 mt-1">Monitor placement health and identify intervention opportunities</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Predicted Placement %', value: '78%', change: '+5%', icon: Target, color: 'green' },
          { label: 'Total Students', value: '248', change: '+12', icon: Users, color: 'blue' },
          { label: 'At-Risk Students', value: '23', change: '-3', icon: AlertTriangle, color: 'orange' },
          { label: 'Active Companies', value: '45', change: '+8', icon: Building, color: 'purple' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
              <span className={`text-sm font-semibold ${stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-xs sm:text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Placement Trend Predictor */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Placement Percentage Predictor</h2>
            <p className="text-sm text-gray-400 mt-1">Comparing current year vs previous year with confidence intervals</p>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-gray-400">Current Year</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-sm text-gray-400">Previous Year</span>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={placementTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px'
              }}
            />
            <Line type="monotone" dataKey="current" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} />
            <Line type="monotone" dataKey="previous" stroke="#a855f7" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#a855f7', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
            <p className="text-sm text-gray-400 mb-1">Projected Final %</p>
            <p className="text-2xl font-bold text-green-400">85-92%</p>
            <p className="text-xs text-gray-500 mt-1">95% confidence interval</p>
          </div>
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <p className="text-sm text-gray-400 mb-1">vs Previous Year</p>
            <p className="text-2xl font-bold text-blue-400">+10%</p>
            <p className="text-xs text-gray-500 mt-1">Improvement</p>
          </div>
          <div className="p-4 rounded-xl bg-green-500/10 border border-purple-500/20">
            <p className="text-sm text-gray-400 mb-1">Time to Target</p>
            <p className="text-2xl font-bold text-purple-400">2 months</p>
            <p className="text-xs text-gray-500 mt-1">Estimated</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* At-Risk Student Identification */}
        <div className="col-span-1 lg:col-span-7 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400" />
            <h2 className="text-xl sm:text-2xl font-bold text-white">At-Risk Students</h2>
          </div>

          <div className="space-y-4">
            {atRiskStudents.map((student, index) => (
              <motion.div
                key={student.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {student.name.split(' ')[1]}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm sm:text-base">{student.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-400">GPA: {student.gpa} • {student.applications} apps</p>
                    </div>
                  </div>

                  <div className={`px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold self-start sm:self-auto ${
                    student.risk === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'
                  }`}>
                    {student.risk.toUpperCase()} RISK
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] sm:text-xs text-gray-400">Placement Probability</span>
                      <span className="text-xs sm:text-sm font-bold text-white">{student.prob}%</span>
                    </div>
                    <div className="h-1.5 sm:h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          student.prob < 50 ? 'bg-red-500' : 'bg-orange-500'
                        }`}
                        style={{ width: `${student.prob}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <p className="text-[10px] sm:text-xs text-gray-400 mb-1">AI Suggested Intervention:</p>
                  <p className="text-xs sm:text-sm text-white">{student.suggestion}</p>
                </div>

                <button className="w-full mt-3 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white text-[10px] sm:text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-shadow">
                  Schedule Intervention
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Company Relationship Health */}
        <div className="col-span-1 lg:col-span-5 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <Building className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Company Health</h2>
          </div>

          <div className="space-y-3">
            {companyHealth.map((company, index) => (
              <motion.div
                key={company.company}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-white">{company.company}</h3>
                  <div className={`w-3 h-3 rounded-full ${
                    company.health === 'excellent' ? 'bg-green-500' :
                    company.health === 'good' ? 'bg-blue-500' :
                    'bg-red-500'
                  }`} />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-gray-400">Hiring</p>
                    <p className="font-semibold text-white">{company.hiring}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Response</p>
                    <p className="font-semibold text-white">{company.response}%</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Rating</p>
                    <p className="font-semibold text-white">{company.satisfaction}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <button className="w-full mt-4 py-3 rounded-xl backdrop-blur-xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-colors">
            View All Companies
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 text-left hover:border-blue-500/50 transition-all"
        >
          <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400 mb-2 sm:mb-3" />
          <h3 className="font-bold text-white mb-1 text-sm sm:text-base">Generate Report</h3>
          <p className="text-xs sm:text-sm text-gray-400">Create placement analytics report</p>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10 text-left hover:border-purple-500/50 transition-all"
        >
          <Users className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400 mb-2 sm:mb-3" />
          <h3 className="font-bold text-white mb-1 text-sm sm:text-base">Batch Intervention</h3>
          <p className="text-xs sm:text-sm text-gray-400">Schedule group workshops</p>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-white/10 text-left hover:border-green-500/50 transition-all"
        >
          <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-green-400 mb-2 sm:mb-3" />
          <h3 className="font-bold text-white mb-1 text-sm sm:text-base">Forecast Analysis</h3>
          <p className="text-xs sm:text-sm text-gray-400">View detailed predictions</p>
        </motion.button>
      </div>
    </div>
  );
}
