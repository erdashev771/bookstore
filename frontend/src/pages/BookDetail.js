import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBookById, addReview } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Stars } from '../components/BookCard';
import './BookDetail.css';

export default function BookDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState('');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  const load = () => getBookById(id).then(setBook).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);

  const handleAdd = async () => {
    if (!user) { window.location.href = '/login'; return; }
    try { await addToCart(book.id, qty); setMsg('✅ Savatga qo\'shildi!'); }
    catch { setMsg('❌ Xato yuz berdi'); }
    setTimeout(() => setMsg(''), 2500);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await addReview(user.id, book.id, review.rating, review.comment);
      setReviewMsg('✅ Sharh qo\'shildi!');
      setReview({ rating: 5, comment: '' });
      load();
    } catch (err) { setReviewMsg('❌ ' + (err.message || 'Xato')); }
  };

  if (loading) return <div className="loading" style={{minHeight:'60vh'}}><div className="spinner"/></div>;
  if (!book) return <div className="container" style={{padding:'40px 0'}}><p>Kitob topilmadi</p></div>;

  const category = book.categories;
  const reviews = book.reviews || [];

  return (
    <div className="book-detail-page">
      <div className="container">
        <Link to="/books" className="back-link">← Katalogga qaytish</Link>
        <div className="detail-layout">
          {/* Image */}
          <div className="detail-img-wrap">
            {book.image_url ? (
              <img src={book.image_url} alt={book.title} />
            ) : (
              <div className="detail-placeholder">
                <span>{category?.emoji || '📖'}</span>
                <span>{book.title}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-info">
            {category && <span className="detail-cat">{category.emoji} {category.name}</span>}
            <h1>{book.title}</h1>
            <p className="detail-author">✍️ {book.author}</p>

            <div className="detail-rating">
              <Stars rating={book.rating} size={16} />
              <span>{book.rating} reyting · {book.review_count} sharh</span>
            </div>

            <div className="detail-chips">
              {book.language && <span>{book.language}</span>}
              {book.pages && <span>{book.pages} bet</span>}
              {book.published_year && <span>{book.published_year}-yil</span>}
            </div>

            {book.description && <p className="detail-desc">{book.description}</p>}

            <div className="detail-price">{Number(book.price).toLocaleString()} so'm</div>

            {book.stock > 0 ? (
              <p className="in-stock">✓ Mavjud ({book.stock} ta qolgan)</p>
            ) : (
              <p className="out-stock">✕ Tugagan</p>
            )}

            {book.stock > 0 && (
              <div className="detail-cta">
                <div className="qty-ctrl">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(Math.min(book.stock, qty + 1))}>+</button>
                </div>
                <button className="btn btn-primary btn-lg" onClick={handleAdd}>🛒 Savatga qo'shish</button>
              </div>
            )}
            {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}
          </div>
        </div>

        {/* Reviews */}
        <div className="reviews-wrap">
          <h2>Sharhlar {reviews.length > 0 && `(${reviews.length})`}</h2>
          {user && (
            <form onSubmit={handleReview} className="review-form card">
              <h3>Sharh qoldiring</h3>
              <div className="star-pick">
                {[1,2,3,4,5].map(i => (
                  <span key={i} className={`star-pick-star ${i <= review.rating ? 'active' : ''}`}
                    onClick={() => setReview({...review, rating: i})}>★</span>
                ))}
              </div>
              <textarea value={review.comment} onChange={e => setReview({...review, comment: e.target.value})}
                placeholder="Kitob haqida fikringizni yozing..." rows={3} />
              {reviewMsg && <div className={`alert ${reviewMsg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{reviewMsg}</div>}
              <button type="submit" className="btn btn-primary btn-sm">Yuborish</button>
            </form>
          )}

          <div className="reviews-list">
            {reviews.length === 0 ? (
              <p className="no-reviews">Hali sharh yo'q. Birinchi bo'ling!</p>
            ) : reviews.map(r => (
              <div key={r.id} className="review-card">
                <div className="review-top">
                  <div className="reviewer-avatar">{r.profiles?.name?.[0]?.toUpperCase()}</div>
                  <div>
                    <strong>{r.profiles?.name}</strong>
                    <Stars rating={r.rating} />
                  </div>
                  <span className="review-date">{new Date(r.created_at).toLocaleDateString('uz')}</span>
                </div>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
