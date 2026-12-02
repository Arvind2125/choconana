import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import ParticleBackground from './components/ParticleBackground';
import CartDrawer from './components/CartDrawer';
import MenuDetailModal from './components/MenuDetailModal';
import AdminMenuModal from './components/AdminMenuModal';
import CustomerCatalog from './pages/CustomerCatalog';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import AdminTools from './components/AdminTools';
import { 
  getMenus, 
  getStats, 
  createMenu, 
  updateMenu, 
  deleteMenu, 
  toggleMenuStock,
  getAdmin, loginAdmin, logoutAdmin, createOrder, getQris
} from './services/api';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  // Navigation view state: 'catalog' | 'admin'
  const [currentView, setCurrentView] = useState(() => {
    return window.location.hash === '#admin' ? 'admin' : 'catalog';
  });

  // State for Menus and Stats
  const [menus, setMenus] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSseConnected, setIsSseConnected] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [qrisImage, setQrisImage] = useState('');

  // Cart State (Persisted in localStorage)
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('choconana_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modal States
  const [quickViewMenu, setQuickViewMenu] = useState(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);

  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Sync with Hash Navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setCurrentView('admin');
      } else if (window.location.hash === '#catalog' || window.location.hash === '') {
        setCurrentView('catalog');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSetView = (view) => {
    setCurrentView(view);
    window.location.hash = view === 'admin' ? '#admin' : '#catalog';
  };

  useEffect(() => {
    getAdmin().then(setAdminUser).catch(() => setAdminUser(null)).finally(() => setAuthChecked(true));
    getQris().then(data => setQrisImage(data?.image || '')).catch(() => {});
  }, []);

  // Save Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('choconana_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  // Fetch Menus and Stats from Backend
  const loadData = useCallback(async (showIndicator = false) => {
    if (showIndicator) setIsRefreshing(true);
    try {
      const menuData = await getMenus();
      const statData = adminUser ? await getStats().catch(() => null) : null;
      setMenus(menuData);
      setStats(statData);
      setCartItems(prev => prev.map(item => { const current = menuData.find(menu => menu.id === item.id); return current ? { ...item, ...current, quantity: Math.min(item.quantity, current.stock) } : item; }).filter(item => item.quantity > 0));
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
      if (showIndicator) setIsRefreshing(false);
    }
  }, [adminUser]);

  // Initial Load & Real-Time Sync via SSE
  useEffect(() => {
    loadData();

    // Setup SSE connection to listen for real-time changes
    const eventSource = new EventSource('/api/events');

    eventSource.onopen = () => {
      setIsSseConnected(true);
    };

    eventSource.onmessage = (e) => {
      try {
        const payload = JSON.parse(e.data);
        if (payload.type === 'UPDATE') {
          // Instantly refresh menus & stats
          loadData();
          getQris().then(data => setQrisImage(data?.image || '')).catch(() => {});
        }
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    };

    eventSource.onerror = () => {
      setIsSseConnected(false);
    };

    return () => {
      eventSource.close();
    };
  }, [loadData]);

  // Cart operations
  const handleAddToCart = (menu, qty = 1) => {
    const current = menus.find(item => item.id === menu.id) || menu;
    if (!current.isAvailable || current.stock < 1) { showToast('Stok menu habis', 'error'); return; }
    if (qty > current.stock) { showToast(`Stok tersedia hanya ${current.stock}`, 'error'); return; }
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === menu.id);
      if (existing) {
        if (existing.quantity + qty > current.stock) { showToast(`Stok tersedia hanya ${current.stock}`, 'error'); return prev; }
        return prev.map((item) =>
          item.id === menu.id ? { ...current, quantity: item.quantity + qty } : item
        );
      } else {
        return [...prev, { ...current, quantity: Math.min(qty, current.stock) }];
      }
    });
    showToast(`"${menu.name}" (${qty}x) ditambahkan ke keranjang!`);
  };

  const handleUpdateCartQty = (id, newQty) => {
    if (newQty <= 0) {
      handleRemoveCartItem(id);
      return;
    }
    const stock = menus.find(menu => menu.id === id)?.stock ?? 0;
    if (newQty > stock) { showToast(`Stok tersedia hanya ${stock}`, 'error'); return; }
    setCartItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item)));
  };

  const handleRemoveCartItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
    showToast('Keranjang telah dikosongkan', 'info');
  };

  const handleCheckout = async (payload) => {
    const order = await createOrder(payload);
    setCartItems([]);
    await loadData(true);
    return order;
  };

  const handleAdminLogin = async (email, password) => {
    await loginAdmin(email, password);
    const user = await getAdmin();
    setAdminUser(user);
    await loadData();
  };

  // CRUD Handler - Create or Update
  const handleAdminFormSubmit = async (formData) => {
    try {
      if (editingMenu) {
        await updateMenu(editingMenu.id, formData);
        showToast('Menu berhasil diperbarui!');
      } else {
        await createMenu(formData);
        showToast('Menu baru berhasil ditambahkan ke katalog!');
      }
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  // CRUD Handler - Delete
  const handleDeleteMenu = async (id) => {
    try {
      await deleteMenu(id);
      showToast('Menu berhasil dihapus dari sistem');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // CRUD Handler - Stock Toggle
  const handleToggleStock = async (id) => {
    const current = menus.find(menu => menu.id === id);
    if (current && !current.isAvailable && current.stock < 1) {
      showToast('Atur stok lebih dari 0 melalui Edit Menu terlebih dahulu', 'error');
      return;
    }
    try {
      const updated = await toggleMenuStock(id);
      showToast(
        `Status ${updated.name} diubah jadi: ${updated.isAvailable ? 'Tersedia' : 'Habis'}`
      );
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="relative min-h-screen text-[#2B1810]">
      {/* Particle Canvas Background */}
      <ParticleBackground />

      {/* Main Top Navigation */}
      <Navbar
        currentView={currentView}
        setCurrentView={handleSetView}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        isConnected={isSseConnected}
      />

      {/* Main Content View Switcher */}
      <main className="relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#D97706] to-[#F59E0B] animate-spin flex items-center justify-center text-2xl shadow-lg">
              🍌
            </div>
            <p className="text-sm font-extrabold text-[#78350F]">Memuat Surga Choconana...</p>
          </div>
        ) : currentView === 'admin' ? !authChecked ? (
          <div className="p-12 text-center">Memeriksa sesi admin…</div>
        ) : !adminUser ? <AdminLogin onLogin={handleAdminLogin} /> : (
          <>
          <AdminDashboard
            menus={menus}
            onOpenCreate={() => {
              setEditingMenu(null);
              setIsAdminModalOpen(true);
            }}
            onOpenEdit={(menu) => {
              setEditingMenu(menu);
              setIsAdminModalOpen(true);
            }}
            onDeleteMenu={handleDeleteMenu}
            onToggleStock={handleToggleStock}
            onOpenCustomerView={() => handleSetView('catalog')}
            stats={stats}
            isRefreshing={isRefreshing}
            onManualRefresh={() => loadData(true)}
          />
          <AdminTools onLogout={async () => { await logoutAdmin(); setAdminUser(null); setStats(null); handleSetView('catalog'); }} />
          </>
        ) : (
          <CustomerCatalog
            menus={menus}
            onAddToCart={handleAddToCart}
            onOpenQuickView={(menu) => setQuickViewMenu(menu)}
            onOpenCart={() => setIsCartOpen(true)}
            cartCount={cartCount}
          />
        )}
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
        qrisImage={qrisImage}
      />

      {/* Customer Quick View Modal */}
      <MenuDetailModal
        menu={quickViewMenu}
        isOpen={Boolean(quickViewMenu)}
        onClose={() => setQuickViewMenu(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Admin CRUD Modal (Create & Edit) */}
      <AdminMenuModal
        isOpen={isAdminModalOpen}
        onClose={() => {
          setIsAdminModalOpen(false);
          setEditingMenu(null);
        }}
        onSubmit={handleAdminFormSubmit}
        initialData={editingMenu}
        isEditing={Boolean(editingMenu)}
      />

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div
            className={`flex items-center space-x-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-bold border ${
              toast.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-[#2B1810] text-[#FDE68A] border-[#F59E0B]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#F59E0B] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
