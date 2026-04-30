import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Shield, Database, Globe, Save, CheckCircle } from 'lucide-react';

/* ── Reusable toggle component ── */
function Toggle({ checked, name, onChange }: { checked: boolean; name: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="relative flex-shrink-0">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="sr-only peer" id={`toggle-${name}`} />
      <label htmlFor={`toggle-${name}`} className="cursor-pointer">
        <div
          className="w-12 h-7 rounded-full transition-colors duration-200"
          style={{ backgroundColor: checked ? '#3b82f6' : 'rgba(255,255,255,0.15)' }}
        >
          <div
            className="w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
            style={{
              transform: `translateX(${checked ? '24px' : '4px'})`,
              marginTop: '4px',
            }}
          />
        </div>
      </label>
    </div>
  );
}

export function SystemSettings() {
  const [saved, setSaved] = useState(false);

  const [settings, setSettings] = useState({
    siteName: 'InternshipTracer',
    adminEmail: 'admin@university.edu',
    maxApplications: '10',
    autoNotify: true,
    emailAlerts: true,
    maintenanceMode: false,
    allowRegistration: true,
    minCgpa: '6.0',
    placementYear: '2024-2025',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          System Settings
        </h1>
        <p className="text-gray-400 mt-1 text-sm sm:text-base">Configure platform settings and preferences</p>
      </div>

      {/* General Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 mb-2">
          <Globe className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg sm:text-xl font-bold text-white">General Settings</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div>
            <label className="text-sm text-gray-300 mb-2 block">Platform Name</label>
            <input name="siteName" value={settings.siteName} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
          <div>
            <label className="text-sm text-gray-300 mb-2 block">Admin Email</label>
            <input name="adminEmail" value={settings.adminEmail} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
          <div>
            <label className="text-sm text-gray-300 mb-2 block">Placement Year</label>
            <input name="placementYear" value={settings.placementYear} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
          <div>
            <label className="text-sm text-gray-300 mb-2 block">Minimum CGPA for Eligibility</label>
            <input name="minCgpa" value={settings.minCgpa} onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm" />
          </div>
        </div>
      </motion.div>

      {/* Application Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg sm:text-xl font-bold text-white">Application Settings</h2>
        </div>

        <div>
          <label className="text-sm text-gray-300 mb-2 block">Max Applications per Student</label>
          <input name="maxApplications" value={settings.maxApplications} onChange={handleChange}
            className="w-full sm:max-w-xs px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm" />
        </div>
      </motion.div>

      {/* Notification Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="w-5 h-5 text-orange-400" />
          <h2 className="text-lg sm:text-xl font-bold text-white">Notifications</h2>
        </div>

        <div className="space-y-3">
          {[
            { name: 'autoNotify', label: 'Auto-notify students on status change', checked: settings.autoNotify },
            { name: 'emailAlerts', label: 'Send email alerts to admin', checked: settings.emailAlerts },
          ].map(toggle => (
            <div key={toggle.name}
              className="flex items-center justify-between gap-4 p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-all">
              <span className="text-gray-300 text-sm sm:text-base">{toggle.label}</span>
              <Toggle checked={toggle.checked} name={toggle.name} onChange={handleChange} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Access Control */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-green-400" />
          <h2 className="text-lg sm:text-xl font-bold text-white">Access Control</h2>
        </div>

        <div className="space-y-3">
          {[
            { name: 'allowRegistration', label: 'Allow new user registration', checked: settings.allowRegistration },
            { name: 'maintenanceMode', label: 'Maintenance mode (restrict access)', checked: settings.maintenanceMode },
          ].map(toggle => (
            <div key={toggle.name}
              className="flex items-center justify-between gap-4 p-3 sm:p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-all">
              <span className="text-gray-300 text-sm sm:text-base">{toggle.label}</span>
              <Toggle checked={toggle.checked} name={toggle.name} onChange={handleChange} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Save Button */}
      <motion.button onClick={handleSave} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
        className="w-full py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2 text-sm sm:text-base">
        {saved ? <><CheckCircle className="w-5 h-5" /> Settings Saved!</> : <><Save className="w-5 h-5" /> Save Settings</>}
      </motion.button>
    </div>
  );
}
