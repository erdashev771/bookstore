import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getBooks, getCategories } from '../lib/supabase';
import BookCard from '../components/BookCard';
import './Books.css';

export default function Books() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'created_at';
  const page = parseInt(searchParams.get('page') || '1');

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBooks({ search, category, sort, page, limit: 12 });
      setBooks(data.books || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } finally { setLoading(false); }
  }, [search, category, sort, page]);

  useEffect(() => { getCategories().then(setCategories); }, []);
  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const update = (key, val) => {
    const p = new URLSearchParams(searchParams);
    val ? p.set(key, val) : p.delete(key);
    if (key !== 'page') p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="books-page">
      <div className="books-page-header">
        <div className="container">
          <h1>Kitoblar katalogi <span>({total})</span></h1>
          <div className="books-controls">
            <div className="search-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input
                type="search" placeholder="Qidirish..."
                value={search} onChange={e => update('search', e.target.value)}
              />
            </div>
            <select value={sort} onChange={e => update('sort', e.target.value)}>
              <option value="created_at">Yangi</option>
              <option value="price">Arzon</option>
              <option value="rating">Reyting</option>
              <option value="title">A–Z</option>
              <option value="review_count">Ko'p muhokama</option>
            </select>
          </div>
        </div>
      </div>

      <div className="container books-layout">
        {/* Sidebar */}
        <aside className="books-sidebar">
          <div className="sidebar-section">
            <h3>Kategoriya</h3>
            <button className={`sfilter-btn ${!category ? 'active' : ''}`} onClick={() => update('category', '')}>
              <span>📚 Barchasi</span>
            </button>
            {categories.map(cat => (
              <button key={cat.id} className={`sfilter-btn ${category === cat.slug ? 'active' : ''}`}
                onClick={() => update('category', cat.slug)}>
                <span>{cat.emoji} {cat.name}</span>
                <small>{cat.book_count}</small>
              </button>
            ))}
          </div>
        </aside>

        {/* Main */}
        <div className="books-main">
          {loading ? (
            <div className="loading"><div className="spinner"/><span>Yuklanmoqda...</span></div>
          ) : books.length === 0 ? (
            <div className="books-empty">
              <span>🔍</span>
              <p>"{search || category}" bo'yicha kitob topilmadi</p>
            </div>
          ) : (
            <>
              <div className="books-grid">
                {books.map(book => <BookCard key={book.id} book={book} />)}
              </div>
              {totalPages > 1 && (
                <div className="pagination">
                  <button className="btn btn-outline btn-sm" onClick={() => update('page', page - 1)} disabled={page <= 1}>← Oldingi</button>
                  <span>{page} / {totalPages}</span>
                  <button className="btn btn-outline btn-sm" onClick={() => update('page', page + 1)} disabled={page >= totalPages}>Keyingi →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
