require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;
const scrypt = promisify(crypto.scrypt);
const SESSION_COOKIE = 'choco_admin_session';
const secureCookies = process.env.NODE_ENV === 'production';
if (!process.env.DATABASE_URL) console.warn('DATABASE_URL belum diatur; server tidak dapat melayani API. Buat server/.env dari server/.env.example.');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false }, max: process.env.VERCEL ? 5 : 10 });
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

const productShape = row => ({ id: row.id, name: row.name, category: row.category, price: Number(row.price), description: row.description, badge: row.badge, image: row.image, stock: Number(row.stock), isAvailable: row.is_available && Number(row.stock) > 0, rating: Number(row.rating), sold: Number(row.sold), createdAt: row.created_at, updatedAt: row.updated_at });
const randomToken = () => crypto.randomBytes(32).toString('base64url');
const tokenHash = value => crypto.createHash('sha256').update(value).digest('hex');
const broadcast = async () => { try { await pool.query("NOTIFY choconana_updates, 'UPDATE'"); } catch (error) { console.error('Database notification failed:', error.message); } };
const fail = (res, status, message) => res.status(status).json({ success: false, message });

async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE] || parseCookies(req.headers.cookie)[SESSION_COOKIE];
    if (!token) return fail(res, 401, 'Silakan masuk sebagai admin');
    const result = await pool.query(`SELECT u.id,u.email FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id WHERE s.token_hash=$1 AND s.expires_at>now()`, [tokenHash(token)]);
    if (!result.rowCount) return fail(res, 401, 'Sesi admin berakhir, silakan masuk kembali');
    req.admin = result.rows[0];
    next();
  } catch (error) { next(error); }
}
function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(item => item.trim()).filter(Boolean).map(item => { const i = item.indexOf('='); return [decodeURIComponent(item.slice(0, i)), decodeURIComponent(item.slice(i + 1))]; }));
}

// Server-sent events publish only generic change notices, never customer/order details.
app.get('/api/events', async (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.flushHeaders();
  if (process.env.VERCEL) {
    res.write('retry: 15000\ndata: {"type":"POLL"}\n\n');
    return res.end();
  }
  res.write('data: {"type":"CONNECTED"}\n\n');
  let listener;
  try {
    listener = await pool.connect();
    await listener.query('LISTEN choconana_updates');
    listener.on('notification', () => res.write('data: {"type":"UPDATE"}\n\n'));
  } catch (error) { res.write('data: {"type":"POLL"}\n\n'); }
  const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 25000);
  req.on('close', () => { clearInterval(heartbeat); if (listener) { listener.removeAllListeners('notification'); listener.query('UNLISTEN choconana_updates').finally(() => listener.release()); } });
});

app.get('/api/menu', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    let rows = result.rows.map(productShape);
    if (req.query.activeOnly === 'true') rows = rows.filter(row => row.isAvailable);
    if (req.query.category && req.query.category !== 'All' && req.query.category !== 'Semua') rows = rows.filter(row => row.category.toLowerCase() === String(req.query.category).toLowerCase());
    if (req.query.search) { const query = String(req.query.search).toLowerCase(); rows = rows.filter(row => row.name.toLowerCase().includes(query) || row.description.toLowerCase().includes(query)); }
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) { next(error); }
});
app.get('/api/menu/:id', async (req, res, next) => {
  try { const result = await pool.query('SELECT * FROM products WHERE id=$1', [req.params.id]); if (!result.rowCount) return fail(res, 404, 'Menu tidak ditemukan'); res.json({ success: true, data: productShape(result.rows[0]) }); } catch (error) { next(error); }
});

app.get('/api/auth/me', requireAdmin, (req, res) => res.json({ success: true, data: { email: req.admin.email } }));
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase(); const password = String(req.body.password || '');
    const result = await pool.query('SELECT * FROM admin_users WHERE email=$1', [email]);
    if (!result.rowCount) return fail(res, 401, 'Email atau kata sandi salah');
    const user = result.rows[0]; const candidate = await scrypt(password, user.password_salt, 64);
    if (!crypto.timingSafeEqual(candidate, Buffer.from(user.password_hash, 'hex'))) return fail(res, 401, 'Email atau kata sandi salah');
    const token = randomToken(); await pool.query('INSERT INTO admin_sessions(token_hash,admin_id,expires_at) VALUES($1,$2,now()+interval \'12 hours\')', [tokenHash(token), user.id]);
    res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200${secureCookies ? '; Secure' : ''}`);
    res.json({ success: true, data: { email: user.email } });
  } catch (error) { next(error); }
});
app.post('/api/auth/logout', async (req, res, next) => {
  try { const token = parseCookies(req.headers.cookie)[SESSION_COOKIE]; if (token) await pool.query('DELETE FROM admin_sessions WHERE token_hash=$1', [tokenHash(token)]); res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secureCookies ? '; Secure' : ''}`); res.json({ success: true }); } catch (error) { next(error); }
});

