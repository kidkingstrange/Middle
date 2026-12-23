-- ==========================================
-- SUPABASE STORAGE CONFIGURATION
-- Run this in the Supabase SQL Editor
-- ==========================================

-- Create the Storage buckets for Products
insert into storage.buckets (id, name, public) 
values 
  ('product-images', 'product-images', true),
  ('digital-products', 'digital-products', false)
on conflict (id) do nothing;

-- Supabase already enables row level security on storage.objects.

-- ==========================================
-- Product Images Policies (Public Read, Admin Write)
-- ==========================================

create policy "Product images are publicly accessible" 
  on storage.objects for select 
  using (bucket_id = 'product-images');

create policy "Admins can upload product images" 
  on storage.objects for insert 
  with check (
    bucket_id = 'product-images' and
    (select public.is_admin(auth.uid()))
  );

create policy "Admins can update product images" 
  on storage.objects for update 
  using (
    bucket_id = 'product-images' and
    (select public.is_admin(auth.uid()))
  );

create policy "Admins can delete product images" 
  on storage.objects for delete 
  using (
    bucket_id = 'product-images' and
    (select public.is_admin(auth.uid()))
  );


-- ==========================================
-- Digital Products Policies (Admin Write/Read only)
-- We will generate signed URLs via the server for customers who buy them.
-- ==========================================

create policy "Admins can manage digital files" 
  on storage.objects for all 
  using (
    bucket_id = 'digital-products' and
    (select public.is_admin(auth.uid()))
  );
