import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBooks, getCategories } from '../lib/supabase';
import BookCard from '../components/BookCard';
import './Home.css';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      getBooks({ sort: 'rating', order: 'desc', limit: 8 }),
      getCategories()
    ]).then(([booksData, cats]) => {
      setFeatured(booksData.books || []);
      setCategories(cats || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/books?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="home">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-grain"/>
          <div className="hero-glow"/>
        </div>
        <div className="hero-content container">
          <div className="hero-badge">📚 O'zbekiston kitob do'koni</div>
          <h1 className="hero-title">
            Har bir sahifada<br/>
            <em>yangi dunyo</em> ochiladi
          </h1>
          <p className="hero-desc">
            Ming yillik adabiyotdan zamonaviy nashriyotgacha — barchasi bir joyda.
            Tez yetkazib berish. Haqiqiy narxlar.
          </p>

          <form onSubmit={handleSearch} className="hero-search">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Kitob nomi yoki muallif..."
            />
            <button type="submit" className="btn btn-gold">Qidirish</button>
          </form>

          <div className="hero-stats">
            <div className="stat"><strong>5,000+</strong><span>Kitob</span></div>
            <div className="stat-sep"/>
            <div className="stat"><strong>500+</strong><span>Muallif</span></div>
            <div className="stat-sep"/>
            <div className="stat"><strong>48h</strong><span>Yetkazish</span></div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="section-cats container">
        <div className="section-header">
          <p className="section-eyebrow">Katalog</p>
          <h2 className="section-title">Janrlar bo'yicha <em>ko'ring</em></h2>
        </div>
        <div className="cats-grid">
          {categories.map(cat => (
            <Link key={cat.id} to={`/books?category=${cat.slug}`} className="cat-tile">
              <span className="cat-emoji">{cat.emoji}</span>
              <span className="cat-name">{cat.name}</span>
              <span className="cat-count">{cat.book_count} ta</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured books ── */}
      <section className="section-books">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-eyebrow">Top kitoblar</p>
              <h2 className="section-title">Eng <em>mashhur</em> asarlar</h2>
            </div>
            <Link to="/books" className="btn btn-outline">Barchasini ko'rish →</Link>
          </div>
          {loading ? (
            <div className="loading"><div className="spinner"/><span>Yuklanmoqda...</span></div>
          ) : (
            <div className="books-grid">
              {featured.map(book => <BookCard key={book.id} book={book} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Banner ── */}
      <section className="promo container">
        <div className="promo-inner">
          <div className="promo-text">
            <p className="section-eyebrow" style={{ color: 'var(--gold2)' }}>Maxsus taklif</p>
            <h2>Birinchi buyurtmaga <em>10% chegirma</em></h2>
            <p>Ro'yxatdan o'ting va maxsus kodingizni oling. Bugun boshlang.</p>
          </div>
          <Link to="/register" className="btn btn-gold btn-lg">Hoziroq ro'yxatdan o'ting →</Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <span className="footer-logo">𝔎 KitobDo'kon</span>
            <p>O'zbek kitobsevarlar uchun eng yaxshi platforma</p>
          </div>
          <div className="footer-links">
            <Link to="/books">Katalog</Link>
            <Link to="/login">Kirish</Link>
            <Link to="/register">Ro'yxat</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
