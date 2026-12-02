import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Eye, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Layers, 
  ExternalLink,
  LayoutGrid,
  List,
  AlertTriangle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { CATEGORIES, formatRupiah } from '../services/api';

export default function AdminDashboard({
  menus,
  onOpenCreate,
  onOpenEdit,
  onDeleteMenu,
  onToggleStock,
  onOpenCustomerView,
  stats,
  isRefreshing,
  onManualRefresh
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [stockFilter, setStockFilter] = useState('all'); // 'all', 'available', 'outOfStock'
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'

  // Delete confirmation state
  const [itemToDelete, setItemToDelete] = useState(null);

  // Filtered menus
  const filteredMenus = useMemo(() => {
    let result = [...menus];

    if (selectedCategory !== 'Semua') {
      result = result.filter(
        (m) => m.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (stockFilter === 'available') {
      result = result.filter((m) => m.isAvailable);
    } else if (stockFilter === 'outOfStock') {
      result = result.filter((m) => !m.isAvailable);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.description && m.description.toLowerCase().includes(q))
      );
    }

    return result;
  }, [menus, selectedCategory, stockFilter, searchQuery]);

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    await onDeleteMenu(itemToDelete.id);
    setItemToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header & Fast Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-3xl border border-[#FED7AA] shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#3B1E13] text-[#FDE68A] text-xs font-bold uppercase">
              Admin Portal
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              ● Sistem Siap & Tersinkronisasi
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#2B1810] mt-1.5">
            Manajemen Menu Choconana
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Tambah, perbarui harga, foto, atau stok menu secara real-time untuk katalog customer.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onManualRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-[#3B1E13] transition-colors"
            title="Refresh Data Menu"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#D97706]' : ''}`} />
          </button>

          <button
            onClick={onOpenCustomerView}
            className="px-4 py-2.5 rounded-xl border border-[#FED7AA] bg-[#FFFBEB] text-[#78350F] hover:bg-[#FEF3C7] text-xs sm:text-sm font-bold flex items-center space-x-2 transition-colors"
          >
            <Eye className="w-4 h-4 text-[#D97706]" />
            <span>Lihat Website Customer</span>
          </button>

          <button
            onClick={onOpenCreate}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#2B1810] font-black text-xs sm:text-sm shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center space-x-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tambah Menu Baru</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Menus */}
        <div className="p-5 rounded-3xl bg-white border border-[#FED7AA]/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Menu</p>
            <h3 className="text-3xl font-black text-[#2B1810] mt-1">{stats?.total ?? menus.length}</h3>
            <p className="text-[11px] text-gray-400 mt-1">Item dalam katalog</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center text-xl font-bold">
            🍌
          </div>
        </div>

        {/* Active Menus */}
        <div className="p-5 rounded-3xl bg-white border border-emerald-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Tersedia (Aktif)</p>
            <h3 className="text-3xl font-black text-emerald-600 mt-1">
              {stats?.available ?? menus.filter((m) => m.isAvailable).length}
            </h3>
            <p className="text-[11px] text-emerald-600/80 mt-1">Dapat dipesan pelanggan</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Out of Stock */}
        <div className="p-5 rounded-3xl bg-white border border-rose-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Stok Habis</p>
            <h3 className="text-3xl font-black text-rose-600 mt-1">
              {stats?.outOfStock ?? menus.filter((m) => !m.isAvailable).length}
            </h3>
            <p className="text-[11px] text-rose-500 mt-1">Ditandai habis di website</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Categories */}
        <div className="p-5 rounded-3xl bg-white border border-[#FED7AA]/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#78350F] uppercase tracking-wider">Varian Kategori</p>
            <h3 className="text-3xl font-black text-[#78350F] mt-1">
              {CATEGORIES.filter((c) => c !== 'Semua').length}
            </h3>
            <p className="text-[11px] text-gray-400 mt-1">Roll, Pops, Dessert, dll</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FFF7ED] text-[#D97706] flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and View Mode Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-[#FED7AA] shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Search bar */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari menu berdasarkan nama atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />
          </div>

          {/* Stock status filter */}
          <div className="flex items-center space-x-1.5 w-full md:w-auto overflow-x-auto">
            {[
              { id: 'all', label: 'Semua Status' },
              { id: 'available', label: 'Hanya Tersedia' },
              { id: 'outOfStock', label: 'Hanya Habis' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStockFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  stockFilter === st.id
                    ? 'bg-[#3B1E13] text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="hidden sm:flex items-center border border-gray-200 p-1 rounded-xl bg-gray-50">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-white text-[#2B1810] shadow-xs' : 'text-gray-400 hover:text-gray-600'
              }`}
              title="Tampilan Tabel"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-white text-[#2B1810] shadow-xs' : 'text-gray-400 hover:text-gray-600'
              }`}
              title="Tampilan Grid Kartu"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-2 border-t border-gray-100 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#F59E0B] text-[#2B1810]'
                  : 'text-gray-600 hover:bg-amber-50 hover:text-[#92400E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CRUD DISPLAY: TABLE OR GRID */}
      {filteredMenus.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#FED7AA] space-y-3">
          <span className="text-4xl">🍌❓</span>
          <h4 className="text-lg font-bold text-[#2B1810]">Tidak ada data menu yang cocok</h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Coba ubah kata kunci pencarian atau filter status untuk menemukan menu.
          </p>
          <button
            onClick={onOpenCreate}
            className="mt-2 inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#F59E0B] text-[#2B1810] font-bold text-xs hover:bg-[#D97706] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Menu Baru</span>
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-white rounded-3xl border border-[#FED7AA] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FFFDF9] border-b border-[#FED7AA] text-[11px] uppercase tracking-wider text-gray-500 font-extrabold">
                  <th className="py-3.5 px-4">Menu & Gambar</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Harga</th>
                  <th className="py-3.5 px-4">Badge</th>
                  <th className="py-3.5 px-4">Status Stok</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredMenus.map((menu) => (
                  <tr 
                    key={menu.id}
                    className="hover:bg-amber-50/40 transition-colors group"
                  >
                    {/* Menu and Image */}
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={menu.image}
                          alt={menu.name}
                          className="w-12 h-12 rounded-xl object-cover ring-1 ring-gray-200 shrink-0"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-[#2B1810] text-sm group-hover:text-[#D97706] transition-colors truncate">
                            {menu.name}
                          </h4>
                          <p className="text-xs text-gray-500 truncate max-w-xs">
                            {menu.description || 'Tidak ada deskripsi'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#92400E] font-bold text-xs">
                        {menu.category}
                      </span>
                  <span className="ml-2 text-xs font-bold text-gray-500">Stok: {menu.stock ?? 0}</span>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 font-bold text-[#78350F]">
                      {formatRupiah(menu.price)}
                    </td>

                    {/* Badge */}
                    <td className="py-3 px-4">
                      {menu.badge ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#F59E0B] text-[#2B1810]">
                          {menu.badge}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">-</span>
                      )}
                    </td>

                    {/* Availability Quick Toggle */}
                    <td className="py-3 px-4">
                      <button
                        onClick={() => onToggleStock(menu.id)}
                        className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          menu.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                        }`}
                        title="Klik untuk mengubah ketersediaan secara instan"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${menu.isAvailable ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                        <span>{menu.isAvailable ? 'Tersedia' : 'Habis'}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => onOpenEdit(menu)}
                          className="p-2 rounded-xl text-gray-500 hover:text-[#3B1E13] hover:bg-amber-100 transition-colors"
                          title="Edit Menu"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setItemToDelete(menu)}
                          className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Hapus Menu"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMenus.map((menu) => (
            <div
              key={menu.id}
              className="bg-white rounded-3xl border border-[#FED7AA] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-gray-100">
                  <img
                    src={menu.image}
                    alt={menu.name}
                    className="w-full h-full object-cover"
                  />
                  {menu.badge && (
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#F59E0B] text-[#2B1810]">
                      {menu.badge}
                    </span>
                  )}
                  <span
                    className={`absolute top-2 right-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      menu.isAvailable ? 'bg-emerald-500 text-white' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {menu.isAvailable ? 'Tersedia' : 'Habis'}
                  </span>
                </div>

                <div className="p-4 space-y-1.5">
                  <span className="text-[10px] font-bold text-[#D97706] uppercase">
                    {menu.category}
                  </span>
                  <h4 className="font-bold text-sm text-[#2B1810] truncate">{menu.name}</h4>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {menu.description || 'Tidak ada deskripsi'}
                  </p>
                  <p className="text-sm font-black text-[#78350F] pt-1">
                    {formatRupiah(menu.price)}
                  </p>
                  <p className="text-xs font-bold text-gray-500">Stok: {menu.stock ?? 0}</p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 pt-2 border-t border-gray-100 flex items-center justify-between">
                <button
                  onClick={() => onToggleStock(menu.id)}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                    menu.isAvailable
                      ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                      : 'border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100'
                  }`}
                >
                  {menu.isAvailable ? 'Ubah ke Habis' : 'Ubah ke Tersedia'}
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => onOpenEdit(menu)}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-amber-100 transition-colors"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setItemToDelete(menu)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setItemToDelete(null)}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs" 
          />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl z-10 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-gray-900">Konfirmasi Hapus Menu</h3>
              <p className="text-xs text-gray-500">
                Apakah Anda yakin ingin menghapus menu <strong className="text-gray-900">"{itemToDelete.name}"</strong>? Data yang dihapus tidak dapat dipulihkan.
              </p>
            </div>

            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 font-semibold text-xs hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 shadow-md"
              >
                Ya, Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
