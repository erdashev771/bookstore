import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminStats, getAllOrders, updateOrderStatus, getBooks, getCategories, createBook, updateBook, deleteBook } from '../lib/supabase';

// ── Admin Dashboard ─────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => { getAdminStats().then(setStats); }, []);

  if (!stats) return <div className="loading"><div className="spinner"/></div>;

  const cards = [
    { label: 'Kitoblar', value: stats.totalBooks, icon: '📚', link: '/admin/books' },
    { label: 'Foydalanuvchilar', value: stats.totalUsers, icon: '👥' },
    { label: 'Buyurtmalar', value: stats.totalOrders, icon: '📦', link: '/admin/orders' },
    { label: 'Daromad', value: `${Number(stats.totalRevenue).toLocaleString()} so'm`, icon: '💰' },
    { label: 'Kutilayotgan', value: stats.pendingOrders, icon: '⏳', link: '/admin/orders' },
  ];

  const STATUS = { pending:'Kutilmoqda', confirmed:'Tasdiqlandi', shipping:'Yetkazilmoqda', delivered:'Yetkazildi', cancelled:'Bekor qilindi' };

  return (
    <div className="container" style={{ padding: '40px 24px 80px' }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 32 }}>Admin Panel</h1>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:16, marginBottom:40 }}>
        {cards.map((c,i) => (
          <div key={i} className="card" style={{ padding:24, textAlign:'center' }}>
            <div style={{ fontSize:36, marginBottom:8 }}>{c.icon}</div>
            <div style={{ fontFamily:'var(--font-serif)', fontSize:'1.9rem', fontWeight:700, color:'var(--ink)' }}>{c.value}</div>
            <div style={{ color:'var(--muted)', fontSize:13, marginTop:4 }}>{c.label}</div>
            {c.link && <Link to={c.link} style={{ color:'var(--gold)', fontSize:13, marginTop:8, display:'block' }}>Ko'rish →</Link>}
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:32 }}>
        <div className="card" style={{ padding:24 }}>
          <h2 style={{ fontFamily:'var(--font-serif)', fontSize:'1.3rem', marginBottom:16 }}>Oxirgi buyurtmalar</h2>
          {stats.recentOrders.map(o => (
            <div key={o.id} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--warm2)', fontSize:14 }}>
              <span><strong>#{o.id}</strong> — {o.profiles?.name}</span>
              <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                <span>{Number(o.total_price).toLocaleString()} so'm</span>
                <span className={`badge badge-${o.status}`}>{STATUS[o.status]}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding:24 }}>
          <h2 style={{ fontFamily:'var(--font-serif)', fontSize:'1.3rem', marginBottom:16 }}>Ko'p sotilganlar</h2>
          {stats.topBooks.map((b,i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--warm2)', fontSize:14 }}>
              <span>{i+1}. {b.title}</span>
              <strong>{b.sold} ta</strong>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:'flex', gap:12, marginTop:32 }}>
        <Link to="/admin/books" className="btn btn-primary">📚 Kitoblar</Link>
        <Link to="/admin/orders" className="btn btn-outline">📦 Buyurtmalar</Link>
      </div>
    </div>
  );
}

// ── Admin Books ─────────────────────────────────────────
const emptyForm = { title:'', author:'', description:'', price:'', stock:'', category_id:'', isbn:'', language:"O'zbek", pages:'', published_year:'' };

