import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ShoppingBag, 
  Flame, 
  Star, 
  Eye, 
  Plus, 
  Sparkles, 
  Award, 
  ShieldCheck, 
  Clock, 
  Heart,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { CATEGORIES, formatRupiah } from '../services/api';

export default function CustomerCatalog({
  menus,
  onAddToCart,
  onOpenQuickView,
  onOpenCart,
  cartCount
}) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [likedMenus, setLikedMenus] = useState({});

  // Filter & Sort Logic
  const filteredMenus = useMemo(() => {
    let result = [...menus];

    if (selectedCategory !== 'Semua') {
      result = result.filter(
        (m) => m.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.description && m.description.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      // popular by sold count
      result.sort((a, b) => (b.sold || 0) - (a.sold || 0));
    }

    return result;
  }, [menus, selectedCategory, searchQuery, sortBy]);

  const toggleLike = (id, e) => {
    e.stopPropagation();
    setLikedMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative min-h-screen pb-24">
      
      {/* HERO SECTION */}
      <section className="relative pt-8 pb-16 lg:pt-14 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs sm:text-sm font-bold shadow-xs animate-floating">
                <span className="text-base">🍌</span>
                <span>Sensasi Pisang Cokelat Lumer No. 1 di Kota</span>
                <span className="text-base">🍫</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#2B1810] tracking-tight leading-tight">
                Gigitan Renyah, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D97706] via-[#B45309] to-[#78350F]">
                  Lelehan Cokelat
                </span>{' '}
                Bikin Nagih!
              </h1>

              <p className="text-base sm:text-lg text-[#5C3220] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Dibuat dari pisang raja manis alami pilihan, dibalut kulit super renyah dengan siraman cokelat Belgia premium yang melimpah. Nikmati setiap kelezatan hangat & bekunya!
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#menu-catalog"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#D97706] to-[#78350F] text-white font-extrabold text-base shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-5 h-5 text-[#FDE68A]" />
                  <span>Pesan Sekarang</span>
                </a>
                <button
                  onClick={onOpenCart}
                  className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white border-2 border-[#FED7AA] text-[#3B1E13] font-bold text-base hover:bg-[#FFF7ED] hover:border-[#D97706] transition-all flex items-center justify-center space-x-2 shadow-xs"
                >
                  <ShoppingBag className="w-5 h-5 text-[#D97706]" />
                  <span>Lihat Keranjang ({cartCount})</span>
                </button>
              </div>

              {/* Quick Social Proof */}
              <div className="pt-4 flex items-center justify-center lg:justify-start space-x-6 text-xs sm:text-sm font-semibold text-[#78350F]">
                <div className="flex items-center space-x-1.5">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span>4.9 / 5.0 (2.5k+ Ulasan)</span>
                </div>
                <span>•</span>
                <div className="flex items-center space-x-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>100% Halal & Higienis</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Cards */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              {/* Background ambient glow circle */}
              <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#F59E0B]/30 to-[#78350F]/20 blur-3xl -z-10" />

              {/* Main Floating Showcase Card */}
              <div className="relative w-full max-w-sm rounded-3xl overflow-hidden glass-panel border-2 border-[#FED7AA] shadow-2xl p-4 transform hover:rotate-1 hover:scale-102 transition-all duration-300">
                <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-[#2B1810]">
                  <img
                    src="https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80"
                    alt="Choco Banana Crispy Roll"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-[#F59E0B] text-[#2B1810] text-xs font-black uppercase px-3 py-1 rounded-full shadow-md flex items-center">
                    <Flame className="w-3 h-3 mr-1 text-red-600" /> Best Seller
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-black/60 backdrop-blur-md text-white">
                    <p className="text-xs text-[#FDE68A] font-semibold">Varian Paling Diminati</p>
                    <h4 className="font-bold text-sm truncate">Choco Banana Crispy Roll</h4>
                    <p className="text-amber-400 font-extrabold text-sm">{formatRupiah(18000)}</p>
                  </div>
                </div>

                {/* Floating mini badge 1 */}
                <div className="absolute -top-3 -left-3 bg-white px-3.5 py-2 rounded-2xl shadow-xl border border-[#FED7AA] flex items-center space-x-2 animate-floating">
                  <span className="text-xl">🍫</span>
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Cokelat Murni</p>
                    <p className="text-xs font-black text-[#2B1810]">Belgian Blend</p>
                  </div>
                </div>

                {/* Floating mini badge 2 */}
                <div className="absolute -bottom-3 -right-3 bg-white px-3.5 py-2 rounded-2xl shadow-xl border border-[#FED7AA] flex items-center space-x-2 animate-floating-slow">
                  <span className="text-xl">🍌</span>
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Pisang Raja</p>
                    <p className="text-xs font-black text-amber-600">Super Manis</p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* SPECIAL PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#3B1E13] via-[#5C3220] to-[#78350F] p-6 sm:p-8 text-white shadow-xl overflow-hidden">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-[#F59E0B]/20 rounded-full blur-2xl" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="inline-block px-3 py-1 rounded-full bg-[#F59E0B] text-[#2B1810] text-xs font-black uppercase">
                🎉 Promo Spesial Minggu Ini
              </span>
              <h3 className="text-2xl sm:text-3xl font-black">
                Beli 3 Crispy Roll, Gratis 1 Rainbow Choco Pop!
              </h3>
              <p className="text-sm text-[#FDE68A] max-w-xl">
                Camilan pas untuk kumpul bersama keluarga dan teman. Pesan sekarang melalui katalog langsung ke WhatsApp!
              </p>
            </div>
            <a
              href="#menu-catalog"
              className="px-6 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-[#2B1810] font-black text-sm shadow-md transition-transform hover:scale-105 active:scale-95 shrink-0"
            >
              Klaim Promo
            </a>
          </div>
        </div>
      </section>

      {/* CATALOG SECTION */}
      <section id="menu-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Section Heading */}
        <div className="text-center space-y-3 mb-8">
          <h2 className="text-3xl sm:text-4xl font-black text-[#2B1810]">
            Katalog Menu <span className="text-[#D97706]">Choconana</span>
          </h2>
          <p className="text-sm sm:text-base text-[#78350F] max-w-2xl mx-auto">
            Pilih varian favoritmu dari deretan olahan pisang cokelat krispi, beku, hingga minuman segar.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="glass-panel p-4 rounded-3xl border border-[#FED7AA] shadow-sm mb-8 space-y-4">
          
          {/* Top row: Categories */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#3B1E13] text-[#FDE68A] shadow-md scale-102'
                    : 'bg-white text-gray-700 hover:bg-[#FEF3C7] hover:text-[#92400E] border border-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Bottom row: Search & Sort */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-gray-100">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari pisang cokelat, pop, roll, milkshake..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Sort Selector */}
            <div className="relative w-full sm:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-48 pl-3 pr-8 py-2.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F59E0B] appearance-none"
              >
                <option value="popular">🔥 Paling Laris</option>
                <option value="price-low">💸 Harga: Terendah</option>
                <option value="price-high">💎 Harga: Tertinggi</option>
                <option value="rating">⭐ Rating Tertinggi</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
          </div>

        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6 px-1">
          <p className="text-xs sm:text-sm font-semibold text-[#78350F]">
            Menampilkan <span className="font-extrabold text-[#2B1810]">{filteredMenus.length}</span> varian menu
          </p>
          {selectedCategory !== 'Semua' && (
            <span className="text-xs bg-[#FEF3C7] text-[#92400E] px-2.5 py-1 rounded-lg font-bold">
              Kategori: {selectedCategory}
            </span>
          )}
        </div>

        {/* MENU GRID */}
        {filteredMenus.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-[#FED7AA] space-y-3">
            <span className="text-5xl">🍌🔍</span>
            <h4 className="text-xl font-bold text-[#2B1810]">Menu Tidak Ditemukan</h4>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Maaf, kami tidak menemukan menu dengan kata kunci "{searchQuery}". Coba kata kunci lain atau reset filter.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('Semua'); }}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#2B1810] font-bold text-xs hover:bg-[#D97706] transition-colors"
            >
              Tampilkan Semua Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMenus.map((menu) => (
              <div
                key={menu.id}
                className={`group relative rounded-3xl bg-white border border-[#FED7AA]/70 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden ${
                  !menu.isAvailable ? 'opacity-75' : ''
                }`}
              >
                {/* Image & Badges Container */}
                <div className="relative h-52 w-full overflow-hidden bg-gray-100">
                  <img
                    src={menu.image}
                    alt={menu.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    loading="lazy"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Promotion Badge */}
                  {menu.badge && (
                    <div className="absolute top-3 left-3 bg-[#F59E0B] text-[#2B1810] text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-md flex items-center animate-shimmer">
                      <Flame className="w-3 h-3 mr-1 text-red-600" />
                      {menu.badge}
                    </div>
                  )}

                  {/* Out of stock overlay */}
                  {!menu.isAvailable && (
                    <div className="absolute inset-0 bg-black/65 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="px-3 py-1 rounded-full bg-rose-600 text-white font-black text-xs tracking-wider shadow-lg">
                        STOK HABIS
                      </span>
                    </div>
                  )}

                  {/* Like Button */}
                  <button
                    onClick={(e) => toggleLike(menu.id, e)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-xs text-gray-500 hover:text-red-500 hover:bg-white shadow-xs transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        likedMenus[menu.id] ? 'fill-red-500 text-red-500' : ''
                      }`}
                    />
                  </button>

                  {/* Quick View Button (hover reveal) */}
                  <button
                    onClick={() => onOpenQuickView(menu)}
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-white/95 text-[#2B1810] text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white flex items-center space-x-1 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Lihat Rincian</span>
                  </button>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Category & Rating */}
                    <div className="flex items-center justify-between text-[11px] text-gray-500 font-semibold mb-1">
                      <span className="text-[#D97706] uppercase tracking-wider font-bold">
                        {menu.category}
                      </span>
                      <div className="flex items-center text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current mr-0.5" />
                        <span>{menu.rating || 4.9}</span>
                        <span className="text-gray-400 ml-1">({menu.sold || 80}+)</span>
                      </div>
                    </div>

                    {/* Menu Title */}
                    <h3 
                      onClick={() => onOpenQuickView(menu)}
                      className="text-base font-bold text-[#2B1810] hover:text-[#D97706] cursor-pointer transition-colors line-clamp-1"
                    >
                      {menu.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-gray-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {menu.description || 'Pisang goreng renyah dengan balutan cokelat lumer khas Choconana.'}
                    </p>
                    <p className={`text-[11px] font-bold mt-2 ${menu.stock > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {menu.stock > 0 ? `Stok tersedia: ${menu.stock}` : 'Stok habis'}
                    </p>
                  </div>

                  {/* Price & Action Button */}
                  <div className="pt-4 mt-3 border-t border-[#FED7AA]/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase text-gray-400 font-bold block">Harga</span>
                      <span className="text-base font-black text-[#78350F]">
                        {formatRupiah(menu.price)}
                      </span>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => onAddToCart(menu, 1)}
                      disabled={!menu.isAvailable}
                      className={`p-2.5 rounded-xl font-bold shadow-sm transition-all flex items-center justify-center ${
                        !menu.isAvailable
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-[#3B1E13] text-[#FDE68A] hover:bg-[#2B1810] hover:scale-105 active:scale-95'
                      }`}
                      title={menu.isAvailable ? 'Tambahkan ke Keranjang' : 'Menu Habis'}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </section>

      {/* WHY CHOOSE CHOCONANA / TRUST BADGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="text-center mb-10">
          <h3 className="text-2xl sm:text-3xl font-black text-[#2B1810]">
            Mengapa Memilih <span className="text-[#D97706]">Choconana?</span>
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto mt-1">
            Komitmen kami menghadirkan dessert pisang cokelat kualitas terbaik di setiap gigitan.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: '🍌',
              title: '100% Pisang Raja Asli',
              desc: 'Dipetik saat kematangan optimal untuk manis alami tanpa perasa buatan.'
            },
            {
              icon: '🍫',
              title: 'Belgian Chocolate',
              desc: 'Menggunakan blend dark & milk chocolate premium yang lumer sempurna.'
            },
            {
              icon: '⚡',
              title: 'Goreng Segar Tiap Order',
              desc: 'Selalu disajikan renyah, hangat, dan fresh dari wajan saat pesanan masuk.'
            },
            {
              icon: '⭐',
              title: 'Garansi Kepuasan',
              desc: 'Jika tidak renyah atau cokelat kurang lumer, kami ganti baru tanpa ribet.'
            }
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-white border border-[#FED7AA]/60 shadow-xs hover:shadow-md transition-shadow text-center space-y-2"
            >
              <div className="text-3xl mb-2">{item.icon}</div>
              <h4 className="font-black text-sm text-[#2B1810]">{item.title}</h4>
              <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 pt-8 border-t border-[#FED7AA]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-gray-500">
          <div>
            <span className="font-bold text-[#2B1810]">Choconana Store</span> — Olahan Pisang Cokelat Crispy & Lumer Terlezat.
          </div>
          <div className="flex items-center space-x-6">
            <span>Buka Setiap Hari: 10.00 - 22.00 WIB</span>
            <span>WhatsApp: 0812-3456-7890</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
