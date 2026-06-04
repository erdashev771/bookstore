import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './BookCard.css';

export const Stars = ({ rating, size = 13 }) => (
  <div className="stars">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`star ${i <= Math.round(rating) ? '' : 'empty'}`} style={{ fontSize: size }}>★</span>
    ))}
  </div>
);

export default function BookCard({ book }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) { window.location.href = '/login'; return; }
    setAdding(true);
    try {
      await addToCart(book.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch {}
    setAdding(false);
  };

  const category = book.categories || book;
  const emoji = category?.emoji || '📚';
  const catName = category?.name || book.category_name || '';

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-cover">
        {book.image_url ? (
          <img src={book.image_url} alt={book.title} loading="lazy" />
        ) : (
          <div className="book-placeholder">
            <span>{emoji}</span>
            <span className="placeholder-title">{book.title}</span>
          </div>
        )}
        <div className="book-overlay">
          <button
            className={`add-btn ${added ? 'added' : ''}`}
            onClick={handleAdd}
            disabled={book.stock === 0 || adding}
          >
            {book.stock === 0 ? 'Tugagan' : added ? '✓ Qo\'shildi' : '+ Savatga'}
          </button>
        </div>
        {book.is_featured && <div className="featured-tag">Tanlangan</div>}
        {book.stock === 0 && <div className="sold-out-tag">Tugagan</div>}
      </div>

      <div className="book-meta">
        {catName && <span className="book-cat">{emoji} {catName}</span>}
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">{book.author}</p>
        <div className="book-bottom">
          <div className="book-rating">
            <Stars rating={book.rating} />
            <span className="cnt">({book.review_count})</span>
          </div>
          <span className="book-price">{Number(book.price).toLocaleString()} so'm</span>
        </div>
      </div>
    </Link>
  );
}
