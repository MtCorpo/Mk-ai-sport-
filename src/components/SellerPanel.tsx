import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { mockProducts } from '../mockData';
import { Product } from '../types';
import {
  Store,
  Plus,
  Package,
  DollarSign,
  TrendingUp,
  Tag,
  CheckCircle2
} from 'lucide-react';

export const SellerPanel: React.FC = () => {
  const { currentCountry } = useApp();

  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('MTC Kropelka Brand');
  const [category, setCategory] = useState('Odzież męska');
  const [price, setPrice] = useState('149.00');
  const [stock, setStock] = useState('50');
  const [description, setDescription] = useState('Oficjalny produkt sportowy MTC Kropelka');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    const newProd: Product = {
      id: 'p_' + Date.now(),
      title,
      brand,
      category,
      price: Number(price),
      currency: currentCountry.currency,
      description,
      stockQuantity: Number(stock),
      inStock: true,
      images: ['https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'],
      sku: 'SKU-' + Math.floor(Math.random() * 90000 + 10000),
      deliveryTimeDays: '1-2 dni',
      rating: 5.0,
      reviewsCount: 1,
      colors: ['Czarny', 'Niebieski'],
      sizes: ['S', 'M', 'L', 'XL'],
      tags: ['sport', 'mtc']
    };
    setProducts([newProd, ...products]);
    setTitle('');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-[#173c73] text-white rounded-2xl shadow-lg shadow-emerald-500/20">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0a192f] dark:text-white">Panel Sprzedawcy / Partnera</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dodawaj własne produkty sportowe i dystrybuuj je na 192 kraje w Global Marketplace.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Submission Form */}
        <div className="bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Dodaj Nowy Produkt Do Sklepu</h3>

          <form onSubmit={handleAddProduct} className="space-y-3">
            <div>
              <label className="text-[10px] text-slate-400 font-semibold uppercase">Nazwa Produktu</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="np. Koszulka Termoaktywna MTC"
                className="w-full mt-1 p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 font-semibold uppercase">Kategoria</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white"
                >
                  <option value="Odzież męska">Odzież męska</option>
                  <option value="Odzież damska">Odzież damska</option>
                  <option value="Obuwie">Obuwie</option>
                  <option value="Rowery">Rowery</option>
                  <option value="Hulajnogi elektryczne">Hulajnogi elektryczne</option>
                  <option value="Smartwatche">Smartwatche</option>
                  <option value="Suplementy">Suplementy</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-semibold uppercase">Cena ({currentCountry.currencySymbol})</label>
                <input
                  type="text"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-semibold uppercase">Opis Produktu</label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#f1f4f9] dark:bg-[#132a4f] border border-[#c5cfdd] dark:border-[#2b4973] text-xs text-[#0a192f] dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg cursor-pointer transition-all flex items-center justify-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Opublikuj W Sklepie (192 Kraje)</span>
            </button>
          </form>
        </div>

        {/* Existing Products List */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0c1e38] p-6 rounded-3xl border border-[#c5cfdd] dark:border-[#243b5e] shadow-xl space-y-4">
          <h3 className="font-extrabold text-sm text-[#0a192f] dark:text-white">Moja Oferta Sprzedawcy</h3>

          <div className="space-y-3">
            {products.map(p => (
              <div key={p.id} className="p-4 bg-[#f1f4f9] dark:bg-[#132a4f]/50 rounded-2xl border border-[#c5cfdd] dark:border-[#2b4973]/60 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img src={p.images[0]} alt={p.title} className="w-12 h-12 rounded-xl object-cover" />
                  <div>
                    <h4 className="font-bold text-xs text-[#0a192f] dark:text-white">{p.title}</h4>
                    <p className="text-[10px] text-slate-400">{p.category} • SKU: {p.sku}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-black text-xs text-[#0f2a52] dark:text-blue-400">{currentCountry.currencySymbol} {p.price.toFixed(2)}</p>
                  <p className="text-[10px] text-emerald-500 font-bold">{p.stockQuantity} szt. w magazynie</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
