import React, { createContext, useContext, useState, useEffect } from 'react';
export type AuthSessionState = 'pending' | 'guest' | 'authenticated';

import {
  ThemeMode,
  ThemePreference,
  AppRole,
  DeviceViewMode,
  ScreenOrientationMode,
  ViewportInfo,
  UserProfile,
  CountryConfig,
  CartItem,
  Product,
  ExpressWaterItem,
  Order,
  NotificationItem,
  CryptoWalletState,
  PersistentHardwareToken,
  LiveCourierTelemetry,
  RealtimeStatusNotification
} from '../types';
import { mockCountries, mockNotifications, mockCouriers } from '../mockData';
import { useViewportLayout } from '../hooks/useViewportLayout';
import { fmtZl, recordAutomatedSettlement } from '../services/mtcOsAdapter';
import {
  expressRealtimeClient,
  RealtimeConnectionStatus
} from '../services/realtimeClient';
import {
  GAMIFICATION_POINTS_EVENT,
  getGamificationState,
  recordGamificationEvent
} from '../services/gamificationEngine';

const DEFAULT_HARDWARE_TOKENS: PersistentHardwareToken[] = [
  {
    id: 'hw_1',
    token: 'HW-TOK-BLE-965-GARMIN-0x89A2',
    deviceName: 'Garmin Forerunner 965',
    brand: 'Garmin',
    sensorType: 'watch',
    batteryLevel: 92,
    pairedAt: '2026-08-01',
    lastConnectedAt: 'Przed chwilą (BLE Auto-Pair)',
    autoConnect: true,
    status: 'connected',
    supportedMetrics: ['Heart Rate', 'VO2 Max', 'HRV', 'GPS Pace', 'SpO2']
  },
  {
    id: 'hw_2',
    token: 'HW-TOK-BLE-BOTTLE-MTC-0x44B1',
    deviceName: 'MTC Smart Hydration Bottle V2',
    brand: 'MTC Kropelka',
    sensorType: 'smart_bottle',
    batteryLevel: 88,
    pairedAt: '2026-08-02',
    lastConnectedAt: 'Przed chwilą (BLE Auto-Pair)',
    autoConnect: true,
    status: 'connected',
    supportedMetrics: ['Water Flow Rate (ml/s)', 'Hydration Level %', 'Temperature °C']
  },
  {
    id: 'hw_3',
    token: 'HW-TOK-BLE-POLAR-H10-0x77C3',
    deviceName: 'Polar H10 Chest Strap PPG/ECG',
    brand: 'Polar',
    sensorType: 'chest_strap',
    batteryLevel: 96,
    pairedAt: '2026-07-28',
    lastConnectedAt: 'Dzisiaj 08:30',
    autoConnect: true,
    status: 'connected',
    supportedMetrics: ['ECG Heart Rate', 'RR Intervals', 'Calorie Burn Rate']
  },
  {
    id: 'hw_4',
    token: 'HW-TOK-BLE-SCALE-GARMIN-0x12F8',
    deviceName: 'Garmin Index S2 Smart Scale',
    brand: 'Garmin',
    sensorType: 'scale',
    batteryLevel: 78,
    pairedAt: '2026-07-15',
    lastConnectedAt: 'Wczoraj 21:10',
    autoConnect: true,
    status: 'paired',
    supportedMetrics: ['Weight (kg)', 'Body Fat %', 'Water %', 'Skeletal Muscle']
  }
];