app.get('/api/stats', requireAdmin, async (req, res, next) => {
  try {
    const total = await pool.query(`SELECT count(*)::int total, count(*) FILTER (WHERE is_available AND stock>0)::int available, count(*) FILTER (WHERE stock=0 OR NOT is_available)::int "outOfStock", coalesce(json_object_agg(category,cnt),'{}'::json) "categoryCounts" FROM (SELECT category,is_available,stock,count(*) OVER(PARTITION BY category) cnt FROM products) p`);
    res.json({ success: true, data: total.rows[0] });
  } catch (error) { next(error); }
});
app.get('/api/orders', requireAdmin, async (req, res, next) => {
  try { const { rows } = await pool.query(`SELECT o.*,coalesce(json_agg(json_build_object('productId',i.product_id,'name',i.product_name,'price',i.unit_price,'quantity',i.quantity)) FILTER(WHERE i.id IS NOT NULL),'[]') items FROM orders o LEFT JOIN order_items i ON i.order_id=o.id GROUP BY o.id ORDER BY o.created_at DESC LIMIT 200`); res.json({ success: true, data: rows }); } catch (error) { next(error); }
});
app.get('/api/settings/qris', async (req, res, next) => {
  try { const result = await pool.query("SELECT value FROM store_settings WHERE key='qris_image'"); res.json({ success: true, data: { image: result.rows[0]?.value || '' } }); } catch (error) { next(error); }
});
app.put('/api/settings/qris', requireAdmin, async (req, res, next) => {
  try {
    const image = String(req.body.image || '');
    if (image && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(image) || image.length > 1400000)) return fail(res, 400, 'File QRIS harus gambar PNG, JPG, atau WebP maksimal 1 MB');
    await pool.query("INSERT INTO store_settings(key,value,updated_at) VALUES('qris_image',$1,now()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=now()", [image]);
    res.json({ success: true, data: { image } }); await broadcast();
  } catch (error) { next(error); }
});

app.post('/api/menu', requireAdmin, async (req, res, next) => {
  try {
    const { name, category, price, description = '', badge = '', image = '', stock = 0, isAvailable = true } = req.body;
    if (!String(name || '').trim() || !String(category || '').trim() || !Number.isInteger(Number(price)) || Number(price) <= 0 || !Number.isInteger(Number(stock)) || Number(stock) < 0) return fail(res, 400, 'Nama, kategori, harga, dan stok harus diisi dengan benar');
    const id = 'choco-' + crypto.randomBytes(10).toString('hex');
    const { rows } = await pool.query(`INSERT INTO products(id,name,category,price,description,badge,image,stock,is_available) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`, [id, String(name).trim(), String(category).trim(), Number(price), String(description).trim(), String(badge).trim(), String(image).trim(), Number(stock), Boolean(isAvailable)]);
    res.status(201).json({ success: true, data: productShape(rows[0]) }); await broadcast();
  } catch (error) { next(error); }
});
app.put('/api/menu/:id', requireAdmin, async (req, res, next) => {
  try {
    const fields = { name: 'name', category: 'category', price: 'price', description: 'description', badge: 'badge', image: 'image', stock: 'stock', isAvailable: 'is_available' };
    const values = []; const setters = [];
    for (const [key, column] of Object.entries(fields)) if (req.body[key] !== undefined) { let value = req.body[key]; if (key === 'name' || key === 'category' || key === 'description' || key === 'badge' || key === 'image') value = String(value).trim(); if (key === 'price' || key === 'stock') { value = Number(value); if (!Number.isInteger(value) || value < (key === 'price' ? 1 : 0)) return fail(res, 400, `${key} tidak valid`); } if (key === 'isAvailable') value = Boolean(value); values.push(value); setters.push(`${column}=$${values.length}`); }
    if (!setters.length) return fail(res, 400, 'Tidak ada perubahan');
    values.push(req.params.id); const { rows } = await pool.query(`UPDATE products SET ${setters.join(',')},updated_at=now() WHERE id=$${values.length} RETURNING *`, values);
    if (!rows.length) return fail(res, 404, 'Menu tidak ditemukan'); res.json({ success: true, data: productShape(rows[0]) }); await broadcast();
  } catch (error) { next(error); }
});
app.patch('/api/menu/:id/toggle-stock', requireAdmin, async (req, res, next) => {
  try { const { rows } = await pool.query('UPDATE products SET is_available=NOT is_available,updated_at=now() WHERE id=$1 RETURNING *', [req.params.id]); if (!rows.length) return fail(res, 404, 'Menu tidak ditemukan'); res.json({ success: true, data: productShape(rows[0]) }); await broadcast(); } catch (error) { next(error); }
});
app.delete('/api/menu/:id', requireAdmin, async (req, res, next) => {
  try { const result = await pool.query('DELETE FROM products WHERE id=$1', [req.params.id]); if (!result.rowCount) return fail(res, 404, 'Menu tidak ditemukan'); res.json({ success: true }); await broadcast(); } catch (error) { next(error); }
});

