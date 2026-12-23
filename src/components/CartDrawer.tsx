import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CreditCard,
  CheckCircle2,
  Package,
  Clock,
  MapPin,
  MessageSquare,
  Truck,
  ArrowRight,
  Wallet,
  Sparkles,
  Info
} from 'lucide-react';
import {
  ProductStudioThumb,
  StudioProductArt,
  PRODUCT_PHOTO_MAP,
  resolveProductImage
} from './ClinicalIllustrations';
import { LiveCourierChatModal } from './LiveCourierChatModal';
import { recordAutomatedSettlement } from '../services/mtcOsAdapter';

type PaymentId =
  | 'blik'
  | 'google_pay'
  | 'apple_pay'
  | 'stripe'
  | 'paypal'
  | 'card'
  | 'solana'
  | 'phantom'
  | 'ethereum'
  | 'kropelka_token';

const PAYMENT_OPTIONS: { id: PaymentId; label: string; sub: string }[] = [
  { id: 'blik', label: 'BLIK', sub: 'Natychmiast' },
  { id: 'apple_pay', label: 'Apple / G Pay', sub: '1 klik' },
  { id: 'card', label: 'Karta', sub: 'Visa / MC' },
  { id: 'paypal', label: 'Przelew', sub: 'Online' },
  { id: 'kropelka_token', label: 'Token $KROP', sub: 'Web3' },
  { id: 'solana', label: 'Solana / ETH', sub: 'Portfel' }
];

const ORDER_STATUS_META: Record<
  string,
  { label: string; progress: number; tone: string }
