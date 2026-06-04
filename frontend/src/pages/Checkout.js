import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ address: '', phone: '', note: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (cart.length === 0) { navigate('/cart'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const items = cart.map(i => ({ book_id: i.book_id, quantity: i.quantity }));
      const order = await createOrder(user.id, { ...form, items });
      navigate('/orders', { state: { successId: order.id } });
    } catch (err) {
      setError(err.message || 'Xato yuz berdi');
    } finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ padding: '40px 24px 80px' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 32 }}>Buyurtma berish</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>
        <form onSubmit={handleSubmit} className="card" style={{ padding: 32 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', marginBottom: 22 }}>Yetkazib berish</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label>Telefon raqam</label>
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+998 90 123 45 67" required />
          </div>
          <div className="form-group">
            <label>Manzil</label>
            <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})}
              placeholder="Shahar, ko'cha, uy raqami..." rows={3} required
              style={{ width:'100%', padding:'11px 14px', border:'1.5px solid var(--border)', borderRadius:7, fontFamily:'var(--font-sans)', resize:'vertical', fontSize:14 }} />
          </div>
          <div className="form-group">
            <label>Izoh (ixtiyoriy)</label>
            <input value={form.note} onChange={e => setForm({...form, note: e.target.value})} placeholder="Qo'shimcha ma'lumot..." />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:14, fontSize:15, marginTop:8 }}>
            {loading ? 'Yuborilmoqda...' : `✓ Buyurtmani tasdiqlash — ${total.toLocaleString()} so'm`}
          </button>
        </form>

        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', marginBottom: 16 }}>Buyurtma ({cart.length})</h2>
          {cart.map(item => (
            <div key={item.id} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--warm2)', fontSize:13 }}>
              <span style={{ flex:1, paddingRight:8 }}>{item.books?.title} ×{item.quantity}</span>
              <span style={{ fontWeight:600, whiteSpace:'nowrap' }}>{(Number(item.books?.price)*item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ display:'flex', justifyContent:'space-between', padding:'14px 0 0', fontFamily:'var(--font-serif)', fontSize:'1.2rem', fontWeight:700 }}>
            <span>Jami</span>
            <span>{total.toLocaleString()} so'm</span>
          </div>
        </div>
      </div>
    </div>
  );
}
