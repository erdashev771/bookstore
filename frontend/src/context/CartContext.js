import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCart, addToCart as sbAddToCart, updateCartItem, clearCart as sbClearCart } from '../lib/supabase';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) { setCart([]); return; }
    try {
      const data = await getCart(user.id);
      setCart(data || []);
    } catch { setCart([]); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (bookId, quantity = 1) => {
    await sbAddToCart(user.id, bookId, quantity);
    await fetchCart();
  };

  const updateItem = async (id, quantity) => {
    await updateCartItem(id, quantity);
    await fetchCart();
  };

  const removeItem = async (id) => {
    await updateCartItem(id, 0);
    await fetchCart();
  };

  const clearCart = async () => {
    await sbClearCart(user.id);
    setCart([]);
  };

  const total = cart.reduce((s, i) => s + (i.books?.price || 0) * i.quantity, 0);
  const count = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, total, count, addToCart, updateItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