> = {
  pending: { label: 'Przyjęte', progress: 25, tone: 'text-amber-600 dark:text-amber-300' },
  confirmed: { label: 'Potwierdzone', progress: 40, tone: 'text-sky-600 dark:text-sky-300' },
  preparing: { label: 'Pakowanie w hubie', progress: 55, tone: 'text-blue-600 dark:text-blue-300' },
  in_transit: { label: 'Kurier w drodze', progress: 78, tone: 'text-blue-600 dark:text-sky-300' },
  picked_up: { label: 'Odebrane przez kuriera', progress: 82, tone: 'text-blue-600 dark:text-sky-300' },
  delivered: { label: 'Dostarczone', progress: 100, tone: 'text-emerald-600 dark:text-emerald-300' },
  cancelled: { label: 'Anulowane', progress: 0, tone: 'text-rose-600 dark:text-rose-300' }
};

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    orders,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    currentCountry,
    createMarketplaceOrder,
    setCurrentView,
    viewport
  } = useApp();

  const [activeTab, setActiveTab] = useState<'cart' | 'orders'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<PaymentId>('blik');
  const [address, setAddress] = useState('ul. Marszałkowska 120/4, Warszawa');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState<string | null>(null);
  const [chatOrderId, setChatOrderId] = useState<string | null>(null);

  // Mem-Etykiety AI & opcja mintu QR (wyłącznie dla zamówień pojedynczych i B2B, bez standardowych abonamentów)
  const [addMemeLabel, setAddMemeLabel] = useState(false);
  const [memeLabelTitle, setMemeLabelTitle] = useState('');
  const [memeLabelPrompt, setMemeLabelPrompt] = useState('');
  const [memeMintWeb3, setMemeMintWeb3] = useState(false);

  const isSubscriptionItem = (item: (typeof cart)[number]) =>
    item.product.category === 'Abonament' ||
    Boolean(item.product.tags?.some(t => t.toLowerCase() === 'subscription' || t.toLowerCase() === 'abonament'));

  const hasEligibleSingleOrder = cart.some(item => !isSubscriptionItem(item));
  const hasOnlySubscriptions = cart.length > 0 && !hasEligibleSingleOrder;

  const memeLabelFee = hasEligibleSingleOrder && addMemeLabel ? (memeMintWeb3 ? 9.9 : 4.9) : 0;

  const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
  const vatAmount = Number((subtotal * currentCountry.vatRate).toFixed(2));
  const shippingFee = cart.length > 0 ? currentCountry.shippingBaseCost : 0;
  const totalAmount = Number((subtotal + vatAmount + shippingFee + memeLabelFee).toFixed(2));

  const isCompactLandscape = viewport.isCompactLandscape || (viewport.height > 0 && viewport.height <= 540 && viewport.width >= 600);
  const isMobilePortrait = viewport.width > 0 && viewport.width < 640 && !isCompactLandscape;

  const handleClose = () => {
    setIsCartOpen(false);
    setOrderCompleted(null);
  };

  const handleCheckout = () => {
    if (cart.length === 0 || isProcessing) return;
    setIsProcessing(true);
    window.setTimeout(() => {
      const labelSuffix =
        hasEligibleSingleOrder && addMemeLabel
          ? ` | Mem-Etykieta AI: ${memeLabelTitle.trim() || 'Własna'}${memeMintWeb3 ? ' (+Mint QR)' : ''}`
          : '';
      const newOrder = createMarketplaceOrder(
        paymentMethod,
        `${address.trim() || 'Warszawa, Centrum'}${labelSuffix}`
      );
      if (memeLabelFee > 0) {
        recordAutomatedSettlement('memecoin_fee', memeLabelFee);
      }
      setAddMemeLabel(false);
      setMemeMintWeb3(false);
      setMemeLabelTitle('');
      setMemeLabelPrompt('');
      setIsProcessing(false);
      setOrderCompleted(newOrder.id);
    }, 650);
  };

  if (!isCartOpen) return null;

  const renderProductImage = (src: string | undefined, title: string) => {
    if (src?.startsWith('art:')) {
      return (
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white dark:bg-[#0b1b33] border border-slate-200 dark:border-slate-700/60 overflow-hidden flex items-center justify-center shrink-0">
          <ProductStudioThumb art={src.replace('art:', '') as StudioProductArt} />
        </div>
      );
    }
    return (
      <img
        src={resolveProductImage(src, 'alpine_water')}
        alt={title}
        referrerPolicy="no-referrer"
        onError={e => {
          const img = e.currentTarget;
          if (!img.dataset.fallback) {
            img.dataset.fallback = '1';
            img.src = PRODUCT_PHOTO_MAP.alpine_water;
          }
        }}
        className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover bg-[#0b1b33] border border-slate-200 dark:border-slate-700/60 shrink-0"
      />
    );
  };

  const renderCartItems = () => (
    <div className="space-y-3">
      {cart.length === 0 ? (
        <div className="text-center py-10 px-4">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 dark:bg-slate-800/70 flex items-center justify-center text-slate-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-[#0b1a30] dark:text-white">Twój koszyk jest pusty</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            Dodaj wodę alkaliczną, izotoniki lub sprzęt z Marketplace albo zamów bezpośrednio od kuriera na mapie.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                handleClose();
                setCurrentView('express');
              }}
              className="px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Dostawa 15 min
            </button>
            <button
              type="button"
              onClick={() => {
                handleClose();
                setCurrentView('marketplace');
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#0f2a52] dark:text-slate-100 text-xs font-semibold cursor-pointer transition-colors"
            >
              Otwórz sklep
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-0.5">
            <span>Pozycje w koszyku ({totalQty} szt.)</span>
            <button
              type="button"
              onClick={clearCart}
              className="text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
            >
              Wyczyść
            </button>
          </div>
          {cart.map(item => (
            <div
              key={item.product.id}
              className="flex items-center gap-3 p-3 bg-[#f4f7fb] dark:bg-[#122544]/75 rounded-2xl border border-slate-200 dark:border-slate-700/60 min-w-0"
            >
              {renderProductImage(item.product.images[0], item.product.title)}

              <div className="flex-1 min-w-0">
                <h4 className="text-[13px] font-semibold text-[#0b1a30] dark:text-white truncate">
                  {item.product.title}
                </h4>
                {(item.selectedColor || item.selectedSize) && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {[item.selectedColor, item.selectedSize].filter(Boolean).join(' · ')}
                  </p>
                )}
                <div className="flex items-center justify-between gap-2 mt-2">
                  <span className="text-[13px] font-bold text-[#0f2a52] dark:text-sky-300 tabular-nums">
                    {(item.product.price * item.quantity).toFixed(2)} {currentCountry.currencySymbol}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <div className="flex items-center bg-white dark:bg-[#0b192e] border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, -1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
                        aria-label="Zmniejsz ilość"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold w-6 text-center text-[#0b1a30] dark:text-white tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-700 dark:text-slate-200 cursor-pointer"
                        aria-label="Zwiększ ilość"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                      aria-label="Usuń produkt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );

  const renderCheckoutPanel = () => (
    <div className="space-y-3.5">
      <div>
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-500" />
          Adres dostawy ({currentCountry.name})
        </label>
        <input
          type="text"
          value={address}
          onChange={e => setAddress(e.target.value)}
          placeholder="Ulica, numer, miasto lub punkt GPS"
          className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-white dark:bg-[#0d1e38] border border-slate-300 dark:border-slate-700 text-xs sm:text-[13px] text-[#0b1a30] dark:text-white focus:outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-1.5">
          <Wallet className="w-3.5 h-3.5 text-blue-500" />
          Metoda płatności
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {PAYMENT_OPTIONS.map(opt => {
            const active = paymentMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPaymentMethod(opt.id)}
                className={`px-2.5 py-2 rounded-xl text-left border transition-colors cursor-pointer min-w-0 ${
                  active
                    ? 'bg-[#1d4ed8] text-white border-blue-400 shadow-sm'
                    : 'bg-white dark:bg-[#0d1e38] text-[#0b1a30] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-semibold truncate">{opt.label}</div>
                <div className={`text-[10px] truncate ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                  {opt.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Opcjonalna Mem-Etykieta AI & Mint QR — wyłącznie dla zamówień pojedynczych i B2B */}
      {hasEligibleSingleOrder ? (
        <div className="p-3 rounded-xl bg-white dark:bg-[#121B2E] border border-slate-200 dark:border-[#00E5FF]/30 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <label className="flex items-start gap-2 text-xs font-semibold text-[#0b1a30] dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={addMemeLabel}
                onChange={e => setAddMemeLabel(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-[#1E88E5]"
              />
              <span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#1E88E5] dark:text-[#00E5FF]" />
                  Dodaj cyfrową Mem-Etykietę AI (+4,90 {currentCountry.currencySymbol})
                </span>
                <span className="block text-[10.5px] font-normal text-slate-500 dark:text-slate-400">
                  Dostępne przy zamówieniach pojedynczych i biurowych B2B
                </span>
              </span>
            </label>
            <button
              type="button"
              onClick={() => {
                handleClose();
                setCurrentView('meme');
              }}
              className="text-[10.5px] font-semibold text-[#1E88E5] dark:text-[#00E5FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Studio AI
            </button>
          </div>

          {addMemeLabel && (
            <div className="space-y-1.5 pl-6 pt-1">
              <input
                type="text"
                value={memeLabelTitle}
                onChange={e => setMemeLabelTitle(e.target.value)}
                placeholder="Tytuł na etykiecie (np. Turbo Nawodnienie)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
              />
              <input
                type="text"
                value={memeLabelPrompt}
                onChange={e => setMemeLabelPrompt(e.target.value)}
                placeholder="Krótki opis grafiki AI (opcjonalnie)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0A0F1D] border border-slate-300 dark:border-slate-700 text-xs text-[#0b1a30] dark:text-white focus:outline-none focus:border-[#00E5FF]"
              />
              <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={memeMintWeb3}
                  onChange={e => setMemeMintWeb3(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-[#00E5FF]"
                />
                <span>Mintuj cyfrową Mem-Etykietę z kodem QR (+5,00 {currentCountry.currencySymbol})</span>
              </label>
            </div>
          )}
        </div>
      ) : hasOnlySubscriptions ? (
        <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
          <span>
            Standardowe abonamenty nie obejmują Mem-Etykiet AI — opcja jest dostępna dla zamówień pojedynczych i biurowych (B2B).
          </span>
        </div>
      ) : null}

      <div className="space-y-1.5 text-xs pt-2.5 border-t border-slate-200 dark:border-slate-700/70 tabular-nums">
        <div className="flex justify-between text-slate-500 dark:text-slate-400">
          <span>Produkty</span>
          <span>{subtotal.toFixed(2)} {currentCountry.currencySymbol}</span>
        </div>
        <div className="flex justify-between text-slate-500 dark:text-slate-400">
          <span>Dostawa ({currentCountry.code})</span>
          <span>{shippingFee.toFixed(2)} {currentCountry.currencySymbol}</span>
        </div>
        {memeLabelFee > 0 && (
          <div className="flex justify-between text-[#1E88E5] dark:text-[#00E5FF] font-medium">
            <span>Mem-Etykieta AI{memeMintWeb3 ? ' + Mint QR' : ''}</span>
            <span>+{memeLabelFee.toFixed(2)} {currentCountry.currencySymbol}</span>
          </div>
        )}
        <div className="flex justify-between text-slate-500 dark:text-slate-400">
          <span>VAT ({(currentCountry.vatRate * 100).toFixed(0)}%)</span>
          <span>{vatAmount.toFixed(2)} {currentCountry.currencySymbol}</span>
        </div>
        <div className="flex justify-between items-baseline text-sm font-bold text-[#0b1a30] dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700/70">
          <span>Do zapłaty</span>
          <span className="text-base text-[#1E88E5] dark:text-[#00E5FF]">
            {totalAmount.toFixed(2)} {currentCountry.currencySymbol}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCheckout}
        disabled={isProcessing}
        className="w-full py-3 px-4 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-semibold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <CreditCard className="w-4 h-4 shrink-0" />
        <span className="truncate">
          {isProcessing
            ? 'Przetwarzanie zamówienia...'
            : `Zamów i zapłać · ${totalAmount.toFixed(2)} ${currentCountry.currencySymbol}`}
        </span>
      </button>
    </div>
  );

  const renderOrdersList = () => (
    <div className="space-y-3">
      {orders.length === 0 ? (
        <div className="text-center py-10 px-4">
          <Package className="w-10 h-10 mx-auto mb-2.5 text-slate-400 opacity-50" />
          <p className="text-sm font-semibold text-[#0b1a30] dark:text-white">Brak aktywnych zamówień</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Złożone zamówienia ekspresowe i ze sklepu pojawią się w tym miejscu.
          </p>
        </div>
      ) : (
        orders.map(order => {
          const meta = ORDER_STATUS_META[order.status] || {
            label: 'W realizacji',
            progress: 50,
            tone: 'text-blue-600 dark:text-sky-300'
          };
          const itemCount = order.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1;
          return (
            <div
              key={order.id}
              className="p-3.5 rounded-2xl bg-[#f4f7fb] dark:bg-[#122544]/75 border border-slate-200 dark:border-slate-700/60 space-y-2.5 min-w-0"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[#0b1a30] dark:text-white truncate tabular-nums">
                    {order.id}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                    <span className={`font-semibold ${meta.tone}`}>{meta.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{order.type === 'express_water' ? 'Express 15 min' : 'Marketplace'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{itemCount} szt.</span>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-sm font-bold text-[#0f2a52] dark:text-sky-300">
                    {order.totalAmount.toFixed(2)} {currentCountry.currencySymbol}
                  </div>
                  {order.etaMinutes ? (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-end gap-1">
                      <Clock className="w-3 h-3" />
                      {order.etaMinutes} min
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1d4ed8] to-sky-400 transition-all duration-300"
                  style={{ width: `${meta.progress}%` }}
                />
              </div>

              {order.deliveryAddress && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{order.deliveryAddress}</span>
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setChatOrderId(order.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Czat z kurierem
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setCurrentView('express');
                  }}
                  className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#1d4ed8] dark:hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  Szczegóły dostawy
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden">
        <div
          className="absolute inset-0 bg-[#040c1a]/70 backdrop-blur-sm"
          onClick={handleClose}
        />

        <div
          className={`fixed inset-0 flex pointer-events-none ${
            isMobilePortrait
              ? 'items-end justify-center'
              : isCompactLandscape
              ? 'items-center justify-center p-2'
              : 'items-stretch justify-end'
          }`}
        >
          <div
            className={`pointer-events-auto bg-white dark:bg-[#0b1a32] border-slate-200 dark:border-slate-700/70 shadow-2xl flex flex-col min-w-0 overflow-hidden ${
              isMobilePortrait
                ? 'w-full max-h-[92dvh] rounded-t-3xl border-t mtc-safe-bottom'
                : isCompactLandscape
                ? 'w-full max-w-4xl h-[94dvh] rounded-2xl border'
                : 'w-full max-w-lg h-full border-l'
            }`}
          >
            {isMobilePortrait && (
              <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
              </div>
            )}

            {/* Header with clean Cart / Orders segmented tabs */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-700/70 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#081326] border border-slate-200 dark:border-slate-800 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('cart');
                    setOrderCompleted(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'cart'
                      ? 'bg-[#0f2a52] dark:bg-[#1d4ed8] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Koszyk ({totalQty})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('orders');
                    setOrderCompleted(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'orders'
                      ? 'bg-[#0f2a52] dark:bg-[#1d4ed8] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1a30] dark:hover:text-white'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Zamówienia ({orders.length})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-[#0b1a30] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 transition-colors"
                aria-label="Zamknij koszyk"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body: switches to 2-column split automatically on compact landscape */}
            {orderCompleted ? (
              <div className="p-6 sm:p-8 text-center flex-1 flex flex-col items-center justify-center overflow-y-auto">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/12 text-emerald-500 flex items-center justify-center mb-4 border border-emerald-500/25">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="font-bold text-xl text-[#0b1a30] dark:text-white">
                  Zamówienie zostało złożone
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                  Numer: <span className="font-semibold text-[#0f2a52] dark:text-sky-300">{orderCompleted}</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Wysyłka: {currentCountry.name} · VAT {(currentCountry.vatRate * 100).toFixed(0)}%
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderCompleted(null);
                      setActiveTab('orders');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-semibold text-xs cursor-pointer transition-colors"
                  >
                    Śledź zamówienie
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0b1a30] dark:text-white font-semibold text-xs cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Wróć do aplikacji
                  </button>
                </div>
              </div>
            ) : activeTab === 'orders' ? (
              <div className="flex-1 overflow-y-auto clinical-scroll p-4 sm:p-5">
                {renderOrdersList()}
              </div>
            ) : isCompactLandscape && cart.length > 0 ? (
              <div className="flex-1 grid grid-cols-12 min-h-0 overflow-hidden">
                <div className="col-span-7 overflow-y-auto clinical-scroll p-4 border-r border-slate-200 dark:border-slate-700/70">
                  {renderCartItems()}
                </div>
                <div className="col-span-5 overflow-y-auto clinical-scroll p-4 bg-[#f4f7fb] dark:bg-[#081326]/70">
                  {renderCheckoutPanel()}
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto clinical-scroll p-4 sm:p-5">
                  {renderCartItems()}
                </div>
                {cart.length > 0 && (
                  <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-700/70 bg-[#f4f7fb] dark:bg-[#081326]/80 shrink-0 max-h-[54dvh] overflow-y-auto clinical-scroll">
                    {renderCheckoutPanel()}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <LiveCourierChatModal
        isOpen={Boolean(chatOrderId)}
        onClose={() => setChatOrderId(null)}
        orderId={chatOrderId || 'MK-EXP-001'}
        userRole="client"
        courierName="Marek Kowalczyk (MK Express)"
        courierPhone="+48 512 400 118"
      />
    </>
  );
};