interface AppContextType {
  theme: ThemeMode;
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  currentCountry: CountryConfig;
  setCountry: (country: CountryConfig) => void;
  user: UserProfile;
  updateUser: (updated: Partial<UserProfile>) => void;
  activeRole: AppRole;
  setActiveRole: (role: AppRole) => void;
  deviceView: DeviceViewMode;
  setDeviceView: (mode: DeviceViewMode) => void;
  screenOrientation: ScreenOrientationMode;
  setScreenOrientation: (mode: ScreenOrientationMode) => void;
  toggleOrientation: () => void;
  resetAutoLayout: () => void;
  viewport: ViewportInfo;
  toggleFullscreen: () => Promise<void>;
  currentView: string;
  setCurrentView: (view: string) => void;
  goBack: () => void;
  canGoBack: boolean;
  viewHistory: string[];
  isTopBarVisible: boolean;
  setIsTopBarVisible: (visible: boolean) => void;
  toggleTopBar: () => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedColor?: string, selectedSize?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  orders: Order[];
  liveCouriers: LiveCourierTelemetry[];
  realtimeStatus: RealtimeConnectionStatus;
  connectedClientsCount: number;
  latestRealtimeToast: RealtimeStatusNotification | null;
  dismissRealtimeToast: () => void;
  lastGpsPurge: { orderId: string; purgedPointsCount: number; timestamp: string } | null;
  publishCourierGps: (payload: {
    courierId: string;
    lat: number;
    lng: number;
    speedKmh?: number;
    headingDeg?: number;
  }) => void;
  updateCourierStatus: (payload: {
    courierId: string;
    status: 'online' | 'busy' | 'pause' | 'offline';
    vehicle?: LiveCourierTelemetry['vehicle'];
    vehicleLabel?: string;
    name?: string;
  }) => void;
  triggerZeroTracePurge: (orderId?: string) => void;
  createExpressOrder: (
    waterItems: { item: ExpressWaterItem; quantity: number }[],
    address: string,
    paymentMethod: any,
    options?: {
      clientLat?: number;
      clientLng?: number;
      courierId?: string;
      courierName?: string;
      courierPhone?: string;
      courierVehicle?: string;
      store?: { id: string; name: string; lat: number; lng: number };
      etaMinutes?: number;
      deliveryFee?: number;
      distanceKm?: number;
    }
  ) => Order;
  createMarketplaceOrder: (paymentMethod: any, address: string) => Order;
  updateOrderStatus: (orderId: string, newStatus: Order['status'], zeroTracePurge?: boolean) => void;
  notifications: NotificationItem[];
  markNotificationAsRead: (id: string) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authSession: AuthSessionState;
  enterAsGuest: () => void;
  completeLogin: (profilePatch?: Partial<UserProfile>) => void;
  signOutToLoginPage: () => Promise<void>;
  isDeviceModalOpen: boolean;
  setIsDeviceModalOpen: (open: boolean) => void;
  deviceModalMode: 'login_prompt' | 'registration_pairing' | 'manual';
  openDeviceModal: (mode?: 'login_prompt' | 'registration_pairing' | 'manual') => void;
  closeDeviceModal: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  is2FAModalOpen: boolean;
  setIs2FAModalOpen: (open: boolean) => void;
  logWaterIntake: (amountLiters: number) => void;
  // Persistent Hardware Tokens & Auto-Pairing
  persistentHardwareTokens: PersistentHardwareToken[];
  addHardwareToken: (tokenData: Omit<PersistentHardwareToken, 'id' | 'pairedAt' | 'lastConnectedAt'>) => void;
  removeHardwareToken: (id: string) => void;
  toggleHardwareTokenAutoConnect: (id: string) => void;
  executeAutoPairScan: () => Promise<PersistentHardwareToken[]>;
  isAutoPairScanning: boolean;
  // Web3 Crypto Wallet
  cryptoWallet: CryptoWalletState;
  isWalletModalOpen: boolean;
  setIsWalletModalOpen: (open: boolean) => void;
  connectWallet: (walletType: CryptoWalletState['walletType'], network: CryptoWalletState['network']) => void;
  disconnectWallet: () => void;
  switchNetwork: (network: CryptoWalletState['network']) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themePreference, setThemePreferenceRaw] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('mtc_theme_v2') as ThemePreference | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });
  const [language, setLanguage] = useState<string>('PL');
  const [currentCountry, setCurrentCountry] = useState<CountryConfig>(mockCountries[0]); // Poland by default
  const [activeRole, setActiveRole] = useState<AppRole>('user');
  const [deviceView, setDeviceViewRaw] = useState<DeviceViewMode>('auto');
  const [screenOrientation, setScreenOrientationRaw] = useState<ScreenOrientationMode>('auto');

  const { viewport, toggleFullscreen, tryLockNativeOrientation } = useViewportLayout(
    deviceView,
    screenOrientation
  );

  const setDeviceView = (mode: DeviceViewMode) => {
    setDeviceViewRaw(mode);
    try {
      localStorage.setItem('mtc_device_view', mode);
    } catch {
      // ignore
    }
    if (mode === 'auto' || mode === 'web') {
      setScreenOrientationRaw('auto');
      try {
        localStorage.setItem('mtc_screen_orientation', 'auto');
      } catch {
        // ignore
      }
      void tryLockNativeOrientation('auto');
    }
  };

  const setScreenOrientation = (mode: ScreenOrientationMode) => {
    setScreenOrientationRaw(mode);
    try {
      localStorage.setItem('mtc_screen_orientation', mode);
    } catch {
      // ignore
    }
    void tryLockNativeOrientation(mode);
  };

  const toggleOrientation = () => {
    const next: ScreenOrientationMode =
      viewport.effectiveOrientation === 'portrait' ? 'landscape' : 'portrait';
    setScreenOrientation(next);
  };

  const resetAutoLayout = () => {
    setDeviceViewRaw('auto');
    setScreenOrientationRaw('auto');
    try {
      localStorage.setItem('mtc_device_view', 'auto');
      localStorage.setItem('mtc_screen_orientation', 'auto');
    } catch {
      // ignore
    }
    void tryLockNativeOrientation('auto');
  };

  const [currentView, setCurrentViewRaw] = useState<string>('dashboard');
  const [viewHistory, setViewHistory] = useState<string[]>([]);
  const [isTopBarVisible, setIsTopBarVisible] = useState<boolean>(true);

  const setCurrentView = (view: string) => {
    if (view === currentView) return;
    setViewHistory(prev => [...prev, currentView]);
    setCurrentViewRaw(view);
  };

  const goBack = () => {
    if (viewHistory.length > 0) {
      const prev = viewHistory[viewHistory.length - 1];
      setViewHistory(history => history.slice(0, history.length - 1));
      setCurrentViewRaw(prev);
    } else {
      setCurrentViewRaw('dashboard');
    }
  };

  const canGoBack = viewHistory.length > 0 || currentView !== 'dashboard';
  const toggleTopBar = () => setIsTopBarVisible(prev => !prev);

  const [user, setUser] = useState<UserProfile>({
    id: 'u101',
    name: 'Aleksander Kropelka',
    email: 'aleksander@mtckropelka.com',
    phone: '+48 600 111 222',
    avatar:
      "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231E88E5'/%3E%3Cstop offset='100%25' stop-color='%230A0F1D'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='128' height='128' rx='28' fill='url(%23g)'/%3E%3Ctext x='64' y='78' text-anchor='middle' font-family='sans-serif' font-weight='800' font-size='48' fill='%23F8FAFC'%3EAK%3C/text%3E%3C/svg%3E",
    country: 'Polska',
    countryCode: 'PL',
    currency: 'PLN',
    language: 'PL',
    is2FAEnabled: true,
    age: 28,
    gender: 'male',
    heightCm: 184,
    weightKg: 79,
    fitnessGoal: 'Półmaraton + Optymalne Nawodnienie AI',
    dailyWaterTargetLiters: 3.5,
    waterConsumedLiters: 2.25,
    streakDays: getGamificationState().currentStreak,
    rewardPoints: 1250,
  });

  useEffect(() => {
    const onPoints = (e: Event) => {
      const detail = (e as CustomEvent<{ pointsDelta?: number; streakDays?: number }>).detail;
      if (!detail) return;
      setUser(prev => ({
        ...prev,
        rewardPoints: prev.rewardPoints + Math.max(0, Number(detail.pointsDelta) || 0),
        streakDays:
          typeof detail.streakDays === 'number' ? detail.streakDays : prev.streakDays
      }));
    };
    window.addEventListener(GAMIFICATION_POINTS_EVENT, onPoints);
    return () => window.removeEventListener(GAMIFICATION_POINTS_EVENT, onPoints);
  }, []);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'MTC-9821',
      userId: 'u101',
      items: [],
      totalAmount: 18.50,
      currency: 'PLN',
      vatAmount: 3.45,
      shippingFee: 0,
      country: 'Polska',
      status: 'in_transit',
      deliveryAddress: {
        street: 'Aleje Jerozolimskie 42',
        city: 'Warszawa',
        country: 'Polska',
        notes: 'Dostawa do ręki w Parku'
      },
      courierId: 'mk-c1',
      courierName: 'Marek Kowalczyk',
      courierPhone: '+48 512 400 118',
      courierVehicle: 'E-Bike Cargo',
      paymentMethod: 'blik',
      createdAt: 'Aktywne',
      etaMinutes: 6,
      distanceRemainingKm: 0.9
    }
  ]);

  const [liveCouriers, setLiveCouriers] = useState<LiveCourierTelemetry[]>([]);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeConnectionStatus>('connecting');
  const [connectedClientsCount, setConnectedClientsCount] = useState<number>(1);
  const [latestRealtimeToast, setLatestRealtimeToast] = useState<RealtimeStatusNotification | null>(null);
  const [lastGpsPurge, setLastGpsPurge] = useState<{
    orderId: string;
    purgedPointsCount: number;
    timestamp: string;
  } | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const dismissRealtimeToast = () => setLatestRealtimeToast(null);

  useEffect(() => {
    let toastTimer: number | null = null;

    const unsubState = expressRealtimeClient.subscribeState(snapshot => {
      setRealtimeStatus(snapshot.status);
      setConnectedClientsCount(snapshot.connectedClients);
      if (snapshot.couriers.length > 0) {
        setLiveCouriers(snapshot.couriers);
      }
      if (snapshot.orders.length > 0) {
        setOrders(prev => {
          const map = new Map<string, Order>();
          prev.forEach(o => map.set(o.id, o));
          snapshot.orders.forEach(srv => {
            const existing = map.get(srv.id);
            map.set(srv.id, {
              ...(existing || {}),
              ...srv,
              items: srv.items && srv.items.length > 0 ? srv.items : existing?.items || []
            });
          });
          return Array.from(map.values()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        });
      }
    });

    const unsubNotifs = expressRealtimeClient.subscribeNotifications(notif => {
      setLatestRealtimeToast(notif);
      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setLatestRealtimeToast(null), 5000);

      setNotifications(prev => {
        if (prev.some(n => n.id === notif.id)) return prev;
        const nextItem: NotificationItem = {
          id: notif.id,
          title: notif.title,
          message: notif.message,
          type: 'order',
          timestamp: notif.timestamp || 'Teraz',
          read: false
        };
        return [nextItem, ...prev];
      });
    });

    const unsubPurges = expressRealtimeClient.subscribePurges(purge => {
      setLastGpsPurge(purge);
    });

    return () => {
      if (toastTimer) window.clearTimeout(toastTimer);
      unsubState();
      unsubNotifs();
      unsubPurges();
    };
  }, []);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authSession, setAuthSession] = useState<AuthSessionState>(() => {
    try {
      const saved = sessionStorage.getItem('mtc_auth_session_v1');
      if (saved === 'guest' || saved === 'authenticated') return saved;
    } catch {
      // ignore
    }
    return 'pending';
  });

  const enterAsGuest = () => {
    try {
      sessionStorage.setItem('mtc_auth_session_v1', 'guest');
    } catch {
      // ignore
    }
    setUser(prev => ({
      ...prev,
      id: prev.id.startsWith('guest_') ? prev.id : 'guest_mk_fit',
      name: language === 'EN' ? 'MK-FIT Guest' : 'Gość MK-FIT',
      email: 'guest@mk-fit.ai.studio',
      is2FAEnabled: false
    }));
    setAuthSession('guest');
  };

  const completeLogin = (profilePatch?: Partial<UserProfile>) => {
    try {
      sessionStorage.setItem('mtc_auth_session_v1', 'authenticated');
    } catch {
      // ignore
    }
    setUser(prev => ({
      ...prev,
      name: prev.name.startsWith('Gość') || prev.name === 'MK-FIT Guest' ? 'Aleksander Kropelka' : prev.name,
      email: prev.email === 'guest@mk-fit.ai.studio' ? 'aleksander@mk-fit.ai.studio' : prev.email,
      is2FAEnabled: true,
      ...profilePatch
    }));
    setAuthSession('authenticated');
  };

  const signOutToLoginPage = async () => {
    try {
      sessionStorage.removeItem('mtc_auth_session_v1');
    } catch {
      // ignore
    }
    try {
      const { logoutUser } = await import('../services/firebaseAuthService');
      await logoutUser();
    } catch {
      // ignore if firebase session wasn't active
    }
    setIsAuthModalOpen(false);
    setAuthSession('pending');
  };

  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [deviceModalMode, setDeviceModalMode] = useState<'login_prompt' | 'registration_pairing' | 'manual'>('login_prompt');

  const openDeviceModal = (mode: 'login_prompt' | 'registration_pairing' | 'manual' = 'login_prompt') => {
    setDeviceModalMode(mode);
    setIsDeviceModalOpen(true);
  };

  const closeDeviceModal = () => {
    setIsDeviceModalOpen(false);
  };

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

  // Persistent Hardware Tokens State
  const [persistentHardwareTokens, setPersistentHardwareTokens] = useState<PersistentHardwareToken[]>(() => {
    try {
      const saved = localStorage.getItem('mtc_persistent_hardware_tokens');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_HARDWARE_TOKENS;
  });

  const [isAutoPairScanning, setIsAutoPairScanning] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('mtc_persistent_hardware_tokens', JSON.stringify(persistentHardwareTokens));
    } catch (e) {
      console.error(e);
    }
  }, [persistentHardwareTokens]);

  const addHardwareToken = (tokenData: Omit<PersistentHardwareToken, 'id' | 'pairedAt' | 'lastConnectedAt'>) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newToken: PersistentHardwareToken = {
      ...tokenData,
      id: 'hw_' + Date.now(),
      pairedAt: todayStr,
      lastConnectedAt: 'Przed chwilą (BLE Auto-Pair)'
    };
    setPersistentHardwareTokens(prev => [newToken, ...prev]);
  };

  const removeHardwareToken = (id: string) => {
    setPersistentHardwareTokens(prev => prev.filter(t => t.id !== id));
  };

  const toggleHardwareTokenAutoConnect = (id: string) => {
    setPersistentHardwareTokens(prev =>
      prev.map(t => (t.id === id ? { ...t, autoConnect: !t.autoConnect } : t))
    );
  };

  const executeAutoPairScan = async (): Promise<PersistentHardwareToken[]> => {
    setIsAutoPairScanning(true);
    return new Promise(resolve => {
      setTimeout(() => {
        setIsAutoPairScanning(false);
        setPersistentHardwareTokens(prev =>
          prev.map(t => (t.autoConnect ? { ...t, status: 'connected', lastConnectedAt: 'Przed chwilą (BLE Auto-Pair)' } : t))
        );
        resolve(persistentHardwareTokens);
      }, 1800);
    });
  };

  // Web3 Crypto Wallet State
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [cryptoWallet, setCryptoWallet] = useState<CryptoWalletState>({
    isConnected: false,
    walletType: null,
    network: 'Solana Mainnet',
    address: '',
    balances: {
      sol: 0,
      eth: 0,
      usdt: 0,
      usdc: 0,
      kropelkaToken: 0
    }
  });

  const connectWallet = (walletType: CryptoWalletState['walletType'], network: CryptoWalletState['network']) => {
    // Generate realistic address based on wallet / chain type
    let address = '';
    if (walletType === 'phantom' || walletType === 'solflare' || network === 'Solana Mainnet') {
      address = 'Phan8xMTC' + Math.random().toString(36).substring(2, 8) + 'Kropelka9';
    } else {
      address = '0x71a9MTC' + Math.random().toString(16).substring(2, 10) + 'e21';
    }

    setCryptoWallet({
      isConnected: true,
      walletType,
      network,
      address,
      balances: {
        sol: walletType === 'phantom' || walletType === 'solflare' ? 18.45 : 2.1,
        eth: walletType === 'metamask' ? 1.84 : 0.25,
        usdt: 420.50,
        usdc: 850.00,
        kropelkaToken: 2450.00
      }
    });

    setIsWalletModalOpen(false);

    // Add toast notification
    setNotifications(prev => [{
      id: 'n_w_' + Date.now(),
      title: 'Portfel Połączony ⚡',
      message: `Połączono portfel ${walletType?.toUpperCase()} na sieci ${network}. Adres: ${address.substring(0, 8)}...`,
      type: 'promo',
      timestamp: 'Przed chwilą',
      read: false
    }, ...prev]);
  };

  const disconnectWallet = () => {
    setCryptoWallet({
      isConnected: false,
      walletType: null,
      network: 'Solana Mainnet',
      address: '',
      balances: { sol: 0, eth: 0, usdt: 0, usdc: 0, kropelkaToken: 0 }
    });
  };

  const switchNetwork = (network: CryptoWalletState['network']) => {
    setCryptoWallet(prev => ({ ...prev, network }));
  };

  const theme: ThemeMode =
    themePreference === 'system' ? viewport.systemColorScheme : themePreference;

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const setThemePreference = (pref: ThemePreference) => {
    setThemePreferenceRaw(pref);
    try {
      localStorage.setItem('mtc_theme_v2', pref);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    const next: ThemePreference = theme === 'light' ? 'dark' : 'light';
    setThemePreference(next);
  };

  const updateUser = (updated: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...updated }));
  };

  const setCountry = (country: CountryConfig) => {
    setCurrentCountry(country);
    updateUser({ country: country.name, countryCode: country.code, currency: country.currency });
  };

  const addToCart = (product: Product, quantity = 1, selectedColor?: string, selectedSize?: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.selectedColor === selectedColor && item.selectedSize === selectedSize);
      if (existing) {
        return prev.map(item => item === existing ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity, selectedColor: selectedColor || product.colors[0], selectedSize: selectedSize || product.sizes[0] }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const logWaterIntake = (amountLiters: number) => {
    setUser(prev => {
      const updated = Math.min(prev.dailyWaterTargetLiters * 1.5, prev.waterConsumedLiters + amountLiters);
      return { ...prev, waterConsumedLiters: Number(updated.toFixed(2)) };
    });
    recordGamificationEvent({ type: 'hydration_logged', liters: amountLiters });
    // Add notification
    const newNotif: NotificationItem = {
      id: 'n_' + Date.now(),
      title: 'Zarejestrowano nawodnienie 💧',
      message: `Dodano ${amountLiters * 1000}ml wody MTC Kropelka. Świetna robota!`,
      type: 'hydration',
      timestamp: 'Przed chwilą',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const createExpressOrder = (
    waterItems: { item: ExpressWaterItem; quantity: number }[],
    address: string,
    paymentMethod: any,
    options?: {
      clientLat?: number;
      clientLng?: number;
      courierId?: string;
      courierName?: string;
      courierPhone?: string;
      courierVehicle?: string;
      store?: { id: string; name: string; lat: number; lng: number };
      etaMinutes?: number;
      deliveryFee?: number;
      distanceKm?: number;
    }
  ) => {
    const subtotal = waterItems.reduce((acc, curr) => acc + curr.item.price * curr.quantity, 0);
    const vatAmount = Number((subtotal * currentCountry.vatRate).toFixed(2));
    const shippingFee = Number((options?.deliveryFee ?? 4.99).toFixed(2));
    const totalAmount = Number((subtotal + vatAmount + shippingFee).toFixed(2));

    const assignedCourier =
      liveCouriers.find(c => c.id === options?.courierId) ||
      liveCouriers.find(c => c.isAvailable && c.status !== 'offline' && c.status !== 'pause') ||
      liveCouriers[0];

    const newOrder: Order = {
      id: 'EXP-' + Math.floor(1000 + Math.random() * 9000),
      userId: user.id,
      items: waterItems.map(w => ({
        product: {
          id: w.item.id,
          title: w.item.name,
          category: 'Express Water',
          price: w.item.price,
          currency: currentCountry.currency,
          rating: 5,
          reviewsCount: 10,
          images: [w.item.image],
          description: w.item.description,
          brand: 'MTC Kropelka',
          sku: 'EXP-' + w.item.id,
          inStock: true,
          stockQuantity: 100,
          deliveryTimeDays: 'Express 15min',
          colors: [],
          sizes: [w.item.volume],
          tags: ['ExpressWater']
        },
        quantity: w.quantity
      })),
      totalAmount,
      currency: currentCountry.currency,
      vatAmount,
      shippingFee,
      country: currentCountry.name,
      status: 'accepted',
      deliveryAddress: {
        street: address || 'Bieżąca lokalizacja GPS',
        city: 'Warszawa',
        country: currentCountry.name,
        lat: options?.clientLat ?? 52.212,
        lng: options?.clientLng ?? 21.003
      },
      courierId: options?.courierId || assignedCourier?.id || mockCouriers[0].id,
      courierName: options?.courierName || assignedCourier?.name || mockCouriers[0].name,
      courierPhone: options?.courierPhone || assignedCourier?.phone || mockCouriers[0].phone,
      courierVehicle: options?.courierVehicle || assignedCourier?.vehicleLabel || mockCouriers[0].vehicle,
      store: options?.store,
      paymentMethod: paymentMethod || 'blik',
      createdAt: 'Przed chwilą',
      updatedAt: Date.now(),
      etaMinutes: options?.etaMinutes ?? assignedCourier?.etaMin ?? 10,
      distanceRemainingKm: options?.distanceKm ?? 1.4
    };

    setOrders(prev => [newOrder, ...prev]);

    expressRealtimeClient.dispatchOrder({
      ...newOrder,
      clientLat: options?.clientLat ?? 52.212,
      clientLng: options?.clientLng ?? 21.003
    });

    recordAutomatedSettlement(
      'order_express',
      totalAmount,
      `Automatycznie rozliczono zamówienie ${newOrder.id} (${fmtZl(totalAmount)}): 60% Lokal / 40% MTC + opłata kurierska.`
    );

    return newOrder;
  };

  const createMarketplaceOrder = (paymentMethod: any, address: string) => {
    const subtotal = cart.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
    const shippingFee = currentCountry.shippingBaseCost;
    const vatAmount = Number((subtotal * currentCountry.vatRate).toFixed(2));
    const totalAmount = Number((subtotal + shippingFee + vatAmount).toFixed(2));

    const newOrder: Order = {
      id: 'MTC-' + Math.floor(1000 + Math.random() * 9000),
      userId: user.id,
      items: [...cart],
      totalAmount,
      currency: currentCountry.currency,
      vatAmount,
      shippingFee,
      country: currentCountry.name,
      status: 'accepted',
      deliveryAddress: {
        street: address || 'ul. Marszałkowska 120/4',
        city: 'Warszawa',
        country: currentCountry.name
      },
      paymentMethod: paymentMethod || 'stripe',
      createdAt: 'Przed chwilą',
      updatedAt: Date.now(),
      etaMinutes: 24 * 60
    };

    setOrders(prev => [newOrder, ...prev]);
    recordAutomatedSettlement(
      'order_express',
      totalAmount,
      `Automatycznie rozliczono zamówienie sklepowe ${newOrder.id} (${fmtZl(totalAmount)}): 60% Lokal / 40% MTC + opłata kurierska.`
    );
    clearCart();
    setNotifications(prev => [
      {
        id: 'n_' + Date.now(),
        title: 'Zamówienie zrealizowane! 📦',
        message: `Zamówienie ${newOrder.id} zostało przyjęte do magazynu głównego.`,
        type: 'order',
        timestamp: 'Przed chwilą',
        read: false
      },
      ...prev
    ]);

    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    newStatus: Order['status'],
    zeroTracePurge = true
  ) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId
          ? {
              ...o,
              status: newStatus,
              updatedAt: Date.now(),
              etaMinutes: newStatus === 'delivered' ? 0 : o.etaMinutes
            }
          : o
      )
    );
    expressRealtimeClient.updateOrderStatus(orderId, newStatus, zeroTracePurge);
  };

  const publishCourierGps = (payload: {
    courierId: string;
    lat: number;
    lng: number;
    speedKmh?: number;
    headingDeg?: number;
  }) => {
    expressRealtimeClient.publishCourierGps(payload);
  };

  const updateCourierStatus = (payload: {
    courierId: string;
    status: 'online' | 'busy' | 'pause' | 'offline';
    vehicle?: LiveCourierTelemetry['vehicle'];
    vehicleLabel?: string;
    name?: string;
  }) => {
    expressRealtimeClient.updateCourierStatus(payload);
  };

  const triggerZeroTracePurge = (orderId = 'MANUAL-PURGE-ALL') => {
    expressRealtimeClient.purgeCourierGps(orderId);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        themePreference,
        setThemePreference,
        toggleTheme,
        language,
        setLanguage,
        currentCountry,
        setCountry,
        user,
        updateUser,
        activeRole,
        setActiveRole,
        deviceView,
        setDeviceView,
        screenOrientation,
        setScreenOrientation,
        toggleOrientation,
        resetAutoLayout,
        viewport,
        toggleFullscreen,
        currentView,
        setCurrentView,
        goBack,
        canGoBack,
        viewHistory,
        isTopBarVisible,
        setIsTopBarVisible,
        toggleTopBar,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        orders,
        liveCouriers,
        realtimeStatus,
        connectedClientsCount,
        latestRealtimeToast,
        dismissRealtimeToast,
        lastGpsPurge,
        publishCourierGps,
        updateCourierStatus,
        triggerZeroTracePurge,
        createExpressOrder,
        createMarketplaceOrder,
        updateOrderStatus,
        notifications,
        markNotificationAsRead,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authSession,
        enterAsGuest,
        completeLogin,
        signOutToLoginPage,
        isDeviceModalOpen,
        setIsDeviceModalOpen,
        deviceModalMode,
        openDeviceModal,
        closeDeviceModal,
        isCartOpen,
        setIsCartOpen,
        is2FAModalOpen,
        setIs2FAModalOpen,
        logWaterIntake,
        persistentHardwareTokens,
        addHardwareToken,
        removeHardwareToken,
        toggleHardwareTokenAutoConnect,
        executeAutoPairScan,
        isAutoPairScanning,
        cryptoWallet,
        isWalletModalOpen,
        setIsWalletModalOpen,
        connectWallet,
        disconnectWallet,
        switchNetwork
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
