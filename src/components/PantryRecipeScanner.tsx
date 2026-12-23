import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Camera,
  Sparkles,
  Utensils,
  Plus,
  Trash2,
  Clock,
  Flame,
  CheckCircle2,
  ShoppingBag,
  ChefHat,
  Info,
  ArrowRight,
  Upload,
  Check,
  Zap,
  Tag
} from 'lucide-react';

interface Recipe {
  id: string;
  title: string;
  prepTimeMinutes: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  ingredientsUsed: string[];
  missingIngredients: string[];
  instructions: string[];
  athleteBenefits: string;
}

interface PantryScannerResult {
  detectedIngredients: string[];
  suggestedRecipes: Recipe[];
}

export const PantryRecipeScanner: React.FC = () => {
  const { user, addToCart, currentCountry } = useApp();

  const [ingredientsText, setIngredientsText] = useState('Jajka, pierś z kurczaka, ryż basmati, twaróg chudy, banany, brokuły, oliwa z oliwek, pomidory');
  const [ingredientTags, setIngredientTags] = useState<string[]>([
    'Jajka',
    'Pierś z kurczaka',
    'Ryż basmati',
    'Twaróg chudy',
    'Banany',
    'Brokuły',
    'Oliwa z oliwek',
    'Pomidory'
  ]);
  const [newTag, setNewTag] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
  const [activeRecipeModal, setActiveRecipeModal] = useState<Recipe | null>(null);
  const [addedToShoppingNotice, setAddedToShoppingNotice] = useState<string | null>(null);

  const [scanResult, setScanResult] = useState<PantryScannerResult | null>({
    detectedIngredients: ['Jajka', 'Pierś z kurczaka', 'Ryż basmati', 'Twaróg', 'Banany', 'Brokuły'],
    suggestedRecipes: [
      {
        id: 'r1',
        title: 'Aromatyczny Kurczak w Ziołach z Ryżem i Brokułami MTC',
        prepTimeMinutes: 20,
        calories: 680,
        proteinGrams: 52,
        carbsGrams: 75,
        fatsGrams: 14,
        ingredientsUsed: ['300g piersi z kurczaka', '100g ryżu basmati', '150g brokułów', '10ml oliwy'],
        missingIngredients: ['Zioła prowansalskie', 'Świeży czosnek'],
        instructions: [
          'Ugotuj ryż basmati w osolonej wodzie MTC Kropelka.',
          'Pokrój pierś z kurczaka w kostkę i podsmaż na patelni z oliwą z oliwek oraz ziołami.',
          'Ugotuj brokuły na parze przez 5 minut, aby zachowały maksymalną ilość witamin C i K.',
          'Połącz składniki na talerzu i dopraw szczyptą soli morskiej.'
        ],
        athleteBenefits: 'Doskonałe proporcje białka i węglowodanów do szybkiej resyntezy glikogenu po treningu.'
      },
      {
        id: 'r2',
        title: 'Białkowy Omlet Maratonki z Bananem i Twarogiem',
        prepTimeMinutes: 12,
        calories: 520,
        proteinGrams: 42,
        carbsGrams: 58,
        fatsGrams: 12,
        ingredientsUsed: ['3 jajka', '150g twarogu chudego', '1 dojrzały banan', '10g masła'],
        missingIngredients: ['Cynamon Cejloński'],
        instructions: [
          'Roztrzep jajka z twarogiem na gładką masę.',
          'Wylej masę na rozgrzaną patelnię i smaż na wolnym ogniu pod przykryciem.',
          'Ułóż plasterki bananas na wierzchu omleta przed złożeniem.',
          'Podawaj ze szklanką wody mineralnej MTC.'
        ],
        athleteBenefits: 'Lekkostrawne białko kazeinowe i podwójne źródło energii bez obciążania żołądka.'
      },
      {
        id: 'r3',
        title: 'Fit Szakszuka ze Świeżymi Pomidorami & Jajkami w Koszulce',
        prepTimeMinutes: 15,
        calories: 440,
        proteinGrams: 28,
        carbsGrams: 32,
        fatsGrams: 22,
        ingredientsUsed: ['3 jajka', '2 dojrzałe pomidory', '1/2 cebuli', '10ml oliwy'],
        missingIngredients: ['Szczypiorek', 'Papryka wędzona'],
        instructions: [
          'Podsmaż cebulę i pokrojone pomidory, aż utworzą gęsty sos.',
          'Zrób wgłębienia w sosie i wbij jajka.',
          'Dusz pod przykryciem przez 4-5 minut do ścięcia białek.'
        ],
        athleteBenefits: 'Bogactwo likopenu, antyoksydantów i potasu zapobiegającego skurczom mięśni.'
      }
    ]
  });

  const handleAddTag = () => {
    if (newTag.trim() && !ingredientTags.includes(newTag.trim())) {
      const updated = [...ingredientTags, newTag.trim()];
      setIngredientTags(updated);
      setIngredientsText(updated.join(', '));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    const updated = ingredientTags.filter(t => t !== tag);
    setIngredientTags(updated);
    setIngredientsText(updated.join(', '));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScanPantry = async () => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/ai/pantry-meal-scanner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredientsText: ingredientTags.join(', '),
          imageUrl: uploadedImagePreview,
          fitnessGoal: user.fitnessGoal,
          targetCalories: 2700
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        setScanResult(data.data);
      }
    } catch (err) {
      console.error('Scan Pantry Error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleAddMissingToCart = (item: string) => {
    addToCart({
      id: 'prod_missing_' + Date.now(),
      title: `Produkt Dieta: ${item}`,
      description: 'Oficjalnie rekomendowany dodatek do potrawy diety maratońskiej MTC.',
      price: 8.5,
      category: 'Suplementy & Izotoniki',
      images: ['https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=400'],
      country: 'Polska'
    });
    setAddedToShoppingNotice(`Dodano "${item}" do koszyka!`);
    setTimeout(() => setAddedToShoppingNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-[#0b203f] to-[#061326] rounded-3xl p-6 border border-emerald-500/30 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/30">
              <Camera className="w-3.5 h-3.5" />
              <span>SKANOWANIE FOTO & TEKSTOWE SKŁADNIKÓW</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              Skaner Lodówki AI & Przepisy z Dostępnych Produktów
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Nie marnuj jedzenia! Wpisz lub zrób zdjęcie produktów dostępnych w domu, a AI stworzy zbilansowany posiłek dopasowany do Twoich celów sportowych.
            </p>
          </div>

          <button
            onClick={handleScanPantry}
            disabled={isScanning}
            className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center space-x-2 shrink-0"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>{isScanning ? 'Skanowanie Lodówki AI...' : 'Zeskanuj i Wygeneruj Przepisy'}</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid: Photo Upload & Tag Editor */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Photo Upload Box */}
        <div className="bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white mb-1 flex items-center space-x-2">
              <Camera className="w-4 h-4 text-emerald-500" />
              <span>Zdjęcie Lodówki / Spiżarni</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Aparat rozpoznaje warzywa, nabiał, mięsa i owoce ze zdjęcia.
            </p>

            <div className="relative border-2 border-dashed border-slate-300 dark:border-[#2b4973] rounded-2xl p-4 text-center hover:border-emerald-500 transition-colors cursor-pointer bg-[#f1f4f9] dark:bg-[#132a4f]/50">
              {uploadedImagePreview ? (
                <div className="relative group">
                  <img src={uploadedImagePreview} alt="Fridge preview" className="w-full h-36 object-cover rounded-xl" />
                  <button
                    onClick={() => setUploadedImagePreview(null)}
                    className="absolute top-2 right-2 p-1.5 bg-rose-600 text-white rounded-full text-xs"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center space-y-2 py-4">
                  <Upload className="w-8 h-8 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Dodaj zdjęcie lodówki</span>
                  <span className="text-[10px] text-slate-400">JPG, PNG lub zrób zdjęcie telefonem</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <p className="text-[10px] text-slate-400 mt-3 text-center">
            Przykładowe wykrycie: 3x Jajka, 200g Kurczak, 1x Brokuł
          </p>
        </div>

        {/* Tag Editor Box */}
        <div className="md:col-span-2 bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white flex items-center space-x-2">
                <Utensils className="w-4 h-4 text-emerald-500" />
                <span>Lista Dostępnych Składników ({ingredientTags.length})</span>
              </h3>
              <p className="text-xs text-slate-500">
                Możesz ręcznie dodawać lub usuwać produkty przed wygenerowaniem.
              </p>
            </div>

            <button
              onClick={() => {
                setIngredientTags([]);
                setIngredientsText('');
              }}
              className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
            >
              Wyczyść wszystko
            </button>
          </div>

          {/* Add Tag Form */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder="Wpisz składnik np. 'Owoce leśne', 'Sos sojowy'..."
              value={newTag}
              onChange={e => setNewTag(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              className="flex-1 px-4 py-2.5 bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] rounded-2xl text-xs font-medium text-[#0a192f] dark:text-white"
            />
            <button
              onClick={handleAddTag}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl cursor-pointer transition-colors flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Dodaj</span>
            </button>
          </div>

          {/* Tags Cloud */}
          <div className="flex flex-wrap gap-2 pt-2 min-h-[80px] p-3 bg-[#f1f4f9] dark:bg-[#132a4f]/40 rounded-2xl border border-[#c5cfdd]/60 dark:border-[#243b5e]">
            {ingredientTags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold text-xs rounded-xl border border-emerald-500/30"
              >
                <span>{tag}</span>
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-rose-500 transition-colors ml-1 cursor-pointer"
                >
                  ✕
                </button>
              </span>
            ))}
            {ingredientTags.length === 0 && (
              <p className="text-xs text-slate-400 italic">Brak wpisanych składników. Dodaj produkty powyżej!</p>
            )}
          </div>
        </div>
      </div>

      {/* Notice Bar */}
      {addedToShoppingNotice && (
        <div className="p-3 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-2xl text-xs font-bold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{addedToShoppingNotice}</span>
          </div>
        </div>
      )}

      {/* RECIPES RESULTS GRID */}
      {scanResult && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-[#0a192f] dark:text-white flex items-center space-x-2">
              <ChefHat className="w-5 h-5 text-emerald-500" />
              <span>Sugerowane Posiłki High Performance AI ({scanResult.suggestedRecipes.length})</span>
            </h3>
            <span className="text-xs text-slate-500">Wyliczone makro pod cel: {user.fitnessGoal}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {scanResult.suggestedRecipes.map(recipe => (
              <div
                key={recipe.id}
                className="bg-white dark:bg-[#0c1e38] rounded-3xl p-5 border border-[#c5cfdd] dark:border-[#243b5e] hover:border-emerald-500/40 transition-all shadow-xl flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-extrabold text-sm text-[#0a192f] dark:text-white leading-snug">
                      {recipe.title}
                    </h4>
                    <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black text-[10px] rounded-full border border-emerald-500/20 shrink-0 flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{recipe.prepTimeMinutes} min</span>
                    </span>
                  </div>

                  {/* Macros Bar */}
                  <div className="grid grid-cols-4 gap-1 p-2 bg-[#f1f4f9] dark:bg-[#132a4f]/60 rounded-2xl text-center border border-[#c5cfdd]/60 dark:border-[#2b4973]/60">
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Kalorie</p>
                      <p className="text-xs font-black text-[#0a192f] dark:text-white">{recipe.calories}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-blue-400 font-bold uppercase">Białko</p>
                      <p className="text-xs font-black text-blue-400">{recipe.proteinGrams}g</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-blue-400 font-bold uppercase">Węgle</p>
                      <p className="text-xs font-black text-blue-400">{recipe.carbsGrams}g</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-amber-400 font-bold uppercase">Tłuszcze</p>
                      <p className="text-xs font-black text-amber-400">{recipe.fatsGrams}g</p>
                    </div>
                  </div>

                  {/* Athlete Benefits */}
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
                    <span className="font-bold block mb-0.5">Korzyść dla Treningu:</span>
                    {recipe.athleteBenefits}
                  </div>

                  {/* Ingredients Used & Missing */}
                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-slate-700 dark:text-slate-300">Wykorzystane z Twojej lodówki:</p>
                    <div className="flex flex-wrap gap-1">
                      {recipe.ingredientsUsed.map((ing, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-[#132a4f] text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-semibold">
                          ✓ {ing}
                        </span>
                      ))}
                    </div>

                    {recipe.missingIngredients.length > 0 && (
                      <div className="pt-2">
                        <p className="font-bold text-amber-600 dark:text-amber-400 text-[11px]">Brakujące dodatki:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {recipe.missingIngredients.map((ing, i) => (
                            <button
                              key={i}
                              onClick={() => handleAddMissingToCart(ing)}
                              className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 rounded-lg text-[10px] font-bold border border-amber-500/30 flex items-center space-x-1 cursor-pointer transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              <span>{ing} (Kup MTC)</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* View Cooking Recipe Button */}
                <button
                  onClick={() => setActiveRecipeModal(recipe)}
                  className="mt-4 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-2xl shadow-md transition-colors cursor-pointer flex items-center justify-center space-x-2"
                >
                  <ChefHat className="w-4 h-4" />
                  <span>Sposób Przygotowania</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cooking Modal */}
      {activeRecipeModal && (
        <div className="fixed inset-0 z-50 bg-[#061326]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#0c1e38] rounded-3xl max-w-lg w-full p-6 border border-[#c5cfdd] dark:border-[#243b5e] shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-[#c5cfdd] dark:border-[#243b5e] pb-3">
              <div>
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-wider">Przepis Krok po Kroku</span>
                <h3 className="font-extrabold text-lg text-[#0a192f] dark:text-white">{activeRecipeModal.title}</h3>
              </div>
              <button
                onClick={() => setActiveRecipeModal(null)}
                className="p-1.5 bg-slate-100 dark:bg-[#132a4f] text-slate-400 hover:text-white rounded-xl cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              <h4 className="font-bold text-xs text-[#0a192f] dark:text-white uppercase">Instrukcja Przygotowania:</h4>
              <ol className="space-y-2 text-xs">
                {activeRecipeModal.instructions.map((step, idx) => (
                  <li key={idx} className="flex items-start space-x-2 p-2.5 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-xl border border-[#c5cfdd]/60 dark:border-[#2b4973]/60">
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <button
              onClick={() => setActiveRecipeModal(null)}
              className="w-full py-3 bg-[#0b203f] dark:bg-[#132a4f] text-white font-bold text-xs rounded-2xl hover:bg-slate-800 cursor-pointer"
            >
              Zamknij Przepis
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
