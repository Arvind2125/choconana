import React, { useState } from 'react';
import { X, Star, ShoppingBag, Check, Flame, ShieldAlert } from 'lucide-react';
import { formatRupiah } from '../services/api';

export default function MenuDetailModal({ menu, isOpen, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  if (!isOpen || !menu) return null;

  const handleAdd = () => {
    if (!menu.isAvailable) return;
    onAddToCart(menu, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white text-gray-700 hover:text-black shadow-md transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Header */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-[#2B1810]">
          <img
            src={menu.image}
            alt={menu.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {menu.badge && (
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#F59E0B] text-[#2B1810] shadow-md flex items-center">
                <Flame className="w-3.5 h-3.5 mr-1 text-red-600" />
                {menu.badge}
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-[#2B1810] backdrop-blur-md">
              {menu.category}
            </span>
          </div>

          {/* Title & Price on Image */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h3 className="text-2xl font-black">{menu.name}</h3>
            <p className="text-xl font-bold text-[#FDE68A] mt-1">
              {formatRupiah(menu.price)}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Rating & Sold Stats */}
          <div className="flex items-center space-x-4 text-xs font-semibold text-gray-600 pb-3 border-b border-gray-100">
            <div className="flex items-center text-[#D97706]">
              <Star className="w-4 h-4 fill-current mr-1" />
              <span>{menu.rating || 4.9} / 5.0</span>
            </div>
            <span>•</span>
            <span>{menu.sold || 100}+ Porsi Terjual</span>
            <span>•</span>
            <span className={menu.isAvailable ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
              {menu.isAvailable ? '● Stok Tersedia' : '✕ Stok Habis'}
            </span>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-[#92400E] uppercase tracking-wider mb-1.5">Deskripsi Rasa</h4>
            <p className="text-sm text-gray-700 leading-relaxed">
              {menu.description || 'Kelezatan pisang pilihan berpadu dengan cokelat lumer khas Choconana yang bikin nagih.'}
            </p>
          </div>

          {/* Highlights */}
          <div className="grid grid-cols-2 gap-2 text-xs text-[#78350F] bg-[#FFFBEB] p-3 rounded-2xl border border-[#FDE68A]/60">
            <div className="flex items-center space-x-1.5">
              <span>✨</span>
              <span>100% Cokelat Belgia</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span>🍌</span>
              <span>Pisang Raja Pilihan</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span>🔥</span>
              <span>Digoreng/Disajikan Segar</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span>👌</span>
              <span>Garansi Renyah & Manis</span>
            </div>
          </div>

          {/* Action Area */}
          <div className="pt-2 flex items-center space-x-4">
            {/* Quantity Selector */}
            {menu.isAvailable && (
              <div className="flex items-center border border-gray-200 rounded-2xl p-1 bg-gray-50">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-xl bg-white text-gray-800 font-bold shadow-xs hover:bg-gray-100 flex items-center justify-center"
                >
                  -
                </button>
                <span className="w-10 text-center font-bold text-sm text-[#2B1810]">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 rounded-xl bg-white text-gray-800 font-bold shadow-xs hover:bg-gray-100 flex items-center justify-center"
                >
                  +
                </button>
              </div>
            )}

            {/* Add to Cart Button */}
            <button
              onClick={handleAdd}
              disabled={!menu.isAvailable || isAdded}
              className={`flex-1 py-3.5 px-6 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2 ${
                !menu.isAvailable
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : isAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#3B1E13] text-[#FDE68A] hover:bg-[#2B1810] hover:shadow-lg active:scale-98'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Berhasil Ditambahkan!</span>
                </>
              ) : !menu.isAvailable ? (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Menu Sedang Habis</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Tambahkan ({formatRupiah(menu.price * quantity)})</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