app.post('/api/orders', async (req, res, next) => {
  const { customerName, phone, fulfillment, address = '', paymentMethod, items } = req.body;
  const name = String(customerName || '').trim(); const cleanPhone = String(phone || '').replace(/[\s()-]/g, '');
  if (name.length < 2 || name.length > 120) return fail(res, 400, 'Nama wajib diisi (2–120 karakter)');
  if (!/^(?:\+62|08)\d{8,13}$/.test(cleanPhone)) return fail(res, 400, 'Nomor telepon harus berformat +62 atau 08');
  if (!['delivery', 'pickup'].includes(fulfillment)) return fail(res, 400, 'Pilih antar atau ambil langsung');
  if (fulfillment === 'delivery' && String(address).trim().length < 5) return fail(res, 400, 'Alamat pengantaran wajib diisi');
  if (!['cash', 'qris'].includes(paymentMethod)) return fail(res, 400, 'Pilih pembayaran cash atau QRIS');
  if (!Array.isArray(items) || !items.length || items.length > 50) return fail(res, 400, 'Keranjang pesanan kosong atau tidak valid');
  const quantities = new Map(); for (const item of items) { const id = String(item.id || ''); const quantity = Number(item.quantity); if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) return fail(res, 400, 'Jumlah pesanan tidak valid'); quantities.set(id, (quantities.get(id) || 0) + quantity); }
  const client = await pool.connect();
  try {
    await client.query('BEGIN'); const locked = new Map();
    for (const id of [...quantities.keys()].sort()) { const result = await client.query('SELECT * FROM products WHERE id=$1 FOR UPDATE', [id]); if (!result.rowCount) throw Object.assign(new Error('Salah satu menu tidak tersedia'), { status: 409 }); const product = result.rows[0]; const q = quantities.get(id); if (!product.is_available || product.stock < q) throw Object.assign(new Error(`Stok ${product.name} tidak cukup. Tersisa ${product.stock}.`), { status: 409 }); locked.set(id, product); }
    let total = 0; for (const [id, q] of quantities) total += Number(locked.get(id).price) * q;
    const orderCode = `CN-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const orderResult = await client.query(`INSERT INTO orders(order_code,customer_name,phone,fulfillment,address,payment_method,total) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,order_code,total,status,payment_status,created_at`, [orderCode,name,cleanPhone,fulfillment,fulfillment==='delivery'?String(address).trim():'',paymentMethod,total]);
    const order = orderResult.rows[0];
    for (const [id, q] of quantities) { const product = locked.get(id); await client.query('INSERT INTO order_items(order_id,product_id,product_name,unit_price,quantity) VALUES($1,$2,$3,$4,$5)', [order.id,id,product.name,product.price,q]); await client.query('UPDATE products SET stock=stock-$2,sold=sold+$2,updated_at=now() WHERE id=$1', [id,q]); }
    await client.query('COMMIT'); res.status(201).json({ success: true, data: { ...order, payment_method: paymentMethod } }); await broadcast();
  } catch (error) { await client.query('ROLLBACK'); if (error.status) return fail(res,error.status,error.message); next(error); } finally { client.release(); }
});
app.patch('/api/orders/:id', requireAdmin, async (req, res, next) => {
  const { status, paymentStatus } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN'); const result = await client.query('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [req.params.id]); if (!result.rowCount) { await client.query('ROLLBACK'); return fail(res,404,'Pesanan tidak ditemukan'); }
    const order = result.rows[0]; const nextStatus = status || order.status; const nextPayment = paymentStatus || order.payment_status;
    if (order.status === 'cancelled' && nextStatus !== 'cancelled') throw Object.assign(new Error('Pesanan yang dibatalkan tidak dapat dibuka kembali'), { status: 400 });
    if (!['new','processing','ready','completed','cancelled'].includes(nextStatus) || !['pending','paid'].includes(nextPayment)) throw Object.assign(new Error('Status pesanan tidak valid'), { status: 400 });
    if (nextStatus === 'cancelled' && order.status !== 'cancelled') { const items = await client.query('SELECT product_id,quantity FROM order_items WHERE order_id=$1', [order.id]); for (const item of items.rows) if (item.product_id) await client.query('UPDATE products SET stock=stock+$2,updated_at=now() WHERE id=$1', [item.product_id,item.quantity]); }
    const updated = await client.query('UPDATE orders SET status=$2,payment_status=$3,updated_at=now() WHERE id=$1 RETURNING *', [order.id,nextStatus,nextPayment]); await client.query('COMMIT'); res.json({ success:true,data:updated.rows[0] }); await broadcast();
  } catch (error) { await client.query('ROLLBACK'); if (error.status) return fail(res,error.status,error.message); next(error); } finally { client.release(); }
});

if (!process.env.VERCEL) {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) { app.use(express.static(clientDist)); app.get('*', (req,res) => req.path.startsWith('/api') ? fail(res,404,'Endpoint tidak ditemukan') : res.sendFile(path.join(clientDist,'index.html'))); }
}
app.use((error, req, res, next) => { console.error('API error:', error.message); if (res.headersSent) return next(error); res.status(500).json({ success:false,message:'Terjadi kesalahan pada server' }); });

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => console.log(`Choconana server aktif di port ${PORT}`));
}
module.exports = app;
