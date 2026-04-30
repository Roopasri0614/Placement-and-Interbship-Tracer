import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Dna, Mail, Lock, User, Briefcase, Shield, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const roles = [
  { value: 'student', label: 'Student', icon: User, color: 'blue' },
  { value: 'recruiter', label: 'Recruiter', icon: Briefcase, color: 'purple' },
  { value: 'admin', label: 'Admin', icon: Shield, color: 'green' },
] as const;

type View = 'login' | 'register' | 'forgot';

export function Login() {
  const [view, setView] = useState<View>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'student' | 'recruiter' | 'admin'>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setNewPassword('');
    setError('');
    setSuccess('');
    setShowPassword(false);
  };

  const switchView = (v: View) => {
    resetForm();
    setView(v);
  };

  // LOGIN
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password, selectedRole);
      if (selectedRole === 'student') navigate('/');
      else if (selectedRole === 'recruiter') navigate('/recruiter');
      else navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
   
  // REGISTER
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await register(email, password, selectedRole);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => switchView('login'), 1500);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // FORGOT PASSWORD
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      const { forgotPassword } = await import('../lib/api');
      await forgotPassword(email, newPassword);
      setSuccess('Password reset! Redirecting to login...');
      setTimeout(() => switchView('login'), 1500);
    } catch (err: any) {
      setError(err.message || 'Reset failed. Check your email and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = (role: typeof selectedRole) => {
    setSelectedRole(role);
    setEmail(`${role}@demo.com`);
    setPassword('demo123');
  };

  const titles = {
    login: { heading: 'Welcome Back', sub: 'Sign in to continue your journey' },
    register: { heading: 'Create Account', sub: 'Join InternshipTracer today' },
    forgot: { heading: 'Reset Password', sub: 'Enter your email and a new password' },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-purple-950 flex items-center justify-center p-8">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-blue-500/30 rounded-full"
            animate={{
              x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
              y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center lg:text-left"
        >
          <div className="flex items-center justify-center lg:justify-start gap-4 mb-8">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-purple-500/50">
              <Dna className="w-12 h-12 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                InternshipTracer
              </h1>
              <p className="text-gray-400 text-sm mt-1">Intelligent Career Management</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold text-white mb-4">Your Future Starts Here</h2>
          <p className="text-xl text-gray-300 mb-8">Platform for internships and placements</p>

          <div className="space-y-4">
            {[
              { icon: '🎯', text: 'Match Scores' },
              { icon: '📊', text: 'Real-time Analytics' },
              { icon: '🤝', text: 'Community Insights' },
              { icon: '💼', text: 'Smart Negotiations' },
            ].map((feature, index) => (
              <motion.div
                key={feature.text}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-xl">
                  {feature.icon}
                </div>
                <span className="text-gray-300">{feature.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Side - Form Panel */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <h3 className="text-3xl font-bold text-white mb-1">{titles[view].heading}</h3>
              <p className="text-gray-400 mb-6">{titles[view].sub}</p>

              {/* Role Selection — shown for login & register */}
              {view !== 'forgot' && (
                <div className="mb-6">
                  <label className="text-sm text-gray-300 mb-3 block">Select Your Role</label>
                  <div className="grid grid-cols-3 gap-3">
                    {roles.map((role) => (
                      <motion.button
                        key={role.value}
                        type="button"
                        onClick={() => setSelectedRole(role.value)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`p-4 rounded-xl transition-all ${
                          selectedRole === role.value
                            ? `bg-${role.color}-500/30 border-2 border-${role.color}-500`
                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <role.icon className={`w-6 h-6 mx-auto mb-2 ${
                          selectedRole === role.value ? `text-${role.color}-400` : 'text-gray-400'
                        }`} />
                        <span className={`text-sm font-semibold ${
                          selectedRole === role.value ? 'text-white' : 'text-gray-400'
                        }`}>
                          {role.label}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── LOGIN FORM ── */}
              {view === 'login' && (
                <form onSubmit={handleLogin} className="space-y-5">
                  <EmailField email={email} setEmail={setEmail} />
                  <PasswordField
                    label="Password"
                    value={password}
                    onChange={setPassword}
                    show={showPassword}
                    toggle={() => setShowPassword(!showPassword)}
                  />
                  <ErrorSuccess error={error} success={success} />
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded bg-white/5 border-white/10" />
                      <span className="text-gray-300">Remember me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => switchView('forgot')}
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <SubmitButton isLoading={isLoading} label="Sign In" loadingLabel="Signing in..." />
                </form>
              )}

              {/* ── REGISTER FORM ── */}
              {view === 'register' && (
                <form onSubmit={handleRegister} className="space-y-5">
                  <EmailField email={email} setEmail={setEmail} />
                  <PasswordField
                    label="Password"
                    value={password}
                    onChange={setPassword}
                    show={showPassword}
                    toggle={() => setShowPassword(!showPassword)}
                  />
                  <PasswordField
                    label="Confirm Password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    show={showPassword}
                    toggle={() => setShowPassword(!showPassword)}
                  />
                  <ErrorSuccess error={error} success={success} />
                  <SubmitButton isLoading={isLoading} label="Create Account" loadingLabel="Creating..." />
                </form>
              )}

              {/* ── FORGOT PASSWORD FORM ── */}
              {view === 'forgot' && (
                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <EmailField email={email} setEmail={setEmail} />
                  <PasswordField
                    label="New Password"
                    value={newPassword}
                    onChange={setNewPassword}
                    show={showPassword}
                    toggle={() => setShowPassword(!showPassword)}
                  />
                  <ErrorSuccess error={error} success={success} />
                  <SubmitButton isLoading={isLoading} label="Reset Password" loadingLabel="Resetting..." />
                </form>
              )}

              {/* Demo accounts — login only */}
              {view === 'login' && (
                <div className="mt-6 pt-6 border-t border-white/10">
                  <p className="text-sm text-gray-400 mb-3 text-center">Quick Demo Access:</p>
                  <div className="grid grid-cols-3 gap-2">
                    {roles.map((role) => (
                      <button
                        key={role.value}
                        type="button"
                        onClick={() => fillDemoCredentials(role.value)}
                        className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-gray-300 hover:text-white transition-all"
                      >
                        Demo {role.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom nav links */}
              <div className="mt-6 text-center text-sm text-gray-400">
                {view === 'login' && (
                  <>
                    Don't have an account?{' '}
                    <button
                      onClick={() => switchView('register')}
                      className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                    >
                      Sign Up
                    </button>
                  </>
                )}
                {view === 'register' && (
                  <>
                    Already have an account?{' '}
                    <button
                      onClick={() => switchView('login')}
                      className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                    >
                      Sign In
                    </button>
                  </>
                )}
                {view === 'forgot' && (
                  <>
                    Remembered it?{' '}
                    <button
                      onClick={() => switchView('login')}
                      className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                    >
                      Back to Sign In
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
const DOTS = Array.from({ length: 20 }, () => ({
  x1: Math.random() * 1920, x2: Math.random() * 1920,
  y1: Math.random() * 1080, y2: Math.random() * 1080,
  duration: Math.random() * 10 + 10,
}));

// ── Shared sub-components ──

function EmailField({ email, setEmail }: { email: string; setEmail: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm text-gray-300 mb-2 block">Email Address</label>
      <div className="relative">
        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your.email@university.edu"
          required
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  show,
  toggle,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  toggle: () => void;
}) {
  return (
    <div>
      <label className="text-sm text-gray-300 mb-2 block">{label}</label>
      <div className="relative">
        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter your password"
          required
          className="w-full pl-12 pr-12 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
        <button
          type="button"
          onClick={toggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
        >
          {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}

function ErrorSuccess({ error, success }: { error: string; success: string }) {
  if (!error && !success) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-3 rounded-xl text-sm border ${
        error
          ? 'bg-red-500/20 border-red-500/30 text-red-400'
          : 'bg-green-500/20 border-green-500/30 text-green-400'
      }`}
    >
      {error || success}
    </motion.div>
  );
}

function SubmitButton({
  isLoading,
  label,
  loadingLabel,
}: {
  isLoading: boolean;
  label: string;
  loadingLabel: string;
}) {
  return (
    <motion.button
      type="submit"
      disabled={isLoading}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span>{loadingLabel}</span>
        </div>
      ) : (
        label
      )}
    </motion.button>
  );
}
