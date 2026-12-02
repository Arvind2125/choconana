// API service for Choconana

const API_BASE = '/api';

export async function getMenus(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.append('category', params.category);
  if (params.search) query.append('search', params.search);
  if (params.activeOnly) query.append('activeOnly', 'true');

  const res = await fetch(`${API_BASE}/menu?${query.toString()}`);
  if (!res.ok) throw new Error('Gagal mengambil daftar menu');
  const json = await res.json();
  return json.data || [];
}

export async function getStats() {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Gagal mengambil statistik');
  const json = await res.json();
  return json.data;
}

async function apiRequest(url, options = {}) {
  const res = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || 'Permintaan gagal');
  return json.data;
}
export const getAdmin = () => apiRequest(`${API_BASE}/auth/me`);
export const loginAdmin = (email, password) => apiRequest(`${API_BASE}/auth/login`, { method: 'POST', body: JSON.stringify({ email, password }) });
export const logoutAdmin = () => apiRequest(`${API_BASE}/auth/logout`, { method: 'POST' });
export const createOrder = payload => apiRequest(`${API_BASE}/orders`, { method: 'POST', body: JSON.stringify(payload) });
export const getOrders = () => apiRequest(`${API_BASE}/orders`);
export const updateOrder = (id, values) => apiRequest(`${API_BASE}/orders/${id}`, { method: 'PATCH', body: JSON.stringify(values) });
export const getQris = async () => apiRequest(`${API_BASE}/settings/qris`);
export const saveQris = image => apiRequest(`${API_BASE}/settings/qris`, { method: 'PUT', body: JSON.stringify({ image }) });

export async function createMenu(menuData) {
  const res = await fetch(`${API_BASE}/menu`, {
    method: 'POST',
    credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(menuData)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal menambahkan menu');
  return json.data;
}

export async function updateMenu(id, menuData) {
  const res = await fetch(`${API_BASE}/menu/${id}`, {
    method: 'PUT',
    credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(menuData)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal memperbarui menu');
  return json.data;
}

export async function toggleMenuStock(id) {
  const res = await fetch(`${API_BASE}/menu/${id}/toggle-stock`, {
    method: 'PATCH', credentials: 'same-origin'
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal mengubah status stok');
  return json.data;
}

export async function deleteMenu(id) {
  const res = await fetch(`${API_BASE}/menu/${id}`, {
    method: 'DELETE', credentials: 'same-origin'
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal menghapus menu');
  return json;
}

// Preset High Quality Food Images for Choconana
export const PRESET_IMAGES = [
  {
    name: 'Crispy Roll Belgian Choco',
    url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80',
    category: 'Crispy Roll'
  },
  {
    name: 'Almond Dark Choco Banana Pop',
    url: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=800&q=80',
    category: 'Frozen Pops'
  },
  {
    name: 'Choco Cheese Crunch Melimpah',
    url: 'https://images.unsplash.com/photo-1621236378699-8597faf6a173?auto=format&fit=crop&w=800&q=80',
    category: 'Crispy Roll'
  },
  {
    name: 'Rainbow Fun Pops',
    url: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=800&q=80',
    category: 'Frozen Pops'
  },
  {
    name: 'Matcha Green Tea Roll',
    url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
    category: 'Crispy Roll'
  },
  {
    name: 'Banana Split Choco Fudge',
    url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
    category: 'Dessert & Pancake'
  },
  {
    name: 'Signature Choco Banana Milkshake',
    url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80',
    category: 'Beverages'
  },
  {
    name: 'Iced Velvet Banana Coffee Latte',
    url: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80',
    category: 'Beverages'
  },
  {
    name: 'Golden Banana Pancake Honey Choco',
    url: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80',
    category: 'Dessert & Pancake'
  }
];

export const CATEGORIES = [
  'Semua',
  'Crispy Roll',
  'Frozen Pops',
  'Dessert & Pancake',
  'Beverages'
];

export function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
}
