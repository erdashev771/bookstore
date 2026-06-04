import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getUserOrders } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const STATUS = { pending:'Kutilmoqda', confirmed:'Tasdiqlandi', shipping:'Yetkazilmoqda', delivered:'Yetkazildi', cancelled:'Bekor qilindi' };

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (user) getUserOrders(user.id).then(setOrders).finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="container" style={{ padding: '40px 24px 80px' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 32 }}>Buyurtmalarim</h1>
      {location.state?.successId && (
        <div className="alert alert-success">✅ Buyurtma #{location.state.successId} muvaffaqiyatli qabul qilindi!</div>
      )}
      {loading ? <div className="loading"><div className="spinner"/></div> : (
        orders.length === 0 ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '60px 0' }}>Hali buyurtma yo'q.</p>
        ) : orders.map(order => (
          <div key={order.id} className="card" style={{ padding: 24, marginBottom: 16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:12, marginBottom:14 }}>
              <div>
                <strong style={{ fontFamily:'var(--font-serif)', fontSize:'1.1rem' }}>Buyurtma #{order.id}</strong>
                <span style={{ marginLeft:12, color:'var(--muted)', fontSize:13 }}>{new Date(order.created_at).toLocaleDateString('uz')}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <span className={`badge badge-${order.status}`}>{STATUS[order.status]}</span>
                <strong style={{ fontFamily:'var(--font-serif)', fontSize:'1.1rem' }}>{Number(order.total_price).toLocaleString()} so'm</strong>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {(order.order_items || []).map(item => (
                <div key={item.id} style={{ display:'flex', justifyContent:'space-between', fontSize:14, padding:'5px 0', borderBottom:'1px solid var(--warm2)', color:'var(--ink2)' }}>
                  <span>{item.books?.title}</span>
                  <span>×{item.quantity} — {(Number(item.price)*item.quantity).toLocaleString()} so'm</span>
                </div>
              ))}
            </div>
            {order.address && <p style={{ marginTop:10, fontSize:13, color:'var(--muted)' }}>📍 {order.address}</p>}
          </div>
        ))
      )}
    </div>
  );
}
