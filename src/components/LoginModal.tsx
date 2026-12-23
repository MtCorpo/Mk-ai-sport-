import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  X,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Smartphone,
  Key,
  User,
  Scale,
  Ruler,
  Award,
  LogIn,
  Sparkles,
  LogOut,
  Trash2,
  HardDrive,
  Droplet,
  Truck,
  Zap,
  MapPin,
  CreditCard,
  Activity,
  Compass,
  Trophy,
  TrendingUp,
  Target,
  Dumbbell,
  Timer,
  HeartPulse,
  Plus,
  ChevronRight,
  Globe,
  ArrowLeft
} from 'lucide-react';
import { MkPulseEmblem } from './LoginPage';
import {
  signInWithGoogle,
  registerWithEmail,
  loginWithEmail,
  deleteUserProfile,
  getCachedAccessToken,
  initAuthListener
} from '../services/firebaseAuthService';

export const LoginModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    is2FAModalOpen,
    setIs2FAModalOpen,
    user,
    updateUser,
    completeLogin,
    signOutToLoginPage,
    openDeviceModal,
    language,
    setLanguage,
    viewport,
    authSession
  } = useApp();

  const isEN = language === 'EN';
  const isPhoneLayout = viewport.effectiveFormFactor === 'phone';
  const isCompactLandscape = viewport.isCompactLandscape;

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(user.email || 'biegacz@kropelka.pl');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(user.phone || '+48 601 234 567');
  const [name, setName] = useState(user.name || 'Aleksander Kropelka');
  const [otpCode, setOtpCode] = useState(['1', '2', '3', '4', '5', '6']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'login' | 'profile' | 'growth'>('profile');
  const [hasGoogleDriveToken, setHasGoogleDriveToken] = useState(!!getCachedAccessToken());

  // Personal Bests & Historical Growth State
  const [growthTimeframe, setGrowthTimeframe] = useState<'3m' | '6m' | '1y'>('6m');
  const [personalBests, setPersonalBests] = useState([
    { id: 'pb1', title: 'Bieg 10 km', value: '38:42 min', category: 'endurance', date: 'Lipiec 2026', delta: '-1m 15s (Rekord)', icon: '🏃' },
    { id: 'pb2', title: 'Półmaraton 21km', value: '1h 24m 10s', category: 'endurance', date: 'Czerwiec 2026', delta: '-3m 40s PR', icon: '🏅' },
    { id: 'pb3', title: 'Kolarstwo Szosa 50km', value: '1h 18m 05s', category: 'endurance', date: 'Maj 2026', delta: 'Śr. 38.4 km/h', icon: '🚴' },
    { id: 'pb4', title: 'Wyciskanie Sztangi', value: '125 kg', category: 'strength', date: 'Lipiec 2026', delta: '+10 kg PR', icon: '🏋️' },
    { id: 'pb5', title: 'Przysiad ze Sztangą', value: '160 kg', category: 'strength', date: 'Czerwiec 2026', delta: '+15 kg PR', icon: '🦵' },
    { id: 'pb6', title: 'Wydolność VO2 Max', value: '59.2 ml/kg', category: 'health', date: 'Dzisiaj', delta: 'Klasa Elita (+4.5)', icon: '🫁' }
  ]);

  // Modal / Form state for adding new Personal Best
  const [isAddPBModalOpen, setIsAddPBModalOpen] = useState(false);
  const [newPBTitle, setNewPBTitle] = useState('');
  const [newPBValue, setNewPBValue] = useState('');
  const [newPBCategory, setNewPBCategory] = useState<'endurance' | 'strength' | 'health'>('endurance');
  const [newPBDelta, setNewPBDelta] = useState('');
  const [newPBIcon, setNewPBIcon] = useState('🏆');

  const historicalGrowthData = [
    { month: 'Sty', vo2Max: 52.0, pace10k: 4.25, weight: 80.5, runKm: 120, waterAvg: 2.8, benchKg: 110 },
    { month: 'Lut', vo2Max: 53.2, pace10k: 4.18, weight: 79.8, runKm: 145, waterAvg: 3.0, benchKg: 112 },
    { month: 'Mar', vo2Max: 54.8, pace10k: 4.10, weight: 78.5, runKm: 170, waterAvg: 3.2, benchKg: 115 },
    { month: 'Kwi', vo2Max: 56.1, pace10k: 4.02, weight: 77.8, runKm: 195, waterAvg: 3.4, benchKg: 118 },
    { month: 'Maj', vo2Max: 57.4, pace10k: 3.56, weight: 77.0, runKm: 210, waterAvg: 3.6, benchKg: 122 },
    { month: 'Cze', vo2Max: 58.2, pace10k: 3.53, weight: 76.4, runKm: 230, waterAvg: 3.7, benchKg: 124 },
    { month: 'Lip', vo2Max: 59.2, pace10k: 3.52, weight: 76.0, runKm: 250, waterAvg: 3.8, benchKg: 125 }
  ];

  const handleAddPersonalBest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPBTitle.trim() || !newPBValue.trim()) return;
    const newEntry = {
      id: 'pb_' + Date.now(),
      title: newPBTitle.trim(),
      value: newPBValue.trim(),
      category: newPBCategory,
      date: 'Sierpień 2026',
      delta: newPBDelta.trim() || 'Nowy Rekord!',
      icon: newPBIcon || '🏆'
    };
    setPersonalBests([newEntry, ...personalBests]);
    setNewPBTitle('');
    setNewPBValue('');
    setNewPBDelta('');
    setIsAddPBModalOpen(false);
  };

  // Form profile state
  const [age, setAge] = useState(user.age || 28);
  const [heightCm, setHeightCm] = useState(user.heightCm || 182);
  const [weightKg, setWeightKg] = useState(user.weightKg || 76);
  const [fitnessGoal, setFitnessGoal] = useState(user.fitnessGoal || 'Maraton 42km < 3:30h');
  const [vo2Max, setVo2Max] = useState(58.5);
  const [dailyWaterTargetLiters, setDailyWaterTargetLiters] = useState(user.dailyWaterTargetLiters || 3.5);
  const [primarySport, setPrimarySport] = useState('Bieganie & Maraton');
  const [deliveryAddress, setDeliveryAddress] = useState('Warszawa, Park Mokotowski (Meta 10km)');
  const [preferredPayment, setPreferredPayment] = useState('BLIK Express 1-Click');

  const calculatedBMI = (weightKg / ((heightCm / 100) * (heightCm / 100))).toFixed(1);

  useEffect(() => {
    const unsubscribe = initAuthListener(
      (currentUser, token) => {
        updateUser({
          id: currentUser.uid,
          name: currentUser.displayName || name,
          email: currentUser.email || email,
          avatar: currentUser.photoURL || user.avatar
        });
        setHasGoogleDriveToken(!!token);
      },
      () => {
        setHasGoogleDriveToken(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const res = await signInWithGoogle();
      completeLogin({
        id: res.user.uid,
        name: res.user.displayName || 'Google User',
        email: res.user.email || '',
        avatar: res.user.photoURL || user.avatar,
        is2FAEnabled: true
      });
      setHasGoogleDriveToken(!!res.accessToken);
      setIsAuthModalOpen(false);
      openDeviceModal('login_prompt');
    } catch (err: any) {
      setErrorMessage(err.message || 'Błąd logowania przez Google');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!email || !password) {
      setErrorMessage('Wprowadź adres email i hasło.');
      return;
    }
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const isRegister = authMode === 'register';
      if (isRegister) {
        const firebaseUser = await registerWithEmail(email, password, name);
        completeLogin({
          id: firebaseUser.uid,
          name: name,
          email: email
        });
      } else {
        const firebaseUser = await loginWithEmail(email, password);
        completeLogin({
          id: firebaseUser.uid,
          name: firebaseUser.displayName || name,
          email: firebaseUser.email || email
        });
      }
      setIsAuthModalOpen(false);
      openDeviceModal(isRegister ? 'registration_pairing' : 'login_prompt');
    } catch (err: any) {
      setErrorMessage(err.message || 'Niepoprawne dane logowania');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialProviderLogin = (providerName: string) => {
    completeLogin({
      name: name || `Użytkownik ${providerName}`,
      email: email || `user.${providerName.toLowerCase()}@kropelka.pl`,
      phone: phone || '+48 600 123 456',
      is2FAEnabled: true
    });
    setIsAuthModalOpen(false);
    openDeviceModal(authMode === 'register' ? 'registration_pairing' : 'login_prompt');
  };

  const handleLogout = async () => {
    setHasGoogleDriveToken(false);
    await signOutToLoginPage();
  };

  const handleDeleteAccount = async () => {
    try {
      setIsLoading(true);
      await deleteUserProfile();
      updateUser({
        id: 'guest_' + Date.now(),
        name: 'Konto Usunięte',
        email: ''
      });
      await signOutToLoginPage();
    } catch (err: any) {
      setErrorMessage(`Błąd usuwania konta: ${err.message || 'Wymagane ponowne zalogowanie'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = () => {
    updateUser({
      name,
      age,
      heightCm,
      weightKg,
      fitnessGoal,
      dailyWaterTargetLiters,
      email,
      phone
    });
    setIsAuthModalOpen(false);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) return;
    const newCode = [...otpCode];
    newCode[index] = val;
    setOtpCode(newCode);
  };

  const handleVerify2FA = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      updateUser({ is2FAEnabled: true });
      setIs2FAModalOpen(false);
    }, 600);
  };

  if (!isAuthModalOpen && !is2FAModalOpen) return null;

  return (
    <>
      {/* 2FA Verification Modal */}
      {is2FAModalOpen && (
        <div className="fixed inset-0 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-md w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#173c73]/10 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="font-extrabold text-xl text-[#0a192f] dark:text-white">Dwuskładnikowa Weryfikacja (2FA)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Wprowadź 6-cyfrowy kod z aplikacji Google Authenticator lub SMS wysłany na {phone}.
            </p>

            <div className="flex justify-center space-x-2 my-6">
              {otpCode.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(idx, e.target.value)}
                  className="w-11 h-12 text-center text-lg font-bold rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-[#0a192f] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ))}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setIs2FAModalOpen(false)}
                className="flex-1 py-3 bg-slate-100 dark:bg-[#132a4f] text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Anuluj
              </button>
              <button
                onClick={handleVerify2FA}
                disabled={isVerifying}
                className="flex-1 py-3 bg-gradient-to-r from-[#173c73] to-blue-600 text-slate-950 font-black rounded-xl text-xs hover:opacity-90 transition-opacity cursor-pointer shadow-lg shadow-[#0f2a52]/20 flex items-center justify-center"
              >
                {isVerifying ? 'Weryfikacja...' : 'Zatwierdź 2FA i Zaloguj'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Login & Profile Modal */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 z-50 animate-in fade-in overflow-y-auto overscroll-contain">
          <div
            className={`bg-white dark:bg-[#0c1e38] rounded-2xl sm:rounded-3xl w-full border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl max-h-[94dvh] overflow-y-auto ${
              activeTab === 'growth' ? 'max-w-2xl' : 'max-w-lg'
            }`}
          >
            {/* Integrated MK-FIT Start Graphic Header */}
            <div
              className={`relative overflow-hidden ${
                isCompactLandscape ? 'h-24' : isPhoneLayout ? 'h-28' : 'h-32'
              }`}
            >
              <img
                src="./assets/aistudio/1797263984771_1f329e7f.jpg"
                alt="MK-FIT.AI.STUDIO"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[50%_28%] select-none pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#081224]/45 via-[#0c1e38]/55 to-[#0c1e38]"
              />
              <div className="relative z-10 h-full px-4 sm:px-6 py-3 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAuthModalOpen(false);
                      void signOutToLoginPage();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-lg bg-[#081224]/65 hover:bg-[#081224]/85 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-amber-300" />
                    <span>{isEN ? 'Start screen' : 'Ekran startowy'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLanguage(isEN ? 'PL' : 'EN')}
                      className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-[#4f433a]/85 hover:bg-[#5f5046]/95 backdrop-blur-md border border-white/25 text-[11px] font-semibold text-white cursor-pointer transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span className={!isEN ? 'text-white font-bold' : 'text-white/65'}>PL</span>
                      <span className="text-white/40">/</span>
                      <span className={isEN ? 'text-[#FDE68A] font-bold' : 'text-white/65'}>EN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAuthModalOpen(false)}
                      aria-label={isEN ? 'Close' : 'Zamknij'}
                      className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-lg bg-[#081224]/65 hover:bg-[#081224]/90 text-white/80 hover:text-white border border-white/20 cursor-pointer transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <MkPulseEmblem className="w-11 h-8 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-white tracking-tight truncate">
                      {isEN ? 'MK-FIT Account & Athlete Profile' : 'Konto MK-FIT & Profil Sportowca'}
                    </h3>
                    <p className="text-[11px] text-amber-200/90 truncate">
                      {authSession === 'guest'
                        ? isEN
                          ? 'Guest session active · Sign in to sync progress'
                          : 'Sesja gościa · Zaloguj się, aby zapisać postępy'
                        : isEN
                        ? 'Synchronized across Mobile, Tablet & Desktop'
                        : 'Zsynchronizowano dla Smartfona, Tabletu i Desktopu'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className={isCompactLandscape ? 'p-3.5 sm:p-5' : 'p-4 sm:p-6'}>
            {/* Sub-tabs */}
            <div className="flex bg-slate-100 dark:bg-[#132a4f] p-1 rounded-2xl mb-4 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('login')}
                className={`flex-1 min-h-[40px] py-2 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'login'
                    ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isEN ? 'Account & 2FA' : 'Konto & 2FA'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`flex-1 min-h-[40px] py-2 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#0f2a52]/20'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isEN ? 'Biometrics' : 'Profil Biometria'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('growth')}
                className={`flex-1 min-h-[40px] py-2 text-[11px] font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1 ${
                  activeTab === 'growth'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>{isEN ? 'Records' : 'Rekordy & Rozwój'}</span>
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-xs font-bold mb-3">
                {errorMessage}
              </div>
            )}

            {activeTab === 'login' ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Zaloguj się kontem Google (wymagane do archiwizacji tras na Google Drive) lub skorzystaj z logowania e-mail:
                </p>

                {/* Main Google Social Login Button */}
                <button
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 bg-white dark:bg-[#132a4f] hover:bg-slate-100 dark:hover:bg-slate-700 rounded-2xl text-xs font-extrabold text-[#0a192f] dark:text-white border-2 border-blue-500/40 shadow-lg shadow-[#0f2a52]/10 transition-all cursor-pointer flex items-center justify-center space-x-3"
                >
                  <svg className="w-5 h-5" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>{isLoading ? 'Łączenie z Google...' : 'Kontynuuj z Google (Pobierz Dysk Google)'}</span>
                </button>

                {/* Other Social Quick Logins */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSocialProviderLogin('Apple ID')}
                    className="min-h-[42px] py-2.5 px-2 bg-slate-100 dark:bg-[#132a4f] hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-[11px] font-bold text-slate-800 dark:text-white border border-[#c5cfdd] dark:border-[#2b4973] cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <span> Apple ID</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialProviderLogin('Facebook')}
                    className="min-h-[42px] py-2.5 px-2 bg-slate-100 dark:bg-[#132a4f] hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-[11px] font-bold text-blue-500 border border-[#c5cfdd] dark:border-[#2b4973] cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <span>f Facebook</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialProviderLogin('X')}
                    className="min-h-[42px] py-2.5 px-2 bg-slate-100 dark:bg-[#132a4f] hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-[11px] font-bold text-slate-800 dark:text-white border border-[#c5cfdd] dark:border-[#2b4973] cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <span>𝕏 Twitter</span>
                  </button>
                </div>

                <div className="relative my-3">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#c5cfdd] dark:border-[#243b5e]"></div></div>
                  <div className="relative flex justify-center text-[10px] uppercase font-bold text-slate-400 bg-white dark:bg-[#0c1e38] px-2">
                    lub {authMode === 'login' ? 'Zaloguj się E-mailem' : 'Utwórz Nowe Konto'}
                  </div>
                </div>

                {authMode === 'register' && (
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold block mb-1">Imię i Nazwisko</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs font-bold text-[#0a192f] dark:text-white"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Email / Login</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Hasło</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-medium"
                  />
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleEmailAuth}
                    disabled={isLoading}
                    className="w-full min-h-[46px] py-3 bg-gradient-to-r from-[#C8892D] via-[#D49535] to-[#C2842A] text-white font-bold rounded-2xl text-xs hover:brightness-110 cursor-pointer shadow-lg shadow-amber-500/20 flex items-center justify-center space-x-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {authMode === 'login'
                        ? isEN
                          ? 'Sign in with Email'
                          : 'Zaloguj się E-mailem'
                        : isEN
                        ? 'Create MTC Account'
                        : 'Załóż Konto MTC'}
                    </span>
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                      className="text-blue-600 hover:underline font-bold"
                    >
                      {authMode === 'login' ? 'Nie masz konta? Zarejestruj się' : 'Masz już konto? Zaloguj się'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAuthModalOpen(false);
                        setIs2FAModalOpen(true);
                      }}
                      className="text-slate-400 hover:text-white font-semibold flex items-center space-x-1"
                    >
                      <Lock className="w-3 h-3 text-blue-400" />
                      <span>Kod SMS (2FA)</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : activeTab === 'profile' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60">
                  <div className="flex items-center space-x-3">
                    <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-blue-500/50" />
                    <div>
                      <h4 className="font-bold text-sm text-[#0a192f] dark:text-white">{user.name}</h4>
                      <p className="text-xs text-slate-500">{user.email}</p>
                      <span className="inline-flex items-center space-x-1 mt-1 text-[10px] text-emerald-500 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Konto MTC Aktywne</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <button
                      onClick={handleLogout}
                      className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-extrabold text-xs rounded-xl cursor-pointer flex items-center space-x-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Wyloguj</span>
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-500 font-extrabold text-[11px] rounded-xl cursor-pointer flex items-center space-x-1 border border-red-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Kasuj Konto</span>
                    </button>
                  </div>
                </div>

                {/* Google Drive Connection Badge */}
                <div className={`p-3 rounded-2xl border flex items-center justify-between ${
                  hasGoogleDriveToken
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}>
                  <div className="flex items-center space-x-2">
                    <HardDrive className="w-5 h-5" />
                    <div>
                      <p className="text-xs font-bold">Dysk Google Drive GPS Sync</p>
                      <p className="text-[10px] opacity-80">
                        {hasGoogleDriveToken ? 'Połączono! Trasy GPS zapisują się automatycznie na dysku.' : 'Brak połączenia. Zaloguj się przez "Zaloguj z Google".'}
                      </p>
                    </div>
                  </div>
                  {!hasGoogleDriveToken && (
                    <button
                      onClick={handleGoogleSignIn}
                      className="px-2.5 py-1 bg-amber-500 text-slate-950 text-[10px] font-black rounded-lg cursor-pointer"
                    >
                      Połącz Drive
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold">Wiek (lat)</label>
                    <input
                      type="number"
                      value={age}
                      onChange={e => setAge(Number(e.target.value))}
                      className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold">Wzrost (cm)</label>
                    <input
                      type="number"
                      value={heightCm}
                      onChange={e => setHeightCm(Number(e.target.value))}
                      className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold">Waga (kg)</label>
                    <input
                      type="number"
                      value={weightKg}
                      onChange={e => setWeightKg(Number(e.target.value))}
                      className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold"
                    />
                  </div>
                </div>

                {/* Additional Athlete Biometrics: VO2 Max & Daily Water Target */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold flex items-center space-x-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Cel VO2 Max (ml/kg/min)</span>
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={vo2Max}
                      onChange={e => setVo2Max(Number(e.target.value))}
                      className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold text-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold flex items-center space-x-1">
                      <Droplet className="w-3 h-3 text-blue-400" />
                      <span>Cel Nawodnienia (L/dzień)</span>
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={dailyWaterTargetLiters}
                      onChange={e => setDailyWaterTargetLiters(Number(e.target.value))}
                      className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold text-blue-400"
                    />
                  </div>
                </div>

                {/* Calculated BMI Badge */}
                <div className="flex items-center justify-between p-3 bg-[#173c73]/10 dark:bg-blue-400/10 rounded-2xl border border-blue-500/20">
                  <div>
                    <p className="text-xs font-bold text-[#0f2a52] dark:text-blue-400">Wyliczone BMI AI: {calculatedBMI}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Prawidłowa masa ciała dla wzrostu {heightCm} cm</p>
                  </div>
                  <Scale className="w-6 h-6 text-blue-600" />
                </div>

                {/* Primary Sport & Training Goal */}
                <div className="space-y-3 pt-1 border-t border-[#c5cfdd] dark:border-[#243b5e]">
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold block mb-1">Główna Dyscyplina Sportowa</label>
                    <select
                      value={primarySport}
                      onChange={e => setPrimarySport(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold cursor-pointer"
                    >
                      <option value="Bieganie & Maraton">🏃 Bieganie & Maraton</option>
                      <option value="Kolarstwo & Szosa">🚴 Kolarstwo & Szosa</option>
                      <option value="Triathlon (Swim-Bike-Run)">🏊‍♂️ Triathlon (Swim-Bike-Run)</option>
                      <option value="Siłownia & Fitness">🏋️‍♂️ Siłownia & Fitness</option>
                      <option value="Crossfit & Kalistenika">🤸‍♂️ Crossfit & Kalistenika</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold">Główny Cel Treningowy & Nawodnienia</label>
                    <input
                      type="text"
                      value={fitnessGoal}
                      onChange={e => setFitnessGoal(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-medium"
                    />
                  </div>
                </div>

                {/* Express Water Delivery Defaults */}
                <div className="p-3.5 bg-slate-100 dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-2.5">
                  <div className="flex items-center space-x-2 text-[#0f2a52] dark:text-blue-400 font-bold text-xs">
                    <Truck className="w-4 h-4" />
                    <span>Ustawienia Zamówień Express (15 Min)</span>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold block mb-0.5">Domyślny Adres / Meta na Trasie</label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={e => setDeliveryAddress(e.target.value)}
                        className="w-full pl-8 p-2 rounded-xl bg-white dark:bg-[#0c1e38] border border-slate-300 dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold block mb-0.5">Preferowana Szybka Płatność</label>
                    <select
                      value={preferredPayment}
                      onChange={e => setPreferredPayment(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white dark:bg-[#0c1e38] border border-slate-300 dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold cursor-pointer"
                    >
                      <option value="BLIK Express 1-Click">⚡ BLIK Express (Bez kodu)</option>
                      <option value="Apple Pay / Google Pay"> Apple Pay / Google Pay</option>
                      <option value="Karta Kredytowa / Subskrypcja">💳 Karta Kredytowa MTC</option>
                      <option value="Krypto KROP Token">🪙 Portfel $KROP Token</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="w-full min-h-[46px] py-3.5 bg-gradient-to-r from-[#173c73] to-blue-600 hover:opacity-95 text-white font-bold rounded-2xl text-xs cursor-pointer shadow-lg shadow-[#0f2a52]/20 transition-all uppercase tracking-wider flex items-center justify-center space-x-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEN ? 'Save Biometrics & Delivery' : 'Zapisz Profil Biometryczny & Dostawy'}</span>
                </button>
              </div>
            ) : (
              /* Personal Best & Growth Tab */
              <div className="space-y-5">
                {/* Header Banner & Timeframe Selector */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-[#0b203f] via-slate-800 to-[#061326] rounded-2xl border border-amber-500/30 text-white">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
                      <Trophy className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-amber-400 uppercase tracking-wider">Personal Best & Historical Growth</h4>
                      <p className="text-xs text-slate-300">Statystyki wydolnościowe, siłowe i trendy biometryczne</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 bg-[#061326]/60 p-1 rounded-xl border border-slate-700/60 self-start sm:self-auto">
                    <button
                      onClick={() => setGrowthTimeframe('3m')}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                        growthTimeframe === '3m' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      3 Miesiące
                    </button>
                    <button
                      onClick={() => setGrowthTimeframe('6m')}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                        growthTimeframe === '6m' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      6 Miesięcy
                    </button>
                    <button
                      onClick={() => setGrowthTimeframe('1y')}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                        growthTimeframe === '1y' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      1 Rok
                    </button>
                  </div>
                </div>

                {/* Key Metrics Quick Ribbon */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 bg-slate-100 dark:bg-[#132a4f]/70 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold">
                      <span>VO2 MAX PEAK</span>
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <p className="text-lg font-black text-[#0a192f] dark:text-white mt-1">59.2 <span className="text-xs font-normal text-amber-400">ml/kg</span></p>
                    <p className="text-[10px] text-emerald-500 font-bold flex items-center space-x-0.5 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>+4.5% vs styczeń</span>
                    </p>
                  </div>

                  <div className="p-3 bg-slate-100 dark:bg-[#132a4f]/70 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold">
                      <span>BIEG 10 KM PB</span>
                      <Timer className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <p className="text-lg font-black text-[#0a192f] dark:text-white mt-1">38:42 <span className="text-xs font-normal text-blue-400">min</span></p>
                    <p className="text-[10px] text-emerald-500 font-bold flex items-center space-x-0.5 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>-1m 15s w 6 m-cy</span>
                    </p>
                  </div>

                  <div className="p-3 bg-slate-100 dark:bg-[#132a4f]/70 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold">
                      <span>DYSTANS LIPCUS</span>
                      <Activity className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <p className="text-lg font-black text-[#0a192f] dark:text-white mt-1">250 <span className="text-xs font-normal text-blue-400">km</span></p>
                    <p className="text-[10px] text-emerald-500 font-bold flex items-center space-x-0.5 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>+108% planu</span>
                    </p>
                  </div>

                  <div className="p-3 bg-slate-100 dark:bg-[#132a4f]/70 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60">
                    <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold">
                      <span>WYCISKANIE PR</span>
                      <Dumbbell className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <p className="text-lg font-black text-[#0a192f] dark:text-white mt-1">125 <span className="text-xs font-normal text-blue-400">kg</span></p>
                    <p className="text-[10px] text-emerald-500 font-bold flex items-center space-x-0.5 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>+10 kg PR</span>
                    </p>
                  </div>
                </div>

                {/* Performance Trend Chart (VO2 Max & 10k Pace) */}
                <div className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-xs text-[#0a192f] dark:text-white flex items-center space-x-1.5">
                        <TrendingUp className="w-4 h-4 text-amber-400" />
                        <span>Wydolność VO2 Max vs Tempo Biegowe 10 km (min/km)</span>
                      </h5>
                      <p className="text-[10px] text-slate-400">Wzrost VO2 Max koreluje ze spadkiem czasy na km</p>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 font-bold text-[10px] rounded-full">
                      Trend Rosnący
                    </span>
                  </div>

                  <div className="h-52 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={historicalGrowthData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="vo2Gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="paceGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#173c73" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#173c73" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                        <YAxis yAxisId="left" stroke="#f59e0b" fontSize={10} domain={[50, 62]} />
                        <YAxis yAxisId="right" orientation="right" stroke="#173c73" fontSize={10} domain={[3.4, 4.5]} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#fff' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                        <Area yAxisId="left" type="monotone" dataKey="vo2Max" name="VO2 Max (ml/kg)" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#vo2Gradient)" />
                        <Line yAxisId="right" type="monotone" dataKey="pace10k" name="Tempo 10k (min/km)" stroke="#173c73" strokeWidth={2.5} dot={{ r: 4 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Training Mileage & Hydration Chart */}
                <div className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-bold text-xs text-[#0a192f] dark:text-white flex items-center space-x-1.5">
                        <Activity className="w-4 h-4 text-blue-400" />
                        <span>Miesięczny Dystans (km) vs Średnie Nawodnienie Kropelka (L/dzień)</span>
                      </h5>
                      <p className="text-[10px] text-slate-400">Regularna suplementacja płynów podnosi wydolność kilometrową</p>
                    </div>
                  </div>

                  <div className="h-44 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={historicalGrowthData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                        <YAxis yAxisId="left" stroke="#3b82f6" fontSize={10} />
                        <YAxis yAxisId="right" orientation="right" stroke="#173c73" fontSize={10} domain={[2, 4.5]} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#fff' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                        <Bar yAxisId="left" dataKey="runKm" name="Przebiegnięte KM" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                        <Line yAxisId="right" type="monotone" dataKey="waterAvg" name="Średnie Nawodnienie (L)" stroke="#173c73" strokeWidth={2} dot={{ r: 3 }} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Personal Bests Grid & Add Button */}
                <div className="space-y-3 border-t border-[#c5cfdd] dark:border-[#243b5e] pt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <h5 className="font-black text-xs text-[#0a192f] dark:text-white uppercase tracking-wider">Moje Rekordy Życiowe (PB)</h5>
                    </div>
                    <button
                      onClick={() => setIsAddPBModalOpen(true)}
                      className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-slate-950 font-extrabold text-[11px] rounded-xl cursor-pointer flex items-center space-x-1 shadow-md shadow-amber-500/20"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Dodaj Nowy Rekord</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {personalBests.map(pb => (
                      <div
                        key={pb.id}
                        className="p-3 bg-white dark:bg-[#0c1e38] rounded-2xl border border-[#c5cfdd] dark:border-[#243b5e] hover:border-amber-500/50 transition-all flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{pb.icon}</span>
                          <div>
                            <p className="text-xs font-bold text-[#0a192f] dark:text-white">{pb.title}</p>
                            <p className="text-[10px] text-slate-400">{pb.date}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-amber-500">{pb.value}</p>
                          <span className="inline-block px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[9px] font-extrabold rounded-md mt-0.5">
                            {pb.delta}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Growth Predictor Card */}
                <div className="p-4 bg-gradient-to-r from-[#0b203f]/40 via-[#0b203f]/40 to-[#0b203f] rounded-2xl border border-blue-500/30 flex items-start space-x-3">
                  <div className="p-2.5 bg-[#173c73]/20 text-blue-300 rounded-2xl border border-blue-500/30 shrink-0 mt-0.5">
                    <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                  </div>
                  <div className="space-y-1">
                    <h6 className="font-bold text-xs text-blue-300 flex items-center space-x-1">
                      <span>Prognoza AI Trenera MTC</span>
                    </h6>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      Przy obecnym przyroście VO2 Max (+1.2 ml/kg/min miesięcznie) i utrzymaniu stałego nawodnienia 3.8 L/dobę, Twój prognozowany czas w maratonie jesiennym to <strong className="text-amber-400">3h 18m 20s</strong>! Cel na 10 km sub-38:00 jest osiągalny za ok. 3 tygodnie.
                    </p>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* Modal for Adding New Personal Best */}
      {isAddPBModalOpen && (
        <div className="fixed inset-0 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-md w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#243b5e]">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base text-[#0a192f] dark:text-white">Dodaj Rekord Życiowy (PB)</h3>
              </div>
              <button
                onClick={() => setIsAddPBModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddPersonalBest} className="space-y-3">
              <div>
                <label className="text-[10px] text-slate-400 font-semibold block mb-1">Nazwa Osiągnięcia / Dystansu</label>
                <input
                  type="text"
                  placeholder="np. Bieg 5 km, Przysiad, Czas 100km Szosa"
                  value={newPBTitle}
                  onChange={e => setNewPBTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Wynik / Czas / Ciężar</label>
                  <input
                    type="text"
                    placeholder="np. 18:45 min lub 140 kg"
                    value={newPBValue}
                    onChange={e => setNewPBValue(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold text-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Kategoria</label>
                  <select
                    value={newPBCategory}
                    onChange={e => setNewPBCategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold cursor-pointer"
                  >
                    <option value="endurance">🏃 Wytrzymałość</option>
                    <option value="strength">🏋️ Siła</option>
                    <option value="health">🫁 Biometria / Zdrowie</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Postęp / Delta (opcjonalnie)</label>
                  <input
                    type="text"
                    placeholder="np. -45s w 2 mies."
                    value={newPBDelta}
                    onChange={e => setNewPBDelta(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-semibold block mb-1">Ikona</label>
                  <select
                    value={newPBIcon}
                    onChange={e => setNewPBIcon(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold cursor-pointer"
                  >
                    <option value="🏃">🏃 Biegacz</option>
                    <option value="🚴">🚴 Kolarz</option>
                    <option value="🏋️">🏋️ Sztanga</option>
                    <option value="🏅">🏅 Medal</option>
                    <option value="🫁">🫁 Płuca</option>
                    <option value="🏆">🏆 Puchar</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddPBModalOpen(false)}
                  className="flex-1 py-3 bg-slate-200 dark:bg-[#132a4f] text-slate-800 dark:text-white font-bold rounded-xl text-xs hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black rounded-xl text-xs hover:opacity-95 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  Zapisz Rekord
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};