export function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');

  const fetchAll = () => getBooks({ limit: 100 }).then(d => setBooks(d.books || []));

  useEffect(() => { fetchAll(); getCategories().then(setCategories); }, []);

  const openEdit = (b) => {
    setEditBook(b);
    setForm({ title:b.title, author:b.author, description:b.description||'', price:b.price, stock:b.stock, category_id:b.category_id||'', isbn:b.isbn||'', language:b.language||"O'zbek", pages:b.pages||'', published_year:b.published_year||'' });
    setShowForm(true); setImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      const data = { ...form, price: Number(form.price), stock: Number(form.stock), category_id: form.category_id || null, pages: form.pages || null, published_year: form.published_year || null };
      if (editBook) { await updateBook(editBook.id, data, image); setMsg('✅ Yangilandi!'); }
      else { await createBook(data, image); setMsg('✅ Kitob qo\'shildi!'); }
      fetchAll(); setShowForm(false);
    } catch (err) { setMsg('❌ ' + (err.message || 'Xato')); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`"${title}" ni o'chirasizmi?`)) return;
    await deleteBook(id); fetchAll();
  };

  const filtered = books.filter(b => b.title?.toLowerCase().includes(search.toLowerCase()) || b.author?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="container" style={{ padding:'40px 24px 80px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:'var(--font-serif)', fontSize:'2rem' }}>Kitoblar ({books.length})</h1>
        <button className="btn btn-primary" onClick={() => { setEditBook(null); setForm(emptyForm); setShowForm(true); }}>+ Yangi kitob</button>
      </div>
      {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

      <input type="search" placeholder="Qidirish..." value={search} onChange={e => setSearch(e.target.value)}
        style={{ padding:'10px 14px', border:'1.5px solid var(--border)', borderRadius:8, width:'100%', marginBottom:20, fontFamily:'var(--font-sans)', fontSize:14 }} />

      {/* Modal */}
      {showForm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div className="card" style={{ padding:32, width:'100%', maxWidth:620, maxHeight:'90vh', overflowY:'auto' }}>
            <h2 style={{ fontFamily:'var(--font-serif)', fontSize:'1.4rem', marginBottom:22 }}>{editBook ? 'Tahrirlash' : 'Yangi kitob'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                {[['title',"Sarlavha *",true],['author',"Muallif *",true],['price',"Narx *",true,'number'],['stock',"Miqdor",false,'number'],['isbn',"ISBN",false],['pages',"Sahifalar",false,'number'],['published_year',"Yil",false,'number']].map(([k,lbl,req,type='text']) => (
                  <div className="form-group" key={k}>
                    <label>{lbl}</label>
                    <input type={type} value={form[k]} onChange={e => setForm({...form,[k]:e.target.value})} required={req} />
                  </div>
                ))}
                <div className="form-group">
                  <label>Kategoriya</label>
                  <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                    <option value="">Tanlang</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn:'span 2' }}>
                  <label>Tavsif</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} style={{ width:'100%', padding:'10px 14px', border:'1.5px solid var(--border)', borderRadius:8, fontFamily:'var(--font-sans)', resize:'vertical', fontSize:14 }} />
                </div>
                <div className="form-group" style={{ gridColumn:'span 2' }}>
                  <label>Muqova rasmi</label>
                  <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
                  {editBook?.image_url && !image && <img src={editBook.image_url} alt="" style={{ width:50, height:66, objectFit:'cover', borderRadius:4, marginTop:8 }} />}
                </div>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:8 }}>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saqlanmoqda...' : 'Saqlash'}</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Bekor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card" style={{ overflow:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ background:'var(--warm)' }}>
              {['Rasm','Sarlavha','Muallif','Narx','Miqdor','Reyting','Amal'].map(h => (
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:12, fontWeight:700, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--muted)', borderBottom:'2px solid var(--border)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(book => (
              <tr key={book.id} style={{ borderBottom:'1px solid var(--warm2)' }}>
                <td style={{ padding:'10px 16px' }}>
                  {book.image_url ? <img src={book.image_url} alt="" style={{ width:38, height:50, objectFit:'cover', borderRadius:4 }} /> : <span style={{ fontSize:26 }}>📖</span>}
                </td>
                <td style={{ padding:'10px 16px', maxWidth:200 }}><strong style={{ fontSize:14 }}>{book.title}</strong></td>
                <td style={{ padding:'10px 16px', fontSize:13, color:'var(--muted)' }}>{book.author}</td>
                <td style={{ padding:'10px 16px', fontSize:14, fontWeight:600 }}>{Number(book.price).toLocaleString()}</td>
                <td style={{ padding:'10px 16px' }}>
                  <span style={{ color: book.stock===0 ? 'var(--danger)' : book.stock<5 ? '#d97706' : 'var(--success)', fontWeight:600, fontSize:14 }}>{book.stock}</span>
                </td>
                <td style={{ padding:'10px 16px', fontSize:13 }}>⭐ {book.rating} ({book.review_count})</td>
                <td style={{ padding:'10px 16px' }}>
                  <div style={{ display:'flex', gap:8 }}>
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(book)}>✏️</button>
                    <button className="btn btn-sm btn-rust" onClick={() => handleDelete(book.id, book.title)} style={{ background:'var(--rust)', color:'white' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p style={{ textAlign:'center', padding:40, color:'var(--muted)' }}>Kitob topilmadi</p>}
      </div>
    </div>
  );
}

// ── Admin Orders ─────────────────────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const STATUS = { pending:'Kutilmoqda', confirmed:'Tasdiqlandi', shipping:'Yetkazilmoqda', delivered:'Yetkazildi', cancelled:'Bekor qilindi' };

  const fetchOrders = () => {
    setLoading(true);
    getAllOrders({ status: filter || undefined }).then(d => setOrders(d.orders || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleStatus = async (id, status) => {
    await updateOrderStatus(id, status);
    fetchOrders();
  };

  return (
    <div className="container" style={{ padding:'40px 24px 80px' }}>
      <h1 style={{ fontFamily:'var(--font-serif)', fontSize:'2rem', marginBottom:24 }}>Buyurtmalar</h1>
      <div style={{ display:'flex', gap:8, marginBottom:24, flexWrap:'wrap' }}>
        {['', ...Object.keys(STATUS)].map(s => (
          <button key={s} className={`btn btn-sm ${filter===s ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(s)}>
            {s ? STATUS[s] : 'Barchasi'}
          </button>
        ))}
      </div>
      {loading ? <div className="loading"><div className="spinner"/></div> : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {orders.map(order => (
            <div key={order.id} className="card" style={{ padding:20 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
                <div>
                  <strong style={{ fontFamily:'var(--font-serif)', fontSize:'1.05rem' }}>Buyurtma #{order.id}</strong>
                  <span style={{ marginLeft:12, color:'var(--muted)', fontSize:13 }}>{new Date(order.created_at).toLocaleString('uz')}</span>
                  <div style={{ marginTop:4, fontSize:13, color:'var(--muted)' }}>👤 {order.profiles?.name}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <strong style={{ fontFamily:'var(--font-serif)', fontSize:'1.05rem' }}>{Number(order.total_price).toLocaleString()} so'm</strong>
                  <select value={order.status} onChange={e => handleStatus(order.id, e.target.value)}
                    style={{ padding:'6px 12px', border:'1.5px solid var(--border)', borderRadius:7, fontFamily:'var(--font-sans)', cursor:'pointer', fontSize:13 }}>
                    {Object.entries(STATUS).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
              {order.address && <p style={{ fontSize:13, color:'var(--muted)', marginTop:8 }}>📍 {order.address} | 📞 {order.phone}</p>}
            </div>
          ))}
          {orders.length === 0 && <p style={{ textAlign:'center', padding:60, color:'var(--muted)' }}>Buyurtma topilmadi</p>}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
