import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('⚠️  .env faylida REACT_APP_SUPABASE_URL va REACT_APP_SUPABASE_ANON_KEY kerak!');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── AUTH ───────────────────────────────────────────────
export const signUp = async (name, email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { name } }
  });
  if (error) throw error;
  return data;
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
};

export const signOut = () => supabase.auth.signOut();

export const getProfile = async (userId) => {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
  return data;
};

// ─── BOOKS ──────────────────────────────────────────────
export const getBooks = async ({ search, category, sort = 'created_at', order = 'desc', page = 1, limit = 12 } = {}) => {
  let query = supabase.from('books').select('*, categories(name, slug, emoji)', { count: 'exact' });

  if (search) query = query.or(`title.ilike.%${search}%,author.ilike.%${search}%`);
  if (category) query = query.eq('categories.slug', category);

  const validSorts = ['price', 'rating', 'created_at', 'title', 'review_count'];
  const sf = validSorts.includes(sort) ? sort : 'created_at';
  query = query.order(sf, { ascending: order === 'asc' });

  const from = (page - 1) * limit;
  query = query.range(from, from + limit - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { books: data, total: count, totalPages: Math.ceil(count / limit) };
};

export const getBookById = async (id) => {
  const { data, error } = await supabase
    .from('books')
    .select('*, categories(name, slug, emoji), reviews(*, profiles(name))')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

export const createBook = async (bookData, imageFile) => {
  let image_url = null;
  if (imageFile) {
    const ext = imageFile.name.split('.').pop();
    const path = `books/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('books').upload(path, imageFile);
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from('books').getPublicUrl(path);
      image_url = urlData.publicUrl;
    }
  }
  const { data, error } = await supabase.from('books').insert({ ...bookData, image_url }).select().single();
  if (error) throw error;
  return data;
};

export const updateBook = async (id, bookData, imageFile) => {
  let updates = { ...bookData };
  if (imageFile) {
    const ext = imageFile.name.split('.').pop();
    const path = `books/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('books').upload(path, imageFile);
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from('books').getPublicUrl(path);
      updates.image_url = urlData.publicUrl;
    }
  }
  const { data, error } = await supabase.from('books').update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteBook = async (id) => {
  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) throw error;
};

// ─── CATEGORIES ─────────────────────────────────────────
export const getCategories = async () => {
  const { data, error } = await supabase
    .from('categories')
    .select('*, books(count)')
    .order('name');
  if (error) throw error;
  return data.map(c => ({ ...c, book_count: c.books?.[0]?.count || 0 }));
};

export const createCategory = async (cat) => {
  const slug = cat.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
  const { data, error } = await supabase.from('categories').insert({ ...cat, slug }).select().single();
  if (error) throw error;
  return data;
};

// ─── CART ────────────────────────────────────────────────
export const getCart = async (userId) => {
  const { data, error } = await supabase
    .from('cart')
    .select('*, books(id, title, author, price, image_url, stock)')
    .eq('user_id', userId);
  if (error) throw error;
  return data;
};

export const addToCart = async (userId, bookId, quantity = 1) => {
  const existing = await supabase.from('cart').select('*').eq('user_id', userId).eq('book_id', bookId).single();
  if (existing.data) {
    const { error } = await supabase.from('cart').update({ quantity: existing.data.quantity + quantity }).eq('id', existing.data.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('cart').insert({ user_id: userId, book_id: bookId, quantity });
    if (error) throw error;
  }
};

export const updateCartItem = async (id, quantity) => {
  if (quantity <= 0) {
    const { error } = await supabase.from('cart').delete().eq('id', id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('cart').update({ quantity }).eq('id', id);
    if (error) throw error;
  }
};

export const clearCart = async (userId) => {
  const { error } = await supabase.from('cart').delete().eq('user_id', userId);
  if (error) throw error;
};

// ─── ORDERS ─────────────────────────────────────────────
export const createOrder = async (userId, { address, phone, note, items }) => {
  let total = 0;
  const orderItems = [];
  for (const item of items) {
    const { data: book } = await supabase.from('books').select('price, stock, title').eq('id', item.book_id).single();
    if (!book || book.stock < item.quantity) throw new Error(`"${book?.title}" uchun yetarli miqdor yo'q`);
    total += book.price * item.quantity;
    orderItems.push({ book_id: item.book_id, quantity: item.quantity, price: book.price });
  }

  const { data: order, error } = await supabase.from('orders').insert({ user_id: userId, total_price: total, address, phone, note, status: 'pending' }).select().single();
  if (error) throw error;

  const itemsToInsert = orderItems.map(i => ({ ...i, order_id: order.id }));
  await supabase.from('order_items').insert(itemsToInsert);

  for (const item of orderItems) {
    const { data: book } = await supabase.from('books').select('stock').eq('id', item.book_id).single();
    await supabase.from('books').update({ stock: book.stock - item.quantity }).eq('id', item.book_id);
  }

  await clearCart(userId);
  return order;
};

export const getUserOrders = async (userId) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*, books(title, author, image_url))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const getAllOrders = async ({ status, page = 1, limit = 20 } = {}) => {
  let query = supabase
    .from('orders')
    .select('*, profiles(name, phone)', { count: 'exact' })
    .order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  const from = (page - 1) * limit;
  query = query.range(from, from + limit - 1);
  const { data, error, count } = await query;
  if (error) throw error;
  return { orders: data, total: count };
};

export const updateOrderStatus = async (id, status) => {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) throw error;
};

// ─── REVIEWS ────────────────────────────────────────────
export const addReview = async (userId, bookId, rating, comment) => {
  const { error } = await supabase.from('reviews').insert({ user_id: userId, book_id: bookId, rating, comment });
  if (error) throw error;
  const { data: reviews } = await supabase.from('reviews').select('rating').eq('book_id', bookId);
  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  await supabase.from('books').update({ rating: Math.round(avg * 10) / 10, review_count: reviews.length }).eq('id', bookId);
};

// ─── ADMIN STATS ────────────────────────────────────────
export const getAdminStats = async () => {
  const [books, users, orders, revenue, pending, recentOrders, topBooks] = await Promise.all([
    supabase.from('books').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('total_price').neq('status', 'cancelled'),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('orders').select('id, total_price, status, created_at, profiles(name)').order('created_at', { ascending: false }).limit(5),
    supabase.from('order_items').select('book_id, quantity, books(title, author)').limit(50),
  ]);

  const totalRevenue = (revenue.data || []).reduce((s, o) => s + o.total_price, 0);
  const bookSales = {};
  (topBooks.data || []).forEach(i => {
    const key = i.book_id;
    if (!bookSales[key]) bookSales[key] = { title: i.books?.title, sold: 0 };
    bookSales[key].sold += i.quantity;
  });
  const sortedBooks = Object.values(bookSales).sort((a, b) => b.sold - a.sold).slice(0, 5);

  return {
    totalBooks: books.count || 0,
    totalUsers: users.count || 0,
    totalOrders: orders.count || 0,
    totalRevenue,
    pendingOrders: pending.count || 0,
    recentOrders: recentOrders.data || [],
    topBooks: sortedBooks,
  };
};
