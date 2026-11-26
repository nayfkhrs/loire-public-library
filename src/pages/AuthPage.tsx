import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { t, login, register, navigate } = useLibrary();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) {
        setError(res.error ?? t.auth.errorInvalid);
        return;
      }
      navigate({ name: 'profile' });
    } else {
      const res = register(name, email, password);
      if (!res.ok) {
        setError(res.error ?? t.auth.errorEmpty);
        return;
      }
      navigate({ name: 'profile' });
    }
  };

  const fillDemo = (role: 'member' | 'admin') => {
    setMode('login');
    setError(null);
    if (role === 'member') {
      setEmail('reader@loirelibrary.org');
      setPassword('loire2026');
    } else {
      setEmail('curator@loirelibrary.org');
      setPassword('admin2026');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-6 py-16">
      <div className="bg-[#F3EFE6] border border-[#D7CEC0] rounded-xl p-8 space-y-6">
        <div className="space-y-1.5 border-b border-[#D7CEC0] pb-5">
          <p className="text-xs uppercase tracking-widest text-[#786D62]">
            Loire Public Library
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#231F1C]">
            {mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}
          </h1>
          <p className="text-sm text-[#4A4038]">
            {mode === 'login' ? t.auth.loginSubtitle : t.auth.registerSubtitle}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-[#FAF7F2] border border-[#9A3412]/40 text-xs font-medium text-[#9A3412]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-[#4A4038] mb-1.5"
              >
                {t.auth.nameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] focus:outline-2 focus:outline-[#6B442A]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#4A4038] mb-1.5"
            >
              {t.auth.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] focus:outline-2 focus:outline-[#6B442A]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[#4A4038] mb-1.5"
            >
              {t.auth.passwordLabel}
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] focus:outline-2 focus:outline-[#6B442A]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 text-sm font-medium bg-[#6B442A] text-[#FAF7F2] rounded-lg hover:bg-[#54331E] transition-colors cursor-pointer"
          >
            {mode === 'login' ? t.auth.loginButton : t.auth.registerButton}
          </button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError(null);
            }}
            className="text-xs font-medium text-[#6B442A] hover:underline cursor-pointer"
          >
            {mode === 'login' ? t.auth.switchToRegister : t.auth.switchToLogin}
          </button>
        </div>

        {/* Demo Accounts Helper */}
        <div className="pt-5 border-t border-[#D7CEC0] space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#786D62]">
            {t.auth.demoAccountsTitle}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo('member')}
              className="px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] hover:border-[#6B442A] cursor-pointer"
            >
              {t.auth.demoReaderBtn}
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#D7CEC0] rounded-lg text-[#231F1C] hover:border-[#6B442A] cursor-pointer"
            >
              {t.auth.demoAdminBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
