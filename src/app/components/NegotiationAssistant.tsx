import { useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Mail, Sliders, Target, Award, MapPin } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const salaryData = [
  { company: 'Google', p10: 140, p50: 180, p90: 240 },
  { company: 'Meta', p10: 150, p50: 190, p90: 260 },
  { company: 'Amazon', p10: 130, p50: 170, p90: 220 },
  { company: 'Microsoft', p10: 135, p50: 175, p90: 230 },
  { company: 'Netflix', p10: 180, p50: 250, p90: 350 },
];

const negotiationExamples = [
  { 
    student: 'Similar Profile (GPA: 3.8)',
    initial: 150,
    negotiated: 175,
    increase: 16.7,
    outcome: 'success'
  },
  {
    student: 'Similar Profile (GPA: 3.7)',
    initial: 145,
    negotiated: 160,
    increase: 10.3,
    outcome: 'success'
  },
  {
    student: 'Similar Profile (GPA: 3.9)',
    initial: 160,
    negotiated: 165,
    increase: 3.1,
    outcome: 'success'
  },
];

export function NegotiationAssistant() {
  const [currentOffer, setCurrentOffer] = useState(165);
  const [selectedCompany, setSelectedCompany] = useState('Google');
  const [toneConfident, setToneConfident] = useState(50);
  const [toneFormal, setToneFormal] = useState(50);

  const companyData = salaryData.find(c => c.company === selectedCompany) || salaryData[0];
  const marketAverage = companyData.p50;
  const suggestedMin = Math.round(currentOffer * 1.1);
  const suggestedMax = Math.round(currentOffer * 1.2);
  const successProbability = currentOffer < marketAverage ? 85 : 65;

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Negotiation Assistant
        </h1>
        <p className="text-gray-400 mt-1">Data-driven insights to maximize your offer</p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Market Data Visualization */}
        <div className="col-span-8 backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Market Salary Analysis</h2>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white"
            >
              {salaryData.map(c => (
                <option key={c.company} value={c.company} className="bg-slate-900">
                  {c.company}
                </option>
              ))}
            </select>
          </div>

          {/* Salary Range Chart */}
          <div className="mb-8">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salaryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="company" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: 'white'
                  }}
                />
                <Bar dataKey="p10" fill="#3b82f6" name="10th Percentile" />
                <Bar dataKey="p50" fill="#a855f7" name="Median" />
                <Bar dataKey="p90" fill="#10b981" name="90th Percentile" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Your Offer Position */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Your Offer Position</h3>
            
            <div className="relative">
              {/* Range Bar */}
              <div className="h-12 bg-white/10 rounded-full relative overflow-hidden">
                {/* Market Range */}
                <div
                  className="absolute h-full bg-gradient-to-r from-blue-500/30 to-purple-600/30"
                  style={{
                    left: `${(companyData.p10 / companyData.p90) * 100}%`,
                    width: `${((companyData.p90 - companyData.p10) / companyData.p90) * 100}%`
                  }}
                />
                
                {/* Your Offer Marker */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2"
                  style={{ left: `${(currentOffer / companyData.p90) * 100}%` }}
                >
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-green-500 border-4 border-slate-950" />
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 rounded-full bg-green-500"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Labels */}
              <div className="flex justify-between mt-3 text-sm">
                <div>
                  <p className="text-gray-400">10th %ile</p>
                  <p className="text-white font-semibold">${companyData.p10}K</p>
                </div>
                <div className="text-center">
                  <p className="text-gray-400">Your Offer</p>
                  <p className="text-green-400 font-bold text-lg">${currentOffer}K</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400">90th %ile</p>
                  <p className="text-white font-semibold">${companyData.p90}K</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Calculator & Quick Stats */}
        <div className="col-span-4 space-y-6">
          {/* Offer Calculator */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-6 h-6 text-green-400" />
              <h3 className="text-xl font-bold text-white">Calculator</h3>
            </div>

            <div className="space-y-4">
              {/* Current Offer Input */}
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Current Offer</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={currentOffer}
                    onChange={(e) => setCurrentOffer(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-lg font-semibold"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">K</span>
                </div>
              </div>

              {/* Market Average */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-sm text-gray-400 mb-1">Market Average</p>
                <p className="text-2xl font-bold text-white">${marketAverage}K</p>
                <p className={`text-sm mt-1 ${currentOffer < marketAverage ? 'text-orange-400' : 'text-green-400'}`}>
                  {currentOffer < marketAverage 
                    ? `$${marketAverage - currentOffer}K below average`
                    : `$${currentOffer - marketAverage}K above average`
                  }
                </p>
              </div>

              {/* Suggested Range */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
                <p className="text-sm text-gray-300 mb-3">Suggested Negotiation Range</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">Minimum</p>
                    <p className="text-lg font-bold text-blue-400">${suggestedMin}K</p>
                  </div>
                  <div className="w-12 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400" />
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Target</p>
                    <p className="text-lg font-bold text-purple-400">${suggestedMax}K</p>
                  </div>
                </div>
              </div>

              {/* Success Probability */}
              <div className="text-center p-4 rounded-xl bg-white/5">
                <p className="text-sm text-gray-400 mb-2">Success Probability</p>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent"
                >
                  {successProbability}%
                </motion.div>
              </div>
            </div>
          </div>

          {/* Location Adjustments */}
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-orange-400" />
              <h3 className="text-lg font-bold text-white">Location Impact</h3>
            </div>

            <div className="space-y-3">
              {[
                { city: 'San Francisco', multiplier: 1.3, color: 'green' },
                { city: 'New York', multiplier: 1.25, color: 'green' },
                { city: 'Seattle', multiplier: 1.15, color: 'blue' },
                { city: 'Austin', multiplier: 1.0, color: 'gray' },
              ].map(loc => (
                <div key={loc.city} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <span className="text-sm text-gray-300">{loc.city}</span>
                  <span className={`text-sm font-semibold text-${loc.color}-400`}>
                    {loc.multiplier}x
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Email Template Builder */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-bold text-white">Email Template Builder</h2>
          </div>
          <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-shadow">
            Copy Template
          </button>
        </div>

        {/* Tone Sliders */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4 text-gray-400" />
              <label className="text-sm text-gray-300">Tone: Confident ↔ Polite</label>
            </div>
            <input
              type="range"
              value={toneConfident}
              onChange={(e) => setToneConfident(Number(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Confident</span>
              <span>Polite</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4 text-gray-400" />
              <label className="text-sm text-gray-300">Style: Formal ↔ Casual</label>
            </div>
            <input
              type="range"
              value={toneFormal}
              onChange={(e) => setToneFormal(Number(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Formal</span>
              <span>Casual</span>
            </div>
          </div>
        </div>

        {/* Email Preview */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10">
          <div className="space-y-4 text-gray-300">
            <p>Dear [Hiring Manager],</p>
            <p>
              Thank you for extending the offer for the [Position] role at {selectedCompany}. 
              I'm genuinely excited about the opportunity to contribute to the team.
            </p>
            <p>
              After careful consideration and research into market standards for this role and location, 
              I was hoping we could discuss the base salary component. Based on my skills, experience, 
              and the value I would bring to the team, I would like to propose a base salary in the 
              range of ${suggestedMin}K to ${suggestedMax}K.
            </p>
            <p>
              I'm confident that this adjustment would reflect the market rate for someone with my 
              background and the contributions I'm prepared to make. I'm happy to discuss this further 
              and remain very enthusiastic about joining the team.
            </p>
            <p>Thank you for your consideration.</p>
            <p>Best regards,<br />[Your Name]</p>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <Award className="w-5 h-5 text-blue-400 mb-2" />
            <p className="text-sm text-gray-300">Be specific with numbers and research</p>
          </div>
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <Award className="w-5 h-5 text-purple-400 mb-2" />
            <p className="text-sm text-gray-300">Express continued enthusiasm for the role</p>
          </div>
          <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
            <Award className="w-5 h-5 text-green-400 mb-2" />
            <p className="text-sm text-gray-300">Provide context for your ask</p>
          </div>
        </div>
      </div>

      {/* Anonymous Success Stories */}
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
        <h2 className="text-2xl font-bold text-white mb-6">Similar Student Negotiations</h2>

        <div className="grid grid-cols-3 gap-4">
          {negotiationExamples.map((example, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20"
            >
              <p className="text-sm text-gray-400 mb-3">{example.student}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-300">Initial:</span>
                  <span className="text-sm font-semibold text-white">${example.initial}K</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-300">Negotiated:</span>
                  <span className="text-sm font-semibold text-green-400">${example.negotiated}K</span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-lg font-bold text-green-400">+{example.increase}%</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
