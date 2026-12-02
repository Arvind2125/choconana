require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL belum diatur di server/.env');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false } });
const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: crypto.scryptSync(password, salt, 64).toString('hex') });

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`CREATE TABLE IF NOT EXISTS products (
      id text PRIMARY KEY, name text NOT NULL, category text NOT NULL, price integer NOT NULL CHECK (price > 0),
      description text NOT NULL DEFAULT '', badge text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '',
      stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0), is_available boolean NOT NULL DEFAULT true,
      rating numeric(2,1) NOT NULL DEFAULT 5.0, sold integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS admin_users (
      id bigserial PRIMARY KEY, email text UNIQUE NOT NULL, password_hash text NOT NULL, password_salt text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash text PRIMARY KEY, admin_id bigint NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS orders (
      id bigserial PRIMARY KEY, order_code text UNIQUE NOT NULL, customer_name text NOT NULL, phone text NOT NULL,
      fulfillment text NOT NULL CHECK (fulfillment IN ('delivery','pickup')), address text NOT NULL DEFAULT '',
      payment_method text NOT NULL CHECK (payment_method IN ('cash','qris')), payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid')),
      status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','processing','ready','completed','cancelled')),
      total integer NOT NULL CHECK (total >= 0), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS order_items (
      id bigserial PRIMARY KEY, order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id text REFERENCES products(id) ON DELETE SET NULL, product_name text NOT NULL,
      unit_price integer NOT NULL CHECK (unit_price > 0), quantity integer NOT NULL CHECK (quantity > 0)
    )`);
    await client.query(`CREATE TABLE IF NOT EXISTS store_settings (
      key text PRIMARY KEY, value text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await client.query('CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC)');
    await client.query('CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items(order_id)');

    const menuPath = path.join(__dirname, '..', 'data', 'menus.json');
    const menus = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
    for (const menu of menus) {
      await client.query(`INSERT INTO products (id,name,category,price,description,badge,image,stock,is_available,rating,sold)
        VALUES ($1,$2,$3,$4,$5,$6,$7,0,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
      [menu.id, menu.name, menu.category, Number(menu.price), menu.description || '', menu.badge || '', menu.image || '', menu.isAvailable !== false, Number(menu.rating || 5), Number(menu.sold || 0)]);
    }
    await client.query("INSERT INTO store_settings(key,value) VALUES ('qris_image','') ON CONFLICT (key) DO NOTHING");
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD.startsWith('replace-')) {
      const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
      const { salt, hash } = hashPassword(process.env.ADMIN_PASSWORD);
      await client.query(`INSERT INTO admin_users(email,password_hash,password_salt) VALUES ($1,$2,$3)
        ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash,password_salt=EXCLUDED.password_salt`, [email, hash, salt]);
    }
    await client.query('COMMIT');
    console.log('Migrasi selesai. Stok awal produk diset 0; atur stok dari dashboard admin.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}
main().catch(error => {
  if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') {
    console.error('Migrasi gagal: host database tidak ditemukan. Salin ulang seluruh connection string dari Supabase → Connect → Session pooler; jangan mengetik atau menebak host sendiri.');
  } else if (error.code === '28P01') {
    console.error('Migrasi gagal: autentikasi database ditolak. Periksa password database dan pastikan hanya placeholder password yang diganti di connection string.');
  } else {
    console.error('Migrasi gagal:', error.message);
  }
  process.exitCode = 1;
});
