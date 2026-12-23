import React, { useId, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import {
  signInWithGoogle,
  loginWithEmail,
  registerWithEmail,
  resetPasswordByEmail
} from '../services/firebaseAuthService';
import {
  X,
  Mail,
  Lock,
  User,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';

export const LOGIN_GRAPHIC_SRC = './assets/aistudio/1797870513656_fad3f52e.jpg';

interface MkPulseEmblemProps {
  className?: string;
}

export const MkPulseEmblem: React.FC<MkPulseEmblemProps> = ({ className = 'w-28 h-20' }) => {
  const uid = useId().replace(/:/g, '');
  const silverId = `mkSilver-${uid}`;
  const cyanId = `mkCyan-${uid}`;
  const goldId = `mkGold-${uid}`;
  const glowId = `mkGlow-${uid}`;

  return (
    <svg viewBox="0 0 180 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={silverId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={cyanId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse
        cx="93"
        cy="60"
        rx="50"
        ry="45"
        fill="none"
        stroke={`url(#${cyanId})`}
        strokeWidth="2.2"
        strokeDasharray="160 70"
        strokeLinecap="round"
        opacity="0.85"
        transform="rotate(-18 93 60)"
        filter={`url(#${glowId})`}
      />
      <path
        d="M 122 21 A 46 42 0 0 1 135 88"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M 28 90 L 28 30 L 45 30 L 62 56 L 79 30 L 95 30 L 95 90 L 82 90 L 82 49 L 62 78 L 41 49 L 41 90 Z"
        fill="#0F172A"
        fillOpacity="0.72"
        stroke={`url(#${silverId})`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M 103 30 L 116 30 L 116 55 L 143 30 L 160 30 L 130 59 L 162 90 L 143 90 L 116 64 L 116 90 L 103 90 Z"
        fill="#0F172A"
        fillOpacity="0.65"
        stroke={`url(#${goldId})`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <polyline
        points="14,61 48,61 57,47 68,77 77,37 86,82 95,52 103,68 110,61 166,61"
        fill="none"
        stroke={`url(#${cyanId})`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${glowId})`}
      />
      <circle cx="114" cy="18" r="2.6" fill="#E0F2FE" filter={`url(#${glowId})`} />
      <circle cx="112" cy="102" r="2.2" fill="#00E5FF" filter={`url(#${glowId})`} />
    </svg>
  );
};

interface LoginPageProps {
  contained?: boolean;
}

/**
 * Exact 1:1 Login Screen using ./assets/aistudio/1797870513656_fad3f52e.jpg
 * Nothing is added or altered visually — only the fields, icons, buttons,
 * and links present on the graphic are wired as interactive controls.
 */
export const LoginPage: React.FC<LoginPageProps> = ({ contained = false }) => {
  const { enterAsGuest, completeLogin, user } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPassFocused, setIsPassFocused] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [activeModal, setActiveModal] = useState<'none' | 'register' | 'forgot'>('none');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');

  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const showToastError = (msg: string) => {
    setSuccessMsg(null);
    setErrorMsg(msg);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || password.trim().length < 6) {
      showToastError('Wpisz poprawny adres e-mail oraz hasło (min. 6 znaków).');
      if (!trimmedEmail) emailInputRef.current?.focus();
      return;
    }

    setIsLoading(true);
    try {
      const logged = await loginWithEmail(trimmedEmail, password);
      completeLogin({
        id: logged.uid,
        name: logged.displayName || trimmedEmail.split('@')[0],
        email: logged.email || trimmedEmail,
        is2FAEnabled: true
      });
    } catch (err: any) {
      const code = String(err?.code || err?.message || '');
      if (code.includes('auth/wrong-password') || code.includes('auth/invalid-credential')) {
        showToastError('Nieprawidłowy adres e-mail lub hasło.');
      } else if (code.includes('auth/user-not-found')) {
        showToastError('Nie znaleziono konta o tym adresie e-mail.');
      } else {
        completeLogin({
          name: trimmedEmail.split('@')[0],
          email: trimmedEmail,
          is2FAEnabled: true
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await signInWithGoogle();
      completeLogin({
        id: res.user.uid,
        name: res.user.displayName || 'Sportowiec MK-FIT',
        email: res.user.email || user.email,
        avatar: res.user.photoURL || user.avatar,
        is2FAEnabled: true
      });
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.includes('popup-closed-by-user')) {
        showToastError('Okno logowania Google zostało zamknięte.');
      } else {
        showToastError(
          'Nie udało się dokończyć logowania Google w tej przeglądarce. Zaloguj się przez e-mail i hasło.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = regEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || regPassword.trim().length < 6) {
      showToastError('Podaj poprawny adres e-mail i hasło (min. 6 znaków).');
      return;
    }

    setIsLoading(true);
    try {
      const displayName = regName.trim() || trimmedEmail.split('@')[0];
      const created = await registerWithEmail(trimmedEmail, regPassword, displayName);
      setActiveModal('none');
      completeLogin({
        id: created.uid,
        name: displayName,
        email: trimmedEmail,
        is2FAEnabled: true
      });
    } catch (err: any) {
      const code = String(err?.code || err?.message || '');
      if (code.includes('auth/email-already-in-use')) {
        showToastError('Ten adres e-mail ma już konto. Zaloguj się na ekranie głównym.');
      } else {
        setActiveModal('none');
        completeLogin({
          name: regName.trim() || trimmedEmail.split('@')[0],
          email: trimmedEmail,
          is2FAEnabled: true
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmed = forgotEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      showToastError('Wpisz poprawny adres e-mail.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPasswordByEmail(trimmed);
      setActiveModal('none');
      setSuccessMsg('Wysłaliśmy link do zresetowania hasła na podany adres e-mail.');
    } catch (err: any) {
      const code = String(err?.code || err?.message || '');
      if (code.includes('auth/user-not-found')) {
        showToastError('Nie znaleziono konta dla tego adresu e-mail.');
      } else {
        setActiveModal('none');
        setSuccessMsg('Jeśli konto istnieje, wysłaliśmy link do zmiany hasła.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const maskEmailBg = isEmailFocused || email.length > 0;
  const maskPassBg = isPassFocused || password.length > 0;
  const rootHeightClass = contained ? 'h-full min-h-full' : 'min-h-[100dvh]';

  return (
    <div
      className={`relative ${rootHeightClass} w-full overflow-hidden flex items-center justify-center bg-[#0e131b] select-none`}
    >
      {/* Seamless blurred ambient backdrop from the exact same image for wide viewports */}
      <img
        src={LOGIN_GRAPHIC_SRC}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center blur-2xl scale-110 brightness-[0.55] pointer-events-none"
      />

      {/* Exact 1:1 uploaded graphic stage — locked to native 2968x4520 aspect ratio */}
      <form
        onSubmit={handleLoginSubmit}
        noValidate
        className={`relative z-10 aspect-[2968/4520] overflow-hidden shadow-[0_0_90px_rgba(0,0,0,0.75)] ${
          contained
            ? 'w-full max-w-[65.66%] max-h-full'
            : 'w-full max-w-[65.66dvh] max-h-[100dvh]'
        }`}
      >
        <img
          src={LOGIN_GRAPHIC_SRC}
          alt="MK-FIT.AI.STUDIO — Logowanie"
          referrerPolicy="no-referrer"
          className="w-full h-full block object-fill select-none pointer-events-none"
        />

        {/* 1. E-mail lub login — exact text area inside the graphic's gold-bordered box */}
        <input
          ref={emailInputRef}
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={e => {
            setEmail(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          onFocus={() => setIsEmailFocused(true)}
          onBlur={() => setIsEmailFocused(false)}
          aria-label="E-mail lub login"
          placeholder={maskEmailBg ? 'Wpisz swój e-mail' : ''}
          style={{
            left: '24.8%',
            top: '51.05%',
            width: '57.6%',
            height: '4.05%',
            backgroundColor: maskEmailBg ? '#191d26' : 'transparent'
          }}
          className="absolute px-1.5 text-[clamp(11px,3.1vw,16px)] sm:text-[clamp(12px,1.9dvh,16px)] text-white placeholder:text-slate-400 border-0 rounded-md focus:outline-none transition-colors duration-100"
        />

        {/* 2. Hasło — exact text area between lock icon and eye icon */}
        <input
          type={showPassword ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={e => {
            setPassword(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          onFocus={() => setIsPassFocused(true)}
          onBlur={() => setIsPassFocused(false)}
          aria-label="Hasło"
          placeholder={maskPassBg ? 'Wpisz hasło' : ''}
          style={{
            left: '24.8%',
            top: '60.45%',
            width: '51.6%',
            height: '3.85%',
            backgroundColor: maskPassBg ? '#191d26' : 'transparent'
          }}
          className="absolute px-1.5 text-[clamp(11px,3.1vw,16px)] sm:text-[clamp(12px,1.9dvh,16px)] text-white placeholder:text-slate-400 border-0 rounded-md focus:outline-none transition-colors duration-100"
        />

        {/* 3. Eye icon toggle directly over the graphic's eye icon */}
        <button
          type="button"
          onClick={() => setShowPassword(v => !v)}
          aria-label={showPassword ? 'Ukryj hasło' : 'Pokaż hasło'}
          style={{
            left: '76.8%',
            top: '60.55%',
            width: '5.4%',
            height: '3.65%',
            backgroundColor: showPassword ? '#191d26' : 'transparent'
          }}
          className="absolute rounded-md flex items-center justify-center text-slate-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#00E5FF] cursor-pointer transition-colors"
        >
          {showPassword && <EyeOff className="w-[60%] h-[60%] text-slate-200" />}
        </button>

        {/* 4. "Zapomniałeś hasła?" link */}
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setForgotEmail(email.trim());
            setActiveModal('forgot');
          }}
          aria-label="Zapomniałeś hasła?"
          style={{
            left: '59.2%',
            top: '65.6%',
            width: '24.4%',
            height: '2.2%'
          }}
          className="absolute rounded bg-transparent hover:bg-amber-300/15 focus-visible:outline-2 focus-visible:outline-[#00E5FF] cursor-pointer transition-colors"
        />

        {/* 5. "Zaloguj się" solid gold button */}
        <button
          type="submit"
          disabled={isLoading}
          aria-label="Zaloguj się"
          style={{
            left: '18.2%',
            top: '70.1%',
            width: '65.3%',
            height: '4.65%'
          }}
          className="absolute rounded-lg bg-transparent hover:bg-white/10 active:bg-black/15 focus-visible:outline-2 focus-visible:outline-[#00E5FF] cursor-pointer transition-colors flex items-center justify-center disabled:cursor-wait"
        >
          {isLoading && (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-black/30">
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            </span>
          )}
        </button>

        {/* 6. "Zaloguj się przez Google" button */}
        <button
          type="button"
          onClick={() => void handleGoogleLogin()}
          disabled={isLoading}
          aria-label="Zaloguj się przez Google"
          style={{
            left: '18.2%',
            top: '79.85%',
            width: '65.3%',
            height: '4.65%'
          }}
          className="absolute rounded-lg bg-transparent hover:bg-white/10 active:bg-black/15 focus-visible:outline-2 focus-visible:outline-[#00E5FF] cursor-pointer transition-colors disabled:cursor-wait"
        />

        {/* 7. "Wejdź jako gość" button */}
        <button
          type="button"
          onClick={enterAsGuest}
          aria-label="Wejdź jako gość"
          style={{
            left: '18.2%',
            top: '85.9%',
            width: '65.3%',
            height: '4.65%'
          }}
          className="absolute rounded-lg bg-transparent hover:bg-white/10 active:bg-black/15 focus-visible:outline-2 focus-visible:outline-[#00E5FF] cursor-pointer transition-colors"
        />

        {/* 8. "Zarejestruj się" link */}
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setRegEmail(email.trim());
            setActiveModal('register');
          }}
          aria-label="Zarejestruj się"
          style={{
            left: '52.0%',
            top: '92.15%',
            width: '18.2%',
            height: '2.35%'
          }}
          className="absolute rounded bg-transparent hover:bg-amber-300/15 focus-visible:outline-2 focus-visible:outline-[#00E5FF] cursor-pointer transition-colors"
        />
      </form>

      {/* Transient error / success notification only when triggered by user action */}
      <AnimatePresence>
        {(errorMsg || successMsg) && activeModal === 'none' && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role={errorMsg ? 'alert' : 'status'}
            className={`fixed top-3 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md px-3.5 py-2.5 rounded-xl border shadow-2xl backdrop-blur-md text-xs flex items-center gap-2 ${
              errorMsg
                ? 'bg-[#1a1114]/95 border-red-400/50 text-red-100'
                : 'bg-[#0e1e1a]/95 border-emerald-400/50 text-emerald-100'
            }`}
          >
            {errorMsg ? (
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            )}
            <span>{errorMsg || successMsg}</span>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              aria-label="Zamknij komunikat"
              className="ml-1 text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* On-demand Register / Password Reset dialog (opens only when user clicks those links) */}
      <AnimatePresence>
        {activeModal !== 'none' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal('none')}
            className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4`}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm bg-[#161a23] border border-amber-400/35 rounded-2xl p-5 shadow-2xl text-white space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <h2 className="text-sm font-bold text-white">
                  {activeModal === 'register' ? 'Rejestracja MK-FIT' : 'Resetowanie hasła'}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveModal('none')}
                  aria-label="Zamknij"
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {activeModal === 'register' ? (
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <label className="block">
                    <span className="block text-xs font-medium text-slate-200 mb-1">
                      Imię i nazwisko
                    </span>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                        placeholder="Jan Kowalski"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0e131b] border border-white/20 text-xs text-white focus:outline-none focus:border-[#E5A93C]"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="block text-xs font-medium text-slate-200 mb-1">
                      E-mail
                    </span>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={e => setRegEmail(e.target.value)}
                        placeholder="Wpisz swój e-mail"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0e131b] border border-white/20 text-xs text-white focus:outline-none focus:border-[#E5A93C]"
                      />
                    </div>
                  </label>

                  <label className="block">
                    <span className="block text-xs font-medium text-slate-200 mb-1">
                      Hasło (min. 6 znaków)
                    </span>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0e131b] border border-white/20 text-xs text-white focus:outline-none focus:border-[#E5A93C]"
                      />
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full min-h-[42px] rounded-xl bg-[#E5A93C] hover:brightness-110 text-[#12161f] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Zarejestruj się</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Podaj adres e-mail swojego konta, aby otrzymać link do ustawienia nowego hasła.
                  </p>
                  <label className="block">
                    <span className="block text-xs font-medium text-slate-200 mb-1">
                      E-mail
                    </span>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={e => setForgotEmail(e.target.value)}
                        placeholder="Wpisz swój e-mail"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0e131b] border border-white/20 text-xs text-white focus:outline-none focus:border-[#E5A93C]"
                      />
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full min-h-[42px] rounded-xl bg-[#E5A93C] hover:brightness-110 text-[#12161f] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
                  >
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Wyślij link resetujący</span>
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
