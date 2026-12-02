import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { formatRupiah } from '../services/api';

export default function CartDrawer({ isOpen, onClose, cartItems, onUpdateQty, onRemoveItem, onClearCart, onCheckout, qrisImage = '' }) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [fulfillment, setFulfillment] = useState('delivery');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  if (!isOpen) return null;
  const totalAmount = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const submit = async () => {
    setError('');
    try {
      setBusy(true);
      const order = await onCheckout({ customerName, phone, address, fulfillment, paymentMethod, items: cartItems.map(({ id, quantity }) => ({ id, quantity })) });
      setSuccess(order);
    } catch (e) { setError(e.message || 'Pesanan belum berhasil dibuat.'); }
    finally { setBusy(false); }
  };
  const close = () => { setSuccess(null); setError(''); onClose(); };

  return <div className="fixed inset-0 z-50 overflow-hidden">
    <div onClick={close} className="absolute inset-0 bg-black/50 backdrop-blur-xs" />
    <div className="absolute inset-y-0 right-0 max-w-full flex pl-10"><div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
      <div className="p-5 border-b border-[#FED7AA] bg-[#FFF7ED] flex items-center justify-between">
        <div className="flex items-center gap-3"><div className="p-2 rounded-xl bg-[#FDE68A] text-[#92400E]"><ShoppingBag className="w-5 h-5" /></div><div><h3 className="text-lg font-extrabold text-[#2B1810]">{success ? 'Pesanan Diterima' : 'Keranjang Pesanan'}</h3><p className="text-xs text-[#78350F]">{success ? success.order_code : `${totalItems} item dipilih`}</p></div></div>
        <button onClick={close} className="p-2 rounded-xl text-gray-400 hover:text-[#2B1810]"><X className="w-5 h-5" /></button>
      </div>
      {success ? <div className="flex-1 overflow-auto p-7 text-center space-y-4"><CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" /><h4 className="font-black text-xl">Pesanan berhasil dibuat</h4><p className="text-sm text-gray-600">Simpan kode <b>{success.order_code}</b> untuk konfirmasi. Pembayaran QRIS berstatus menunggu verifikasi admin.</p>{paymentMethod === 'qris' && (qrisImage ? <img src={qrisImage} className="max-h-64 mx-auto object-contain" alt="QRIS toko" /> : <p className="p-3 rounded-xl bg-amber-50 text-amber-900 text-sm">QRIS toko belum diunggah admin. Silakan hubungi admin untuk pembayaran.</p>)}<p className="font-bold">Total: {formatRupiah(Number(success.total))}</p><button onClick={close} className="px-5 py-3 rounded-xl bg-[#3B1E13] text-white font-bold">Selesai</button></div> : <>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? <div className="text-center py-16"><span className="text-5xl">🍌</span><h4 className="font-bold mt-4">Keranjang kosong</h4><button onClick={close} className="mt-4 px-4 py-2 rounded-xl bg-amber-400 font-bold">Lihat menu</button></div> : cartItems.map(item => <div key={item.id} className="flex gap-3 p-3 rounded-2xl bg-[#FFFDF9] border border-[#FED7AA]/60"><img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" /><div className="flex-1 min-w-0"><h5 className="font-bold text-sm truncate">{item.name}</h5><p className="text-xs text-amber-700">{formatRupiah(item.price)} · stok {item.stock}</p><div className="flex items-center gap-2 mt-2"><button onClick={() => onUpdateQty(item.id,item.quantity-1)} className="w-6 h-6 rounded bg-amber-100"><Minus className="w-3 h-3 mx-auto" /></button><span className="text-xs font-bold">{item.quantity}</span><button disabled={item.quantity >= item.stock} onClick={() => onUpdateQty(item.id,item.quantity+1)} className="w-6 h-6 rounded bg-amber-100 disabled:opacity-40"><Plus className="w-3 h-3 mx-auto" /></button><button onClick={() => onRemoveItem(item.id)} className="ml-auto text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button></div></div><b className="text-sm">{formatRupiah(item.price*item.quantity)}</b></div>)}
          {!!cartItems.length && <div className="pt-4 border-t space-y-3"><h6 className="font-bold text-xs uppercase text-amber-900">Data pemesan</h6><input value={customerName} onChange={e=>setCustomerName(e.target.value)} placeholder="Nama lengkap" maxLength={120} className="w-full px-3 py-2.5 rounded-xl border text-sm" required /><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Nomor telepon (+62 atau 08)" className="w-full px-3 py-2.5 rounded-xl border text-sm" required />
            <div className="grid grid-cols-2 gap-2">{[['delivery','Diantar'],['pickup','Ambil langsung']].map(([value,label])=><button type="button" key={value} onClick={()=>setFulfillment(value)} className={`p-2 rounded-lg border text-sm font-bold ${fulfillment===value?'bg-[#3B1E13] text-white':'bg-white'}`}>{label}</button>)}</div>
            {fulfillment==='delivery' && <textarea rows="2" value={address} onChange={e=>setAddress(e.target.value)} placeholder="Alamat pengantaran" className="w-full px-3 py-2 rounded-xl border text-sm" required />}
            <div className="grid grid-cols-2 gap-2">{[['cash','Cash'],['qris','QRIS']].map(([value,label])=><button type="button" key={value} onClick={()=>setPaymentMethod(value)} className={`p-2 rounded-lg border text-sm font-bold ${paymentMethod===value?'bg-[#3B1E13] text-white':'bg-white'}`}>{label}</button>)}</div>
            {paymentMethod==='qris' && (qrisImage ? <div className="text-center"><p className="text-xs mb-2">Pembayaran QRIS menunggu konfirmasi admin.</p><img src={qrisImage} alt="QRIS toko" className="max-h-48 mx-auto object-contain" /></div> : <p className="text-xs p-3 bg-amber-50 rounded-lg">QRIS belum diunggah. Pesanan tercatat menunggu konfirmasi admin.</p>)}
          </div>}
          {error && <p className="p-3 rounded-xl bg-rose-50 text-rose-700 text-sm">{error}</p>}
        </div>
        {!!cartItems.length && <div className="p-5 border-t bg-[#FFFDF9] space-y-3"><div className="flex justify-between"><span>Total</span><b className="text-amber-700">{formatRupiah(totalAmount)}</b></div><button disabled={busy} onClick={submit} className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-[#2B1810] font-bold disabled:opacity-50">{busy?'Memproses…':'Buat Pesanan'} <ArrowRight className="inline w-4 h-4" /></button><button onClick={onClearCart} className="w-full text-xs text-gray-400">Kosongkan keranjang</button></div>}
      </>}
    </div></div>
  </div>;
}
