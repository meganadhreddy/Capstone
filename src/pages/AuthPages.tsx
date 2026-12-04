import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { apiRequest } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { User } from '../types/index.ts';

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Weak', score, color: 'bg-rose-500' };
  if (score === 2) return { label: 'Fair', score, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Good', score, color: 'bg-[#C79A67]' };
  return { label: 'Strong', score, color: 'bg-emerald-700' };
}

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (phone.trim().length < 8) return setError('Please enter a valid phone number.');
    if (password.length < 8) return setError('Password must be at least 8 characters long.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password }),
      });
      showToast(res.message);
      navigate('/signin', { state: { email } });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF4EC] min-h-[82vh] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-md w-full p-8 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 shadow-sm">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Join HIVEN</p>
        <h1 className="font-serif-display text-3xl font-normal text-[#2A2118] mt-1">Create Your Account</h1>
        <p className="text-sm text-[#5E4E3E] mt-1.5">Save addresses, track orders, and curate your wishlist.</p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E4E3E]"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {password && (
              <div className="mt-2">
                <div className="flex gap-1 h-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`flex-1 rounded-full ${lvl <= strength.score ? strength.color : 'bg-[#2A2118]/10'}`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-[#5E4E3E] mt-1">Strength: {strength.label}</p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5E4E3E]">
          Already have an account?{' '}
          <Link to="/signin" className="text-[#2A2118] font-medium underline hover:text-[#8A5F33]">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithToken } = useAuth();
  const { showToast } = useToast();

  const initialEmail = (location.state as { email?: string } | null)?.email || '';
  const redirectTo = (location.state as { from?: string } | null)?.from || '/account';

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [forgotMode, setForgotMode] = useState(false);
  const [resetStep, setResetStep] = useState<'email' | 'code'>('email');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe }),
      });
      loginWithToken(res.token, res.user);
      showToast(`Welcome back, ${res.user.name}`);
      navigate(res.user.role === 'admin' && redirectTo === '/account' ? '/admin' : redirectTo);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      showToast(res.message, 'info');
      setResetStep('code');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, code: resetCode, newPassword }),
      });
      showToast(res.message);
      setForgotMode(false);
      setResetStep('email');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="bg-[#FAF4EC] min-h-[82vh] py-16 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-md w-full p-8 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 shadow-sm">
        <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Welcome Back</p>
        <h1 className="font-serif-display text-3xl font-normal text-[#2A2118] mt-1">
          {forgotMode ? 'Reset Password' : 'Sign In to HIVEN'}
        </h1>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>
        )}

        {!forgotMode ? (
          <>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm focus:outline-none focus:border-[#C79A67]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E4E3E]"
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-[#2A2118] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#C79A67]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setForgotMode(true)}
                  className="text-[#8A5F33] hover:text-[#2A2118] underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#5E4E3E]">
              New to HIVEN?{' '}
              <Link to="/signup" className="text-[#2A2118] font-medium underline hover:text-[#8A5F33]">
                Create an Account
              </Link>
            </p>
          </>
        ) : (
          <div className="mt-6 space-y-4">
            {resetStep === 'email' ? (
              <form onSubmit={handleForgotRequest} className="space-y-4">
                <p className="text-sm text-[#5E4E3E]">Enter your account email to request a password reset code.</p>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium cursor-pointer"
                >
                  Request Reset Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="6-digit reset code"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            )}
            <button
              type="button"
              onClick={() => setForgotMode(false)}
              className="w-full text-xs text-[#5E4E3E] underline cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
