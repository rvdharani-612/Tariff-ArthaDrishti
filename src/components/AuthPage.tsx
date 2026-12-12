import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { ArthaDrishtiLogo, IndiaGateWireframe } from './VisualMotifs';

export interface AuthSessionUser {
  id: string;
  name: string;
  role: string;
  email: string;
  signedInAt: string;
}

interface StoredAuthRecord {
  id: string;
  name: string;
  role: string;
  email: string;
  password: string;
}

const AUTH_USERS_KEY = 'arthadrishti_auth_users_v1';
const AUTH_SESSION_KEY = 'arthadrishti_auth_session_v1';

const DEMO_OFFICER: StoredAuthRecord = {
  id: 'USR-DEMO-01',
  name: 'Dr. S. Subramanian',
  role: 'Senior Policy Analyst · Dept. of Commerce',
  email: 'analyst@commerce.gov.in',
  password: 'artha2026',
};

function loadUsers(): StoredAuthRecord[] {
  try {
    const raw = window.localStorage.getItem(AUTH_USERS_KEY);
    if (!raw) return [DEMO_OFFICER];
    const parsed = JSON.parse(raw) as StoredAuthRecord[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [DEMO_OFFICER];
    const hasDemo = parsed.some(
      (u) => u.email.toLowerCase() === DEMO_OFFICER.email.toLowerCase()
    );
    return hasDemo ? parsed : [DEMO_OFFICER, ...parsed];
  } catch {
    return [DEMO_OFFICER];
  }
}

function saveUsers(users: StoredAuthRecord[]) {
  try {
    window.localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadAuthSession(): AuthSessionUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSessionUser;
    return parsed?.email && parsed?.name ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(user: AuthSessionUser) {
  try {
    window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearAuthSession() {
  try {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface AuthPageProps {
  onAuthenticated: (user: AuthSessionUser) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign up fields
  const [signupName, setSignupName] = useState('');
  const [signupRole, setSignupRole] = useState('Senior Policy Analyst · Dept. of Commerce');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError(null);
    setNotice(null);
  };

  const completeAuth = (record: StoredAuthRecord) => {
    const sessionUser: AuthSessionUser = {
      id: record.id,
      name: record.name,
      role: record.role,
      email: record.email,
      signedInAt: new Date().toISOString(),
    };
    saveAuthSession(sessionUser);
    onAuthenticated(sessionUser);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const email = loginEmail.trim().toLowerCase();
    if (!email || !loginPassword) {
      setError('Please enter both your official email and password.');
      return;
    }

    const users = loadUsers();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email && u.password === loginPassword
    );

    if (!matched) {
      setError('Invalid credentials. Check your email/password or use the demo officer sign-in.');
      return;
    }

    completeAuth(matched);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const name = signupName.trim();
    const role = signupRole.trim() || 'Policy Analyst';
    const email = signupEmail.trim().toLowerCase();

    if (!name || !email || !signupPassword || !signupConfirm) {
      setError('Please complete all required officer registration fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (signupPassword !== signupConfirm) {
      setError('Passwords do not match.');
      return;
    }

    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      setError('An officer account with this email already exists. Please sign in instead.');
      return;
    }

    const newUser: StoredAuthRecord = {
      id: `USR-${Date.now().toString().slice(-5)}`,
      name,
      role,
      email,
      password: signupPassword,
    };

    saveUsers([newUser, ...users]);
    completeAuth(newUser);
  };

  const handleDemoLogin = () => {
    setError(null);
    setLoginEmail(DEMO_OFFICER.email);
    setLoginPassword(DEMO_OFFICER.password);
    completeAuth(DEMO_OFFICER);
  };

  return (
    <div className="min-h-screen bg-[#060a1d] text-slate-100 relative overflow-hidden flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Ambient Futuristic Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-32 w-[460px] h-[460px] rounded-full bg-violet-600/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -right-32 w-[500px] h-[500px] rounded-full bg-sky-500/15 blur-[130px]"
      />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Institutional Context Panel */}
        <section className="lg:col-span-5 glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <ArthaDrishtiLogo className="w-11 h-11 shrink-0" />
              <div>
                <h1 className="font-display font-bold text-xl tracking-tight text-white">
                  Tariff-ArthaDrishti
                </h1>
                <p className="text-xs text-slate-400">
                  Smarter Tariff Decisions for a Balanced India
                </p>
              </div>
            </div>

            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0f173c] border border-indigo-400/25 text-[11px] font-medium text-sky-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Human-in-the-Loop Policy Terminal
            </div>

            <p className="mt-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sign in to access India&apos;s edible oil tariff simulator, multi-agent economic debate room, Black Swan stress tests, and audit-logged policy sign-off.
            </p>

            <div className="mt-5 space-y-2.5">
              {[
                {
                  title: 'Deterministic 6-Module Engine',
                  desc: 'Statutory CBIC duties, landed cost, farmer mandi pass-through & household CPI.',
                },
                {
                  title: '5-Agent Policy Debate',
                  desc: 'Structured synthesis balancing Farmer, Consumer, Trade, Fiscal & Self-Reliance views.',
                },
                {
                  title: 'Traceable Officer Sign-Off',
                  desc: 'Every approved, rejected, or simulated scenario is logged to your session audit trail.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-3 rounded-xl bg-[#0a1230]/85 border border-indigo-400/20"
                >
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    {item.title}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block pt-5 mt-5 border-t border-indigo-400/15">
            <IndiaGateWireframe className="w-full h-24 opacity-90" />
            <div className="text-center text-[10px] font-mono text-slate-400 mt-1">
              CBIC · CACP · Ministry of Commerce Prototype
            </div>
          </div>
        </section>

        {/* Right Login / Sign Up Card */}
        <section className="lg:col-span-7 glass-panel-highlight rounded-2xl p-6 sm:p-8 flex flex-col justify-center">
          {/* Mode Tabs */}
          <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                {mode === 'login' ? 'Officer Sign In' : 'Create Officer Account'}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {mode === 'login'
                  ? 'Authenticate to enter the Tariff-ArthaDrishti Policy Workspace.'
                  : 'Register your officer profile for Human-in-the-Loop audit logging.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Authentication mode"
              className="inline-flex p-1 rounded-xl bg-[#0a1230] border border-indigo-400/25"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-violet-600/95 via-indigo-600/90 to-sky-600/80 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-violet-600/95 via-indigo-600/90 to-sky-600/80 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-400/35 text-xs text-rose-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-xs text-emerald-200 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Official Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="analyst@commerce.gov.in"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl cta-gradient text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to Policy Terminal</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-3 border-t border-indigo-400/20 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    Demo credentials:{' '}
                    <span className="font-mono text-sky-300">analyst@commerce.gov.in</span> /{' '}
                    <span className="font-mono text-sky-300">artha2026</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="px-3 py-1.5 rounded-lg bg-[#0f173c] hover:bg-indigo-500/25 border border-indigo-400/30 text-xs font-medium text-sky-200 transition-colors cursor-pointer shrink-0"
                  >
                    Quick Demo Sign-In
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Officer Name
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Dr. A. Deshmukh"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-role" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Department / Designation
                  </label>
                  <div className="relative">
                    <Building2
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-role"
                      type="text"
                      value={signupRole}
                      onChange={(e) => setSignupRole(e.target.value)}
                      placeholder="Senior Policy Analyst · Dept. of Commerce"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Official Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="officer@commerce.gov.in"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signup-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={signupConfirm}
                      onChange={(e) => setSignupConfirm(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl cta-gradient text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-all mt-1"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account &amp; Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <p className="mt-5 text-[11px] text-slate-400 leading-relaxed">
            Session note: Accounts and session state are stored locally in your browser (<span className="font-mono text-slate-300">localStorage</span>) for prototype demonstration.
          </p>
        </section>
      </div>
    </div>
  );
};
