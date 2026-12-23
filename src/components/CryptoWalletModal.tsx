import React from 'react';
import { useApp } from '../context/AppContext';
import { WalletManager } from './WalletManager';
import { X } from 'lucide-react';

export const CryptoWalletModal: React.FC = () => {
  const {
    isWalletModalOpen,
    setIsWalletModalOpen
  } = useApp();

  if (!isWalletModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061326]/85 backdrop-blur-md p-3 sm:p-5 animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0b203f] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-white my-auto max-h-[92vh] overflow-y-auto">
        <button
          onClick={() => setIsWalletModalOpen(false)}
          className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-white bg-[#061326]/80 hover:bg-slate-800 rounded-2xl transition-all cursor-pointer border border-slate-800"
          title="Zamknij"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-2 sm:p-4">
          <WalletManager />
        </div>
      </div>
    </div>
  );
};
