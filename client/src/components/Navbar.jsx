import React from 'react';
import { ShoppingBag, ShieldCheck, Sparkles, Store, ExternalLink, RefreshCw } from 'lucide-react';
import { formatRupiah } from '../services/api';

export default function Navbar({
  currentView,
  setCurrentView,
  cartCount,
  cartTotal,
  onOpenCart,
  isConnected
}) {
  const openSeparateTab = (view) => {
    const url = view === 'admin' ? `${window.location.origin}/#admin` : `${window.location.origin}/#catalog`;
    window.open(url, '_blank');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-[#FDE68A]/60 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <div 
            onClick={() => setCurrentView('catalog')}
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#78350F] flex items-center justify-center shadow-lg group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300">
              <span className="text-2xl animate-bounce">🍌</span>
              <span className="absolute -bottom-1 -right-1 text-sm">🍫</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-black tracking-tight text-[#2B1810] font-brand">
                  CHOCO<span className="text-[#D97706]">NANA</span>
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                  <Sparkles className="w-3 h-3 mr-1 text-[#F59E0B]" /> Crispy & Lumer
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#78350F]/75 hidden sm:block">
                Premium Belgian Chocolate & Banana Delicacy
              </p>
            </div>
          </div>

          {/* Live Sync Badge */}
          <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#059669]"></span>
            </span>
            <span>Sinkronisasi Real-Time</span>
          </div>

          {/* Dual Website Switcher & Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* View Switcher Pill */}
            <div className="bg-[#FFF7ED] p-1 rounded-xl border border-[#FED7AA] flex items-center shadow-inner">
              <button
                onClick={() => setCurrentView('catalog')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  currentView === 'catalog'
                    ? 'bg-[#3B1E13] text-white shadow-md'
                    : 'text-[#78350F] hover:text-[#3B1E13] hover:bg-[#FEEBC8]'
                }`}
                title="Buka Website Customer (Katalog)"
              >
                <Store className="w-4 h-4 text-[#FBBF24]" />
                <span>Customer</span>
              </button>

              <button
                onClick={() => setCurrentView('admin')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  currentView === 'admin'
                    ? 'bg-[#3B1E13] text-white shadow-md'
                    : 'text-[#78350F] hover:text-[#3B1E13] hover:bg-[#FEEBC8]'
                }`}
                title="Buka Website Admin (CRUD)"
              >
                <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
                <span>Admin</span>
              </button>
            </div>

            {/* Open in separate tab button */}
            <button
              onClick={() => openSeparateTab(currentView === 'catalog' ? 'admin' : 'catalog')}
              className="hidden lg:flex items-center space-x-1 px-2.5 py-1.5 text-xs text-[#78350F] bg-white border border-[#E5E7EB] hover:border-[#D97706] rounded-lg transition-colors"
              title="Buka portal pasangan di tab browser baru untuk memantau sinkronisasi langsung"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Buka Tab Baru</span>
            </button>

            {/* Shopping Cart Button (Customer view only) */}
            {currentView === 'catalog' && (
              <button
                onClick={onOpenCart}
                className="relative flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#2B1810] font-bold text-sm shadow-md hover:shadow-lg hover:from-[#FBBF24] hover:to-[#F59E0B] active:scale-95 transition-all duration-200"
              >
                <ShoppingBag className="w-4 h-4 text-[#2B1810]" />
                <span className="hidden sm:inline">Keranjang</span>
                {cartCount > 0 && (
                  <span className="flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-[#2B1810] text-[#FDE68A] text-xs font-bold ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
