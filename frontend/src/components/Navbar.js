import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, profile, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setMenuOpen(false); setMobileOpen(false); }, [location]);

  const handleLogout = async () => { await logout(); navigate('/'); };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <span className="logo-icon">𝔎</span>
          <span className="logo-text">KitobDo'kon</span>
        </Link>

        {/* Center links */}
        <div className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Bosh sahifa</Link>
          <Link to="/books" className={location.pathname.startsWith('/books') ? 'active' : ''}>Katalog</Link>
        </div>

        {/* Right actions */}
        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/cart" className={`nav-cart ${count > 0 ? 'has-items' : ''}`} aria-label="Savat">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 2 3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
                {count > 0 && <span className="cart-badge">{count}</span>}
              </Link>

              <div className="user-dropdown">
                <button className="user-trigger" onClick={() => setMenuOpen(!menuOpen)}>
                  <span className="user-avatar">{(profile?.name || user.email)?.[0]?.toUpperCase()}</span>
                  <span className="user-name">{profile?.name?.split(' ')[0]}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {menuOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <span>{profile?.name}</span>
                      <small>{user.email}</small>
                    </div>
                    <div className="dropdown-divider"/>
                    <Link to="/orders">📦 Buyurtmalarim</Link>
                    {isAdmin && <>
                      <div className="dropdown-divider"/>
                      <Link to="/admin">🎛 Admin panel</Link>
                      <Link to="/admin/books">📚 Kitoblar</Link>
                      <Link to="/admin/orders">📋 Buyurtmalar</Link>
                    </>}
                    <div className="dropdown-divider"/>
                    <button onClick={handleLogout}>↩ Chiqish</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="btn btn-ghost btn-sm">Kirish</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Ro'yxat</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="nav-hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
            <span/><span/><span/>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="mobile-menu">
          <Link to="/">Bosh sahifa</Link>
          <Link to="/books">Katalog</Link>
          {user ? <>
            <Link to="/cart">Savat {count > 0 && `(${count})`}</Link>
            <Link to="/orders">Buyurtmalarim</Link>
            {isAdmin && <Link to="/admin">Admin panel</Link>}
            <button onClick={handleLogout}>Chiqish</button>
          </> : <>
            <Link to="/login">Kirish</Link>
            <Link to="/register">Ro'yxatdan o'tish</Link>
          </>}
        </div>
      )}
    </nav>
  );
}
