-- Run this in Supabase SQL Editor.
-- 1) Creates products table and a private owner allow-list.
-- 2) Public can read active products only.
-- 3) Only the user UUID inserted into private.owner_accounts can manage products/images.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.owner_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table private.owner_accounts enable row level security;

create or replace function public.is_pote_ghar_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.owner_accounts
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_pote_ghar_owner() from public;
grant execute on function public.is_pote_ghar_owner() to authenticated;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text,
  category text not null,
  description text,
  price numeric(12,2) check (price is null or price >= 0),
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock','low_stock','out_of_stock')),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products
  for select to anon, authenticated using (is_active = true or public.is_pote_ghar_owner());
drop policy if exists "Owner can insert products" on public.products;
create policy "Owner can insert products" on public.products
  for insert to authenticated with check (public.is_pote_ghar_owner());
drop policy if exists "Owner can update products" on public.products;
create policy "Owner can update products" on public.products
  for update to authenticated using (public.is_pote_ghar_owner()) with check (public.is_pote_ghar_owner());
drop policy if exists "Owner can delete products" on public.products;
create policy "Owner can delete products" on public.products
  for delete to authenticated using (public.is_pote_ghar_owner());

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images" on storage.objects
  for select to public using (bucket_id='product-images');
drop policy if exists "Owner can upload product images" on storage.objects;
create policy "Owner can upload product images" on storage.objects
  for insert to authenticated with check (bucket_id='product-images' and public.is_pote_ghar_owner());
drop policy if exists "Owner can update product images" on storage.objects;
create policy "Owner can update product images" on storage.objects
  for update to authenticated using (bucket_id='product-images' and public.is_pote_ghar_owner())
  with check (bucket_id='product-images' and public.is_pote_ghar_owner());
drop policy if exists "Owner can delete product images" on storage.objects;
create policy "Owner can delete product images" on storage.objects
  for delete to authenticated using (bucket_id='product-images' and public.is_pote_ghar_owner());

-- AFTER creating the owner account in Supabase Authentication:
-- Replace the UUID below with that user's Auth UID and run:
-- insert into private.owner_accounts(user_id) values ('YOUR-AUTH-USER-UUID');
