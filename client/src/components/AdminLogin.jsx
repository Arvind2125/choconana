import React, { useState } from 'react';
import { LockKeyhole } from 'lucide-react';

export default function AdminLogin({ onLogin }) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{await onLogin(email,password);}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <div className="min-h-[70vh] flex items-center justify-center p-5"><form onSubmit={submit} className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-amber-200 p-8 space-y-5"><div className="text-center"><LockKeyhole className="w-12 h-12 text-amber-600 mx-auto"/><h1 className="text-2xl font-black mt-3">Login Admin</h1><p className="text-sm text-gray-500 mt-1">Masuk untuk mengelola katalog dan pesanan.</p></div><label className="block text-sm font-bold">Email<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full p-3 border rounded-xl font-normal"/></label><label className="block text-sm font-bold">Kata sandi<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full p-3 border rounded-xl font-normal"/></label>{error&&<p className="text-sm text-rose-700 bg-rose-50 p-3 rounded-xl">{error}</p>}<button disabled={busy} className="w-full p-3 bg-[#3B1E13] text-white rounded-xl font-bold">{busy?'Memeriksa…':'Masuk'}</button></form></div>;
}
