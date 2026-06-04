import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import { Cart } from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import { Login } from './pages/Login';
import Register from './pages/Register';
import { AdminDashboard, AdminBooks, AdminOrders } from './pages/AdminPages';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading" style={{minHeight:'100vh'}}><div className="spinner"/></div>;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, profile, loading } = useAuth();
  if (loading) return <div className="loading" style={{minHeight:'100vh'}}><div className="spinner"/></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profile && profile.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/books"       element={<Books />} />
          <Route path="/books/:id"   element={<BookDetail />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />
          <Route path="/cart"        element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/checkout"    element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/orders"      element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/admin"       element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/books" element={<AdminRoute><AdminBooks /></AdminRoute>} />
          <Route path="/admin/orders"element={<AdminRoute><AdminOrders /></AdminRoute>} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
