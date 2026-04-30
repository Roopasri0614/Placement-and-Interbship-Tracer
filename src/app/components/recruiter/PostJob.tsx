import { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Briefcase, MapPin, DollarSign, Calendar, CheckCircle } from 'lucide-react';
import { postJob } from '../../lib/api';

export function PostJob() {
  const [form, setForm] = useState({
    company: '', role: '', location: '', type: 'Full Time',
    mode: 'Onsite', stipendOrSalary: '', deadline: '',
    description: '', requirements: '', skills: '',
  });
  const [posting, setPosting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setError('');
    setSuccess('');
    try {
      await postJob({
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      setSuccess('Job posted successfully!');
      setForm({ company: '', role: '', location: '', type: 'Full Time', mode: 'Onsite', stipendOrSalary: '', deadline: '', description: '', requirements: '', skills: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to post job');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Post a New Job
        </h1>
        <p className="text-gray-400 mt-1">Create a job listing for students to apply</p>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InputField icon={<Briefcase className="w-4 h-4" />} label="Company Name" name="company" value={form.company} onChange={handleChange} placeholder="e.g. Google" required />
          <InputField icon={<Briefcase className="w-4 h-4" />} label="Job Role" name="role" value={form.role} onChange={handleChange} placeholder="e.g. Frontend Developer" required />
          <InputField icon={<MapPin className="w-4 h-4" />} label="Location" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Bangalore" required />
          <InputField icon={<DollarSign className="w-4 h-4" />} label="Stipend / Salary" name="stipendOrSalary" value={form.stipendOrSalary} onChange={handleChange} placeholder="e.g. ₹30,000/month" />

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Job Type</label>
            <select name="type" value={form.type} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors">
              <option value="Full Time">Full Time</option>
              <option value="Internship">Internship</option>
              <option value="Part Time">Part Time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-300 mb-2 block">Work Mode</label>
            <select name="mode" value={form.mode} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors">
              <option value="Onsite">Onsite</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <InputField icon={<Calendar className="w-4 h-4" />} label="Application Deadline" name="deadline" value={form.deadline} onChange={handleChange} type="date" />
          <InputField label="Required Skills (comma separated)" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, MongoDB" />
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-2 block">Job Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={4} required
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
            placeholder="Describe the role, responsibilities, and what the candidate will learn..." />
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-2 block">Requirements</label>
          <textarea name="requirements" value={form.requirements} onChange={handleChange} rows={3} required
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
            placeholder="Minimum qualifications, CGPA requirements, etc." />
        </div>

        {error && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl p-3">{error}</p>}
        {success && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-green-400 text-sm bg-green-500/10 border border-green-500/20 rounded-xl p-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> {success}
          </motion.p>
        )}

        <motion.button type="submit" disabled={posting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
          <PlusCircle className="w-5 h-5" />
          {posting ? 'Posting...' : 'Post Job'}
        </motion.button>
      </motion.form>
    </div>
  );
}

function InputField({ icon, label, name, value, onChange, placeholder, required, type = 'text' }: any) {
  return (
    <div>
      <label className="text-sm text-gray-300 mb-2 block">{label}</label>
      <div className="relative">
        {icon && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required={required}
          className={`w-full ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors`} />
      </div>
    </div>
  );
}
