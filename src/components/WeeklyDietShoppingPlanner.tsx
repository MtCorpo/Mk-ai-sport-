import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  Truck,
  Plus,
  ArrowRight,
  Flame,
  Utensils,
  Clock,
  DollarSign,
  Share2,
  ChevronDown,
  ChevronUp,
  MapPin,
  CreditCard,
  ShieldCheck,
  UserCheck,
  Navigation,
  X,
  Phone,
  Building,
  Home,
  QrCode,
  Zap
} from 'lucide-react';

interface DayOverview {
  day: string;
  focus: string;
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
}

interface ShoppingCategoryItem {
  name: string;
  quantity: string;
  estimatedCostPln: number;
}

interface ShoppingCategory {
  category: string;
  items: ShoppingCategoryItem[];
}

interface WeeklyPlanData {
  weeklyPlanTitle: string;
  dailyOverview: DayOverview[];
  weeklyShoppingList: ShoppingCategory[];
}

export const WeeklyDietShoppingPlanner: React.FC = () => {
  const { user, addToCart, currentCountry, createExpressOrder } = useApp();

  const [dietPreference, setDietPreference] = useState('Zrównoważona Maraton & Carbo-Loading');
  const [calorieTarget, setCalorieTarget] = useState('2750');
  const [isGenerating, setIsGenerating] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<string | null>('Poniedziałek');

  // Courier Home Delivery Modal States
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);
  const [deliveryStreet, setDeliveryStreet] = useState('ul. Marszałkowska 120');
  const [deliveryApt, setDeliveryApt] = useState('m. 14, IV piętro');
  const [deliveryPostal, setDeliveryPostal] = useState('00-001 Warszawa');
  const [courierNote, setCourierNote] = useState('Zostaw przy drzwiach, domofon nr 14.');
  const [selectedCourier, setSelectedCourier] = useState<'mtc_express' | 'glovo' | 'inpost'>('mtc_express');
  const [paymentMethod, setPaymentMethod] = useState<'blik' | 'card' | 'cod' | 'crypto'>('blik');
  const [blikCode, setBlikCode] = useState('742 819');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [activeTracking, setActiveTracking] = useState<{
    orderId: string;
    courierName: string;
    courierVehicle: string;
    courierRating: number;
    courierPhone: string;
    etaMinutes: number;
    step: 1 | 2 | 3 | 4;
  } | null>(null);

  const [planData, setPlanData] = useState<WeeklyPlanData>({
    weeklyPlanTitle: '7-Dniowa Dieta Wysokowydajna Maraton & MTC Performance',
    dailyOverview: [
      {
        day: 'Poniedziałek',
        focus: 'Ładowanie węglowodanowe po długim biegu',
        breakfast: 'Owsianka górską na mleku migdałowym z borówkami, bananem i masłem orzechowym (580 kcal / 24g B)',
        lunch: 'Pierś z indyka na parze z pieczonymi batatami i brokułami (740 kcal / 52g B)',
        snack: 'Koktajl izotoniczny MTC z odżywką serwatkową i truskawkami (310 kcal / 28g B)',
        dinner: 'Pieczony filet z łososia z kaszą pęczak i sałatką ze szpinaku i awokado (620 kcal / 42g B)'
      },
      {
        day: 'Wtorek',
        focus: 'Wysoce przyswajalne białko & regeneracja mięśniowa',
        breakfast: 'Omlet z 3 jajek ze szpinakiem, pomidorkami i pieczywem ciemnym (510 kcal / 32g B)',
        lunch: 'Gulasz wołowy z chudego udźca z kaszą gryczaną i ogórkiem kiszonym (690 kcal / 50g B)',
        snack: 'Twaróg chudy z miodem wielokwiatowym i orzechami włoskimi (340 kcal / 30g B)',
        dinner: 'Tofu / Dorsz zapiekany w ziołach z komosą ryżową i warzywami (550 kcal / 38g B)'
      },
      {
        day: 'Środa',
        focus: 'Dzień odpoczynku & hydratacja komórkowa',
        breakfast: 'Jagielanka kokosowa z prażonymi jabłkami i cynamonem (520 kcal / 18g B)',
        lunch: 'Pieczony kurczak z pieczonymi ziemniakami i mizerią na jogurcie (680 kcal / 48g B)',
        snack: 'Serek wiejski z pestkami dyni i bananem (290 kcal / 22g B)',
        dinner: 'Miska MTC Buddha Bowl: ciecierzyca, awokado, buraki, komosa (580 kcal / 24g B)'
      },
      {
        day: 'Czwartek',
        focus: 'Interwały & Szybka odbudowa glikogenu',
        breakfast: 'Naleśniki owsiane z serkiem waniliowym i owocami leśnymi (610 kcal / 34g B)',
        lunch: 'Filet z kaczki lub indyka w sosie pomarańczowym z ryżem jaśminowym (760 kcal / 54g B)',
        snack: 'Batonik proteinowy MTC + izotonik z elektrolitami (280 kcal / 25g B)',
        dinner: 'Makaron pełnoziarnisty z krewetkami / kurczakiem w sosie pomidorowym (630 kcal / 40g B)'
      },
      {
        day: 'Piątek',
        focus: 'Trasa przedmaratońska & redukcja stanu zapalnego',
        breakfast: 'Szakszuka z 3 jajek z awokado i grzankami z ciabatty (540 kcal / 28g B)',
        lunch: 'Stek z tuńczyka lub łososia na parze z purée z groszku i batatów (710 kcal / 55g B)',
        snack: 'Garść migdałów, suszone daktyle i woda MTC Kropelka (320 kcal / 10g B)',
        dinner: 'Risotto z grzybami leśnymi i pieczonym kurczakiem (600 kcal / 42g B)'
      },
      {
        day: 'Sobota',
        focus: 'Długie wybieganie (Long Run) & Carbo-Load',
        breakfast: 'Kus-kus na słodko z rodzynkami, bananem i odżywką białkową (650 kcal / 36g B)',
        lunch: 'Duża porcja makaronu rigatoni z sosem bolonieńskim z chudego mięsa (820 kcal / 58g B)',
        snack: 'Koktajl bananowo-truskawkowy na maślance (300 kcal / 15g B)',
        dinner: 'Ryż jaśminowy z pulpetami indyczymi i gotowaną marchewką (640 kcal / 45g B)'
      },
      {
        day: 'Niedziela',
        focus: 'Niedzielna regeneracja & detoks organizmu',
        breakfast: 'Jajecznica na maśle z wędzonym łososiem i szczypiorkiem (530 kcal / 38g B)',
        lunch: 'Pieczony schab bez tłuszczu z ziemniakami i duszoną kapustą (700 kcal / 50g B)',
        snack: 'Pudding z nasion chia na mleku kokosowym z mango (310 kcal / 12g B)',
        dinner: 'Zupa krem z dyni / pomidorów z grzankami i serem fety (480 kcal / 20g B)'
      }
    ],
    weeklyShoppingList: [
      {
        category: 'Białko & Mięso Chudych Gatunków',
        items: [
          { name: 'Pierś z indyka / kurczaka bio', quantity: '1.5 kg', estimatedCostPln: 45 },
          { name: 'Świeży filet z łososia / tuńczyka', quantity: '600g', estimatedCostPln: 52 },
          { name: 'Wołowina chuda / udziec', quantity: '500g', estimatedCostPln: 38 },
          { name: 'Twaróg chudy / Serek wiejski MTC', quantity: '8 sztuk', estimatedCostPln: 24 },
          { name: 'Jajka wiejskie klatkowe 0', quantity: '20 sztuk', estimatedCostPln: 22 }
        ]
      },
      {
        category: 'Węglowodany & Zdrowe Zboża',
        items: [
          { name: 'Ryż basmati / jaśminowy', quantity: '1 kg', estimatedCostPln: 10 },
          { name: 'Bataty & Ziemniaki', quantity: '2.5 kg', estimatedCostPln: 20 },
          { name: 'Płatki owsiane górskie & Jaglane', quantity: '1 kg', estimatedCostPln: 8 },
          { name: 'Makaron pełnoziarnisty / Rigatoni', quantity: '2 opakowania', estimatedCostPln: 12 }
        ]
      },
      {
        category: 'Warzywa, Owoce & Antyoksydanty',
        items: [
          { name: 'Banany bio & Jabłka', quantity: '3 kg', estimatedCostPln: 21 },
          { name: 'Borówki & Truskawki zamrożone/świeże', quantity: '800g', estimatedCostPln: 32 },
          { name: 'Szpinak, Brokuły & Szparagi', quantity: '4 opakowania', estimatedCostPln: 24 },
          { name: 'Pomidory & Awokado Hass', quantity: '1.5 kg', estimatedCostPln: 26 }
        ]
      },
      {
        category: 'Nawodnienie, Izotoniki & Dodatki MTC',
        items: [
          { name: 'Woda MTC Alpine Spring (2x Zgrzewka 6x1.5L)', quantity: '12 butelek', estimatedCostPln: 28 },
          { name: 'MTC Isotonic Electrolyte Drops', quantity: '1 sztuka', estimatedCostPln: 29 },
          { name: 'Masło orzechowe 100% z orzechów ziemnych', quantity: '500g', estimatedCostPln: 18 }
        ]
      }
    ]
  });

  const toggleCheckItem = (itemName: string) => {
    setCheckedItems(prev => ({ ...prev, [itemName]: !prev[itemName] }));
  };

  const handleGenerateWeeklyPlan = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/weekly-meal-shopping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fitnessGoal: user.fitnessGoal,
          targetCalories: parseInt(calorieTarget) || 2700,
          dietType: dietPreference
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        setPlanData(data.data);
      }
    } catch (err) {
      console.error('Error generating weekly plan:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateTotalShoppingCost = () => {
    let total = 0;
    planData.weeklyShoppingList.forEach(cat => {
      cat.items.forEach(item => {
        total += item.estimatedCostPln;
      });
    });
    return total;
  };

  const getDeliveryFee = () => {
    const cost = calculateTotalShoppingCost();
    if (selectedCourier === 'mtc_express') {
      return cost > 100 ? 0 : 4.99;
    } else if (selectedCourier === 'glovo') {
      return cost > 150 ? 0 : 6.50;
    }
    return 7.99;
  };

  const handleCopyShoppingList = () => {
    let text = `🛒 MTC KROPELKA – TYGODNIOWA LISTA ZAKUPÓW DIETA (${planData.weeklyPlanTitle})\n\n`;
    planData.weeklyShoppingList.forEach(cat => {
      text += `--- ${cat.category.toUpperCase()} ---\n`;
      cat.items.forEach(item => {
        const isChecked = checkedItems[item.name] ? '[✓]' : '[ ]';
        text += `${isChecked} ${item.name} (${item.quantity}) - ok. ${item.estimatedCostPln} PLN\n`;
      });
      text += '\n';
    });
    text += `Szacowany koszt łączny: ${calculateTotalShoppingCost()} PLN\nWygenerowano przez AI Trenera MTC OS.`;

    navigator.clipboard.writeText(text);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 3000);
  };

  const handleConfirmCourierDeliveryOrder = () => {
    setIsSubmittingOrder(true);
    setTimeout(() => {
      setIsSubmittingOrder(false);
      const orderId = 'MTC-COURIER-' + Math.floor(100000 + Math.random() * 900000);

      // Setup tracking state
      setActiveTracking({
        orderId,
        courierName: 'Kamil Nowak',
        courierVehicle: 'Skuter Elektryczny MTC Eco-Courier',
        courierRating: 4.98,
        courierPhone: '+48 501 234 567',
        etaMinutes: 18,
        step: 1
      });

      setOrderNotice(`Zamówienie ${orderId} przyjęte! Kurier Kamil jedzie po produkty do supermarketu MTC.`);
    }, 1200);
  };

  // Live simulation of delivery progression steps
  useEffect(() => {
    if (!activeTracking || activeTracking.step >= 4) return;

    const timer = setTimeout(() => {
      setActiveTracking(prev => {
        if (!prev) return null;
        const nextStep = (prev.step + 1) as 1 | 2 | 3 | 4;
        const nextEta = Math.max(0, prev.etaMinutes - 6);
        return { ...prev, step: nextStep, etaMinutes: nextEta };
      });
    }, 6000);

    return () => clearTimeout(timer);
  }, [activeTracking]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#061326] via-[#0b203f] to-[#061326] rounded-3xl p-6 border border-blue-500/30 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#173c73]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#173c73]/20 text-blue-300 rounded-full text-xs font-bold border border-blue-500/30">
              <Calendar className="w-3.5 h-3.5" />
              <span>PLANOWANIE 7-DNIOWE & REALIZACJA PRZEZ KURIERA</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              Tygodniowy Plan Diety & Dostawa Zakupów do Domu
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Ustal optymalne odżywianie na cały tydzień. AI ułoży menu na każdy dzień, a kurier MTC dostarczy wszystkie świeże produkty prosto pod Twoje drzwi!
            </p>
          </div>

          <button
            onClick={() => setIsCourierModalOpen(true)}
            className="px-6 py-3.5 bg-gradient-to-r from-[#173c73] to-[#1d4ed8] hover:from-blue-400 hover:to-blue-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg cursor-pointer transition-all flex items-center space-x-2 shrink-0"
          >
            <Truck className="w-4 h-4 text-slate-950" />
            <span>Zamów Zakupy przez Kuriera (Dostawa 15-30min)</span>
          </button>
        </div>
      </div>

      {/* Controls Bar: Diet Type & Calories Target */}
      <div className="bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-md grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-xs text-slate-400 font-bold block mb-1">Preferencja Żywieniowa</label>
          <select
            value={dietPreference}
            onChange={e => setDietPreference(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-bold text-[#0a192f] dark:text-white"
          >
            <option value="Zrównoważona Maraton & Carbo-Loading">Zrównoważona Maraton & Carbo-Loading</option>
            <option value="Wysokobiałkowa (Masa & Regeneracja)">Wysokobiałkowa (Masa & Regeneracja)</option>
            <option value="Wegetariańska Biegacza High Protein">Wegetariańska Biegacza High Protein</option>
            <option value="Keto Endurance (Niskowęglowodanowa)">Keto Endurance (Niskowęglowodanowa)</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-slate-400 font-bold block mb-1">Cel Kaloryczny (kcal/dzień)</label>
          <input
            type="number"
            value={calorieTarget}
            onChange={e => setCalorieTarget(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-bold text-[#0a192f] dark:text-white"
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={handleGenerateWeeklyPlan}
            disabled={isGenerating}
            className="w-full py-2.5 bg-[#0b203f] dark:bg-[#132a4f] hover:bg-slate-800 text-white font-bold text-xs rounded-2xl cursor-pointer border border-slate-700 transition-colors flex items-center justify-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>Aktualizuj Menu Tygodniowe</span>
          </button>
        </div>
      </div>

      {orderNotice && (
        <div className="p-3 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-2xl text-xs font-bold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-2">
            <Truck className="w-4 h-4 text-emerald-400" />
            <span>{orderNotice}</span>
          </div>
          <button
            onClick={() => setIsCourierModalOpen(true)}
            className="px-3 py-1 bg-emerald-500 text-slate-950 rounded-xl text-[10px] font-black cursor-pointer"
          >
            Śledź Kuriera
          </button>
        </div>
      )}

      {/* Main Grid: 7-Day Overview & Shopping List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT 7-DAY MEAL PLAN ACCORDION (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Jadłospis na 7 Dni (Poniedziałek – Niedziela)</span>
            </h3>
            <span className="text-xs text-[#0f2a52] dark:text-blue-400 font-bold">{planData.dailyOverview.length} dni zaplanowane</span>
          </div>

          <div className="space-y-3">
            {planData.dailyOverview.map(day => {
              const isExpanded = expandedDay === day.day;
              return (
                <div
                  key={day.day}
                  className="bg-white dark:bg-[#0c1e38] rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] overflow-hidden shadow-sm transition-all"
                >
                  <div
                    onClick={() => setExpandedDay(isExpanded ? null : day.day)}
                    className="p-4 flex items-center justify-between cursor-pointer select-none bg-[#f1f4f9]/80 dark:bg-[#132a4f]/40 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-8 h-8 rounded-2xl bg-[#173c73]/10 text-[#0f2a52] dark:text-blue-400 font-black text-xs flex items-center justify-center shrink-0">
                        {day.day.substring(0, 2)}
                      </span>
                      <div>
                        <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">{day.day}</h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{day.focus}</p>
                      </div>
                    </div>

                    <button className="text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-blue-600" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="p-4 border-t border-[#c5cfdd]/60 dark:border-[#243b5e] space-y-3 text-xs animate-in slide-in-from-top-1">
                      <div className="p-2.5 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-xl">
                        <span className="font-bold text-[#0f2a52] dark:text-blue-400 block mb-0.5">🥣 Śniadanie:</span>
                        <p className="text-slate-700 dark:text-slate-300">{day.breakfast}</p>
                      </div>

                      <div className="p-2.5 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-xl">
                        <span className="font-bold text-[#0f2a52] dark:text-blue-400 block mb-0.5">🥗 Obiad:</span>
                        <p className="text-slate-700 dark:text-slate-300">{day.lunch}</p>
                      </div>

                      <div className="p-2.5 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-xl">
                        <span className="font-bold text-amber-600 dark:text-amber-400 block mb-0.5">🍎 Przekąska / Przedtreningówka:</span>
                        <p className="text-slate-700 dark:text-slate-300">{day.snack}</p>
                      </div>

                      <div className="p-2.5 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-xl">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-0.5">🍲 Kolacja:</span>
                        <p className="text-slate-700 dark:text-slate-300">{day.dinner}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT ITEMIZED SHOPPING LIST (5 COLS) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#c5cfdd] dark:border-[#243b5e] pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center space-x-2">
                  <ShoppingBag className="w-4 h-4 text-blue-600" />
                  <span>Tygodniowa Lista Zakupów AI</span>
                </h3>
                <p className="text-[11px] text-slate-500">Wyliczone dokładnie pod jadłospis 7-dniowy</p>
              </div>

              <div className="text-right">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Łączny Koszt</p>
                <p className="text-sm font-black text-[#0f2a52] dark:text-blue-400">{calculateTotalShoppingCost()} PLN</p>
              </div>
            </div>

            {/* Shopping List Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopyShoppingList}
                className="flex-1 py-2 px-3 bg-slate-100 dark:bg-[#132a4f] hover:bg-slate-200 text-slate-800 dark:text-white font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-1 border border-[#c5cfdd] dark:border-[#2b4973]"
              >
                {copiedNotice ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedNotice ? 'Skopiowano!' : 'Kopiuj Listę'}</span>
              </button>

              <button
                onClick={() => setIsCourierModalOpen(true)}
                className="flex-1 py-2.5 px-3 bg-[#1d4ed8] hover:bg-[#2563eb] text-white font-black text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-1 shadow-md"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Zamów Kuriera do Domu</span>
              </button>
            </div>

            {/* Itemized Categories list */}
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
              {planData.weeklyShoppingList.map((cat, idx) => (
                <div key={idx} className="space-y-2">
                  <h4 className="font-extrabold text-xs text-[#0f2a52] dark:text-blue-400 uppercase tracking-wider border-b border-slate-100 dark:border-[#243b5e]/80 pb-1">
                    {cat.category}
                  </h4>

                  <div className="space-y-1.5">
                    {cat.items.map((item, itemIdx) => {
                      const isChecked = !!checkedItems[item.name];
                      return (
                        <div
                          key={itemIdx}
                          onClick={() => toggleCheckItem(item.name)}
                          className={`p-2.5 rounded-2xl border text-xs cursor-pointer select-none transition-all flex items-center justify-between ${
                            isChecked
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-400 line-through'
                              : 'bg-[#f1f4f9] dark:bg-[#132a4f]/50 border-[#c5cfdd] dark:border-[#2b4973]/60 text-slate-800 dark:text-slate-200 hover:border-blue-500/40'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}}
                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-400 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold truncate">{item.name}</p>
                              <p className="text-[10px] text-slate-400">{item.quantity}</p>
                            </div>
                          </div>

                          <span className="text-[11px] font-black text-[#0f2a52] dark:text-blue-400 shrink-0 ml-2">
                            {item.estimatedCostPln} PLN
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* COURIER HOME DELIVERY MODAL */}
      {isCourierModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-2xl w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl space-y-5 my-8">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#c5cfdd] dark:border-[#243b5e] pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-[#173c73]/10 rounded-2xl border border-blue-500/20 text-blue-600">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-[#0a192f] dark:text-white">
                    Realizacja Zakupów przez Kuriera MTC Express
                  </h3>
                  <p className="text-xs text-slate-500">
                    Dostawa artykułów spożywczych i suplementów pod podany adres domowy.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCourierModalOpen(false)}
                className="p-2 bg-slate-100 dark:bg-[#132a4f] text-slate-400 hover:text-white rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* If Active Tracking exist, show live GPS courier status */}
            {activeTracking ? (
              <div className="space-y-5">
                {/* Status Header */}
                <div className="p-4 bg-gradient-to-r from-emerald-950 to-[#0b203f] rounded-2xl border border-emerald-500/30 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-xs font-black text-emerald-300">KURIER W TRASIE (LIVE GPS)</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-300">ID: {activeTracking.orderId}</span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Szacowany Czas Dostawy</p>
                      <p className="text-2xl font-black text-emerald-400">{activeTracking.etaMinutes} minut</p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Status Zamówienia</p>
                      <p className="text-xs font-black text-blue-400">
                        {activeTracking.step === 1 && '1/4 Przydzielono Kuriera Kamil'}
                        {activeTracking.step === 2 && '2/4 Kompletowanie produktów w sklepie'}
                        {activeTracking.step === 3 && '3/4 Kurier jedzie pod Twój adres'}
                        {activeTracking.step === 4 && '4/4 Dostarczono pod drzwi!'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar Steps */}
                <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold">
                  <div className={`p-2 rounded-xl border ${activeTracking.step >= 1 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                    1. Przydział
                  </div>
                  <div className={`p-2 rounded-xl border ${activeTracking.step >= 2 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                    2. Kompletowanie
                  </div>
                  <div className={`p-2 rounded-xl border ${activeTracking.step >= 3 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                    3. W trasie
                  </div>
                  <div className={`p-2 rounded-xl border ${activeTracking.step >= 4 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                    4. Odbiór
                  </div>
                </div>

                {/* Assigned Courier Card */}
                <div className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#1d4ed8] text-white font-black flex items-center justify-center text-sm shadow-md">
                      KN
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white">{activeTracking.courierName}</h4>
                      <p className="text-xs text-slate-500">{activeTracking.courierVehicle} • ★ {activeTracking.courierRating}</p>
                    </div>
                  </div>

                  <a
                    href={`tel:${activeTracking.courierPhone}`}
                    className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl flex items-center space-x-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Zadzwoń</span>
                  </a>
                </div>

                {/* Destination Address Confirmation */}
                <div className="p-3 bg-slate-100 dark:bg-[#132a4f]/40 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Adres Dostawy:</span>
                  <p className="font-bold text-[#0a192f] dark:text-white">{deliveryStreet}, {deliveryApt}, {deliveryPostal}</p>
                  <p className="text-slate-500 italic">Uwaga dla kuriera: "{courierNote}"</p>
                </div>

                <button
                  onClick={() => setActiveTracking(null)}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-2xl cursor-pointer"
                >
                  Zamknij Okno Śledzenia
                </button>
              </div>
            ) : (
              /* FORM STATE */
              <div className="space-y-4">
                {/* Step 1: Address Input */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-[#0f2a52] dark:text-blue-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>1. Adres Dostawy do Domu</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 font-bold block mb-1">Ulica i numer budynku</label>
                      <input
                        type="text"
                        value={deliveryStreet}
                        onChange={e => setDeliveryStreet(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-bold text-[#0a192f] dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 font-bold block mb-1">Mieszkanie / Piętro / Kod domofonu</label>
                      <input
                        type="text"
                        value={deliveryApt}
                        onChange={e => setDeliveryApt(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-bold text-[#0a192f] dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] text-slate-400 font-bold block mb-1">Kod pocztowy i Miasto</label>
                      <input
                        type="text"
                        value={deliveryPostal}
                        onChange={e => setDeliveryPostal(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-bold text-[#0a192f] dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] text-slate-400 font-bold block mb-1">Instrukcje dla Kuriera (Opcjonalnie)</label>
                      <input
                        type="text"
                        value={courierNote}
                        onChange={e => setCourierNote(e.target.value)}
                        placeholder="np. Zostaw pod drzwiami, zadzwoń przed dostawą..."
                        className="w-full px-3.5 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-bold text-[#0a192f] dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Choose Courier Service */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-extrabold text-xs text-[#0f2a52] dark:text-blue-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <Truck className="w-4 h-4" />
                    <span>2. Wybierz Dedykowanego Kuriera</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div
                      onClick={() => setSelectedCourier('mtc_express')}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCourier === 'mtc_express'
                          ? 'bg-[#173c73]/10 border-blue-500 text-[#0a192f] dark:text-white shadow-md'
                          : 'bg-[#f1f4f9] dark:bg-[#132a4f]/40 border-[#c5cfdd] dark:border-[#2b4973] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-black text-xs text-blue-600">MTC Express</span>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 font-bold text-[10px] rounded-full">15-25 min</span>
                      </div>
                      <p className="text-[11px] font-bold">Flota Rowerowa MTC</p>
                      <p className="text-[10px] text-slate-400 mt-1">Koszt: {calculateTotalShoppingCost() > 100 ? 'Darmowa (>100 zł)' : '4.99 zł'}</p>
                    </div>

                    <div
                      onClick={() => setSelectedCourier('glovo')}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCourier === 'glovo'
                          ? 'bg-amber-500/10 border-amber-500 text-[#0a192f] dark:text-white shadow-md'
                          : 'bg-[#f1f4f9] dark:bg-[#132a4f]/40 border-[#c5cfdd] dark:border-[#2b4973] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-black text-xs text-amber-500">Glovo / Wolt Partner</span>
                        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 font-bold text-[10px] rounded-full">25-35 min</span>
                      </div>
                      <p className="text-[11px] font-bold">Kurier Miejski</p>
                      <p className="text-[10px] text-slate-400 mt-1">Koszt: {calculateTotalShoppingCost() > 150 ? 'Darmowa (>150 zł)' : '6.50 zł'}</p>
                    </div>

                    <div
                      onClick={() => setSelectedCourier('inpost')}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCourier === 'inpost'
                          ? 'bg-amber-500/10 border-amber-500 text-[#0a192f] dark:text-white shadow-md'
                          : 'bg-[#f1f4f9] dark:bg-[#132a4f]/40 border-[#c5cfdd] dark:border-[#2b4973] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-black text-xs text-amber-400">InPost Kurier</span>
                        <span className="px-2 py-0.5 bg-slate-500/20 text-slate-300 font-bold text-[10px] rounded-full">Jutro rano</span>
                      </div>
                      <p className="text-[11px] font-bold">Dostawa Pod Drzwi</p>
                      <p className="text-[10px] text-slate-400 mt-1">Koszt: 7.99 zł</p>
                    </div>
                  </div>
                </div>

                {/* Step 3: Payment Method */}
                <div className="space-y-3 pt-2">
                  <h4 className="font-extrabold text-xs text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <CreditCard className="w-4 h-4" />
                    <span>3. Wybierz Metodę Płatności</span>
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {[
                      { id: 'blik', label: 'BLIK', sub: 'Szybki kod' },
                      { id: 'card', label: 'Karta', sub: 'Visa / Mastercard' },
                      { id: 'cod', label: 'Przy odbiorze', sub: 'Gotówka/Karta u kuriera' },
                      { id: 'crypto', label: 'MTC Token / SOL', sub: 'Krypto Web3' }
                    ].map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPaymentMethod(p.id as any)}
                        className={`p-3 rounded-2xl border font-bold text-left cursor-pointer transition-all ${
                          paymentMethod === p.id
                            ? 'bg-emerald-500/10 border-emerald-500 text-[#0a192f] dark:text-white'
                            : 'bg-[#f1f4f9] dark:bg-[#132a4f]/40 border-[#c5cfdd] dark:border-[#2b4973] text-slate-500'
                        }`}
                      >
                        <span className="block text-xs font-black">{p.label}</span>
                        <span className="text-[10px] text-slate-400 font-normal">{p.sub}</span>
                      </button>
                    ))}
                  </div>

                  {paymentMethod === 'blik' && (
                    <div className="p-3 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973] flex items-center space-x-3">
                      <QrCode className="w-6 h-6 text-emerald-500" />
                      <div className="flex-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase block">Wpisz kod BLIK z aplikacji bankowej:</label>
                        <input
                          type="text"
                          value={blikCode}
                          onChange={e => setBlikCode(e.target.value)}
                          placeholder="6 cyfr..."
                          className="w-full px-3 py-1.5 bg-white dark:bg-[#0c1e38] border border-slate-300 dark:border-[#2b4973] rounded-xl text-xs font-mono font-bold tracking-widest text-[#0a192f] dark:text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Summary & Dispatch Order Button */}
                <div className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/80 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/80 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">Wartość produktów:</span>
                    <span className="text-[#0a192f] dark:text-white">{calculateTotalShoppingCost()} PLN</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">Dostawa kurierem ({selectedCourier}):</span>
                    <span className="text-[#0a192f] dark:text-white">{getDeliveryFee() === 0 ? 'DARMOWA' : `${getDeliveryFee()} PLN`}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm font-black border-t border-[#c5cfdd] dark:border-[#2b4973] pt-2 text-[#0f2a52] dark:text-blue-400">
                    <span>Łączna kwota do zapłaty:</span>
                    <span>{calculateTotalShoppingCost() + getDeliveryFee()} PLN</span>
                  </div>

                  <button
                    onClick={handleConfirmCourierDeliveryOrder}
                    disabled={isSubmittingOrder}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-[#173c73] to-[#1d4ed8] hover:from-emerald-400 hover:to-blue-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg cursor-pointer transition-all flex items-center justify-center space-x-2"
                  >
                    <Truck className="w-4 h-4 text-slate-950" />
                    <span>{isSubmittingOrder ? 'Wysyłanie zgłoszenia do kuriera...' : 'Potwierdź i Zamów Kuriera do Domu'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

