// Cart.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export function Cart() {
  const { cart, total, updateItem, removeItem } = useCart();

  if (cart.length === 0) return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, textAlign: 'center', padding: 20 }}>
      <span style={{ fontSize: 64 }}>🛒</span>
      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem' }}>Savat bo'sh</h2>
      <p style={{ color: 'var(--muted)' }}>Kitoblarni savatga qo'shing</p>
      <Link to="/books" className="btn btn-primary">Katalogga o'tish</Link>
    </div>
  );

  return (
    <div className="container" style={{ padding: '40px 24px 80px' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 32 }}>Savat</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {cart.map(item => {
            const book = item.books || {};
            return (
              <div key={item.id} className="card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ width: 60, height: 78, borderRadius: 6, background: 'var(--warm2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0, overflow: 'hidden' }}>
                  {book.image_url ? <img src={book.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📖'}
                </div>
                <div style={{ flex: 1 }}>
                  <Link to={`/books/${item.book_id}`} style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', fontSize: '1rem' }}>{book.title}</Link>
                  <p style={{ color: 'var(--muted)', fontSize: 13 }}>{book.author}</p>
                  <p style={{ fontWeight: 600, fontSize: 14, marginTop: 4 }}>{Number(book.price).toLocaleString()} so'm</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 7, overflow: 'hidden' }}>
                  <button onClick={() => updateItem(item.id, item.quantity - 1)} style={{ background: 'var(--warm)', border: 'none', width: 32, height: 36, cursor: 'pointer', fontSize: 16, fontWeight: 600 }}>−</button>
                  <span style={{ padding: '0 14px', fontWeight: 600, minWidth: 36, textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => updateItem(item.id, item.quantity + 1)} disabled={item.quantity >= book.stock} style={{ background: 'var(--warm)', border: 'none', width: 32, height: 36, cursor: 'pointer', fontSize: 16, fontWeight: 600 }}>+</button>
                </div>
                <div style={{ minWidth: 110, textAlign: 'right', fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.05rem' }}>
                  {(Number(book.price) * item.quantity).toLocaleString()} so'm
                </div>
                <button onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 18, padding: '4px 6px', borderRadius: 6, transition: 'color 0.15s' }}
                  onMouseOver={e=>e.target.style.color='var(--danger)'} onMouseOut={e=>e.target.style.color='var(--muted)'}>✕</button>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ padding: 24, position: 'sticky', top: 88 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginBottom: 20 }}>Jami</h2>
          {cart.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, color: 'var(--ink2)', borderBottom: '1px solid var(--warm2)' }}>
              <span>{item.books?.title} ×{item.quantity}</span>
              <span>{(Number(item.books?.price) * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 700, borderTop: '2px solid var(--border)', marginTop: 8 }}>
            <span>Jami</span>
            <span>{total.toLocaleString()} so'm</span>
          </div>
          <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', marginTop: 8, fontSize: 15 }}>Buyurtma berish →</Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
