-- =============================================
-- KitobDo'kon — Supabase SQL Schema
-- Supabase Dashboard > SQL Editor ga nusxalab joylashtiring
-- =============================================

-- Extensions
create extension if not exists "uuid-ossp";

-- USERS (Supabase auth bilan ishlaydi, qo'shimcha ma'lumotlar)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  role text default 'user' check (role in ('user', 'admin')),
  phone text,
  created_at timestamptz default now()
);

-- CATEGORIES
create table if not exists public.categories (
  id serial primary key,
  name text not null,
  slug text unique not null,
  description text,
  emoji text default '📚',
  created_at timestamptz default now()
);

-- BOOKS
create table if not exists public.books (
  id serial primary key,
  title text not null,
  author text not null,
  description text,
  price numeric(10,2) not null,
  stock integer default 0,
  category_id integer references public.categories(id) on delete set null,
  image_url text,
  isbn text,
  language text default 'O''zbek',
  pages integer,
  published_year integer,
  rating numeric(2,1) default 0,
  review_count integer default 0,
  is_featured boolean default false,
  created_at timestamptz default now()
);

-- ORDERS
create table if not exists public.orders (
  id serial primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  total_price numeric(10,2) not null,
  status text default 'pending' check (status in ('pending','confirmed','shipping','delivered','cancelled')),
  address text,
  phone text,
  note text,
  created_at timestamptz default now()
);

-- ORDER ITEMS
create table if not exists public.order_items (
  id serial primary key,
  order_id integer references public.orders(id) on delete cascade,
  book_id integer references public.books(id) on delete set null,
  quantity integer not null,
  price numeric(10,2) not null
);

-- CART
create table if not exists public.cart (
  id serial primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  book_id integer references public.books(id) on delete cascade,
  quantity integer default 1,
  created_at timestamptz default now(),
  unique(user_id, book_id)
);

-- REVIEWS
create table if not exists public.reviews (
  id serial primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  book_id integer references public.books(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now(),
  unique(user_id, book_id)
);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.categories enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.cart enable row level security;
alter table public.reviews enable row level security;

-- Profiles policies
create policy "Public profiles are viewable" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Books & Categories - everyone can read
create policy "Books are public" on public.books for select using (true);
create policy "Categories are public" on public.categories for select using (true);

-- Books - only admin can write
create policy "Admin can manage books" on public.books for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admin can manage categories" on public.categories for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Cart - own cart only
create policy "Users manage own cart" on public.cart for all using (auth.uid() = user_id);

-- Orders
create policy "Users see own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users create orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Admin see all orders" on public.orders for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Admin update orders" on public.orders for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Order items
create policy "Users see own order items" on public.order_items for select
  using (exists (select 1 from public.orders where id = order_id and user_id = auth.uid()));
create policy "Users create order items" on public.order_items for insert with check (true);
create policy "Admin see all order items" on public.order_items for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Reviews
create policy "Reviews are public" on public.reviews for select using (true);
create policy "Users manage own reviews" on public.reviews for all using (auth.uid() = user_id);

-- =============================================
-- TRIGGER: Auto-create profile on signup
-- =============================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'user')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- SEED DATA
-- =============================================
insert into public.categories (name, slug, emoji) values
  ('Roman', 'roman', '📖'),
  ('Ilmiy', 'ilmiy', '🔬'),
  ('Bolalar', 'bolalar', '🧒'),
  ('Tarix', 'tarix', '🏛️'),
  ('Falsafa', 'falsafa', '🤔'),
  ('Biznes', 'biznes', '💼'),
  ('She''riyat', 'sheriyat', '✍️'),
  ('Darsliklar', 'darsliklar', '📝')
on conflict (slug) do nothing;

insert into public.books (title, author, description, price, stock, category_id, language, pages, published_year, rating, review_count, is_featured) values
  ('O''tkan kunlar', 'Abdulla Qodiriy', 'O''zbek adabiyotining durdonasi — bu tarixiy roman sevgi, sadoqat va jasorat haqida so''zlaydi.', 45000, 50, 1, 'O''zbek', 384, 1925, 4.9, 245, true),
  ('Mehrobdan chayon', 'Abdulla Qodiriy', 'Sevgi va sadoqat haqida kuchli roman. O''zbek klassik adabiyotining yetuk namunasi.', 42000, 35, 1, 'O''zbek', 312, 1929, 4.8, 189, true),
  ('Kecha va kunduz', 'Cho''lpon', 'O''zbek modernizmining asosiy asarlaridan. Inqilob davri hayotini yorqin tasvirlaydi.', 38000, 28, 1, 'O''zbek', 256, 1936, 4.7, 156, true),
  ('Sariq devni minib', 'Xudoiberdi To''xtaboyev', 'Bolalar uchun eng sevimli sarguzasht romani. Har bir yosh o''quvchi uchun.', 25000, 80, 3, 'O''zbek', 192, 1967, 4.8, 312, true),
  ('O''zbek tarixi', 'Azimov B.', 'O''zbekiston tarixi bo''yicha to''liq va ilmiy qo''llanma.', 65000, 45, 4, 'O''zbek', 450, 2021, 4.7, 134, false),
  ('Atom fizikasi', 'Karimov A.', 'Zamonaviy fizika darsligi. Oliy ta''lim uchun mo''ljallangan.', 85000, 20, 2, 'O''zbek', 520, 2020, 4.5, 67, false),
  ('Falsafa asoslari', 'Nazarov R.', 'Falsafa faniga kirish kursi. Dunyo falsafasi tarixi va asosiy oqimlar.', 55000, 30, 5, 'O''zbek', 380, 2019, 4.4, 89, false),
  ('Biznes va muvaffaqiyat', 'Toshmatov U.', 'Biznesda muvaffaqiyatga erishish sirlari. Amaliy maslahatlar va real misollar.', 78000, 60, 6, 'O''zbek', 290, 2023, 4.6, 203, false)
on conflict do nothing;

-- =============================================
-- STORAGE BUCKET for book images
-- =============================================
-- Supabase Dashboard > Storage > New bucket
-- Bucket name: "books"
-- Public: true
