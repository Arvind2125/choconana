import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, Sparkles, Check, Flame, AlertCircle } from 'lucide-react';
import { PRESET_IMAGES, CATEGORIES, formatRupiah } from '../services/api';

export default function AdminMenuModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isEditing = false
}) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Crispy Roll',
    price: '',
    description: '',
    badge: 'Best Seller',
    image: PRESET_IMAGES[0].url,
    isAvailable: true,
    stock: 0
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'Crispy Roll',
        price: initialData.price || '',
        description: initialData.description || '',
        badge: initialData.badge || '',
        image: initialData.image || PRESET_IMAGES[0].url,
        isAvailable: initialData.isAvailable !== undefined ? initialData.isAvailable : true,
        stock: initialData.stock ?? 0
      });
    } else {
      setFormData({
        name: '',
        category: 'Crispy Roll',
        price: '',
        description: '',
        badge: 'Best Seller',
        image: PRESET_IMAGES[0].url,
        isAvailable: true,
        stock: 0
      });
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Nama menu tidak boleh kosong');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setError('Harga harus berupa angka lebih dari 0');
      return;
    }
    if (!formData.category.trim()) {
      setError('Kategori harus dipilih');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await onSubmit({
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock)
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan menu');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 my-8">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2B1810] to-[#452215] text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#F59E0B] text-[#2B1810] flex items-center justify-center font-bold text-xl">
              {isEditing ? '✏️' : '✨'}
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black">
                {isEditing ? 'Edit Menu Choconana' : 'Tambah Menu Baru'}
              </h3>
              <p className="text-xs text-[#FDE68A]">
                {isEditing ? 'Perbarui data menu yang ditampilkan di website customer' : 'Isi form di bawah untuk membuat varian menu lezat baru'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Inputs (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              
              {/* Nama Menu */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Nama Menu <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Choco Banana Crispy Roll"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  required
                />
              </div>

              {/* Kategori & Harga Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B] bg-white"
                  >
                    {CATEGORIES.filter(c => c !== 'Semua').map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Harga (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="18000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Jumlah Stok</label>
                <input type="number" min="0" step="1" required value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]" />
                <p className="mt-1 text-xs text-gray-500">Stok berkurang otomatis saat pelanggan berhasil memesan.</p>
              </div>

              {/* Badge Pilihan */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Badge Promosi (Opsional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Best Seller', 'Favorit', 'Menu Baru', 'Rekomendasi', 'Promo', ''].map((badgeText) => (
                    <button
                      key={badgeText || 'none'}
                      type="button"
                      onClick={() => setFormData({ ...formData, badge: badgeText })}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        formData.badge === badgeText
                          ? 'bg-[#3B1E13] text-[#FDE68A] border-[#3B1E13]'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {badgeText ? badgeText : 'Tanpa Badge'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Deskripsi Menu
                </label>
                <textarea
                  rows="3"
                  placeholder="Jelaskan kelezatan rasa, kerenyahan kulit lumpia, lelehan cokelat, atau topping pisang..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              </div>

              {/* Status Ketersediaan */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/60">
                <div>
                  <span className="text-sm font-bold text-[#2B1810] block">Ketersediaan Stok</span>
                  <span className="text-xs text-[#78350F]">
                    {formData.isAvailable ? 'Menu aktif dan dapat dipesan pelanggan' : 'Menu ditandai "Habis"'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    formData.isAvailable ? 'bg-[#10B981]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                      formData.isAvailable ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

            </div>

            {/* Right Column: Image URL & Live Card Preview (5 cols) */}
            <div className="md:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  URL Foto Menu
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              </div>

              {/* Quick Image Presets */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">
                  Pilih Cepat Foto Preset Siap Pakai:
                </label>
                <div className="grid grid-cols-3 gap-1.5 max-h-36 overflow-y-auto p-1 bg-gray-50 rounded-xl border border-gray-200">
                  {PRESET_IMAGES.map((preset, idx) => (
                    <div
                      key={idx}
                      onClick={() => setFormData({ ...formData, image: preset.url })}
                      className={`cursor-pointer rounded-lg overflow-hidden border-2 relative group h-14 ${
                        formData.image === preset.url ? 'border-[#F59E0B] ring-2 ring-[#F59E0B]/50' : 'border-transparent'
                      }`}
                      title={preset.name}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                      {formData.image === preset.url && (
                        <div className="absolute inset-0 bg-[#F59E0B]/30 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white drop-shadow-md" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Preview Card */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 flex items-center">
                  <Sparkles className="w-3.5 h-3.5 mr-1 text-[#F59E0B]" /> Live Preview di Katalog:
                </label>
                <div className="bg-[#FFFDF9] rounded-2xl p-3 border border-[#FED7AA] shadow-sm">
                  <div className="relative h-28 rounded-xl overflow-hidden bg-gray-100">
                    <img
                      src={formData.image || PRESET_IMAGES[0].url}
                      alt="preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = PRESET_IMAGES[0].url; }}
                    />
                    {formData.badge && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#F59E0B] text-[#2B1810] shadow-xs">
                        {formData.badge}
                      </span>
                    )}
                    {!formData.isAvailable && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="text-white text-xs font-bold bg-rose-600 px-2.5 py-0.5 rounded-full">
                          Habis
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <span className="text-[10px] font-semibold text-[#D97706] uppercase">
                      {formData.category}
                    </span>
                    <h5 className="font-bold text-xs text-[#2B1810] truncate">
                      {formData.name || 'Nama Menu Baru'}
                    </h5>
                    <p className="font-black text-xs text-[#78350F] mt-0.5">
                      {formData.price ? formatRupiah(formData.price) : 'Rp 0'}
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#2B1810] font-black text-sm shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center space-x-2"
            >
              {isSubmitting ? (
                <span>Menyimpan...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isEditing ? 'Simpan Perubahan' : 'Terbitkan Menu'}</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
