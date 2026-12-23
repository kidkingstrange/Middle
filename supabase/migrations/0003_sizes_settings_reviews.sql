-- Run after 0002_secure_checkout.sql. Safe on a database that already holds data.
-- Adds: sizes with their own stock, shop settings the owner can edit, reviews from
-- real buyers, delivery updates, and cancelling an order.

-- ------------------------------------------------------------
-- 1. Sizes (or colours): [{"name": "M", "stock": 4}, ...]
-- ------------------------------------------------------------
alter table public.products
    add column if not exists options jsonb not null default '[]',
    add column if not exists option_label text not null default 'Size';

-- With options, the product's stock is always the sum of theirs.
create or replace function public.sum_option_stock()
returns trigger language plpgsql set search_path = '' as $$
begin
    if jsonb_array_length(new.options) > 0 then
        new.stock_quantity := (select sum(greatest((e->>'stock')::int, 0)) from jsonb_array_elements(new.options) e);
    end if;
    return new;
end;
$$;
drop trigger if exists products_sum_option_stock on public.products;
create trigger products_sum_option_stock before insert or update on public.products
    for each row execute procedure public.sum_option_stock();

-- ------------------------------------------------------------
-- 2. Shop settings: one row, edited in the admin
-- ------------------------------------------------------------
create table if not exists public.store_settings (
    id boolean primary key default true check (id),
    delivery_fee numeric not null default 2500 check (delivery_fee >= 0),
    free_delivery_over numeric check (free_delivery_over > 0),
    delivery_time text,
    returns_policy text,
    contact_email text,
    whatsapp text,
    instagram text,
    order_alert_email text,
    updated_at timestamptz default now()
);
insert into public.store_settings (id) values (true) on conflict do nothing;
alter table public.store_settings enable row level security;
drop policy if exists "Shop settings are public." on public.store_settings;
create policy "Shop settings are public." on public.store_settings for select using (true);
drop policy if exists "Admins can edit shop settings." on public.store_settings;
create policy "Admins can edit shop settings." on public.store_settings
    for update using ((select public.is_admin(auth.uid())))
    with check ((select public.is_admin(auth.uid())));
-- Where order alerts go is nobody else's business, so that column is left out.
revoke all on public.store_settings from anon, authenticated;
grant select (id, delivery_fee, free_delivery_over, delivery_time, returns_policy, contact_email, whatsapp, instagram)
    on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;

-- ------------------------------------------------------------
-- 3. Reviews: written by the server, only for delivered orders
-- ------------------------------------------------------------
create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),
    product_id uuid not null references public.products(id) on delete cascade,
    order_id uuid not null references public.orders(id) on delete cascade,
    name text not null,
    rating integer not null check (rating between 1 and 5),
    body text,
    hidden boolean not null default false,
    created_at timestamptz not null default now(),
    unique (order_id, product_id)
);
create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);
alter table public.reviews enable row level security;
drop policy if exists "Visible reviews are public." on public.reviews;
create policy "Visible reviews are public." on public.reviews
    for select using (not hidden or (select public.is_admin(auth.uid())));
drop policy if exists "Admins can hide reviews." on public.reviews;
create policy "Admins can hide reviews." on public.reviews
    for update using ((select public.is_admin(auth.uid())))
    with check ((select public.is_admin(auth.uid())));
revoke all on public.reviews from anon, authenticated;
grant select (id, product_id, name, rating, body, hidden, created_at) on public.reviews to anon, authenticated;
grant update (hidden) on public.reviews to authenticated; -- nobody can reword a review

-- ------------------------------------------------------------
-- 4. Delivery updates
-- ------------------------------------------------------------
alter table public.orders
    add column if not exists delivery_note text,
    add column if not exists shipped_at timestamptz,
    add column if not exists delivered_at timestamptz;
grant update (delivery_note, shipped_at, delivered_at) on public.orders to authenticated; -- row access still admin-only

-- ------------------------------------------------------------
-- 5. Stock that knows about sizes; paying and cancelling
-- ------------------------------------------------------------
create or replace function public.shift_stock(p_product uuid, p_option text, p_by integer)
returns void language sql security definer set search_path = '' as $$
    update public.products p set
        stock_quantity = case when jsonb_array_length(p.options) = 0 then p.stock_quantity + p_by else p.stock_quantity end,
        options = coalesce((
            select jsonb_agg(case when e->>'name' = p_option then jsonb_set(e, '{stock}', to_jsonb((e->>'stock')::int + p_by)) else e end order by n)
            from jsonb_array_elements(p.options) with ordinality t(e, n)), '[]')
    where p.id = p_product;
$$;
revoke execute on function public.shift_stock(uuid, text, integer) from public, anon, authenticated;

create or replace function public.mark_order_paid(p_reference text, p_amount_kobo numeric)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
    o public.orders%rowtype;
    p public.products%rowtype;
    item jsonb;
    settled jsonb := '[]';
    wanted integer;
    have integer;
    taken integer;
    short text := '';
begin
    select * into o from public.orders where payment_reference = p_reference for update;
    if not found then return 'not_found'; end if;
    if o.payment_status = 'paid' then return 'already_paid'; end if;
    if o.payment_status = 'refunded' or o.status = 'cancelled' then return 'closed'; end if;
    if p_amount_kobo < round(o.total * 100) then return 'amount_mismatch'; end if;

    -- Always in the same order, so two payments can never wait on each other.
    for item in select e from jsonb_array_elements(o.items) e order by e->>'product_id', e->>'option' loop
        if item->>'product_type' = 'physical' then
            wanted := (item->>'quantity')::int;
            have := 0;
            select * into p from public.products where id = (item->>'product_id')::uuid for update;
            if found then
                have := case when jsonb_array_length(p.options) = 0 then p.stock_quantity
                    else coalesce((select (e->>'stock')::int from jsonb_array_elements(p.options) e where e->>'name' = item->>'option' limit 1), 0) end;
            end if;
            taken := greatest(0, least(have, wanted));
            if taken > 0 then perform public.shift_stock(p.id, item->>'option', -taken); end if;
            if taken < wanted then
                short := short || 'Oversold: ' || (item->>'name') || coalesce(', ' || (item->>'option'), '') || ' (short by ' || (wanted - taken) || '). ';
            end if;
            item := item || jsonb_build_object('taken', taken);
        end if;
        settled := settled || jsonb_build_array(item);
    end loop;

    update public.orders set
        payment_status = 'paid',
        paid_at = now(),
        items = settled,
        -- Orders with nothing to ship are finished the moment they are paid.
        status = case when exists (select 1 from jsonb_array_elements(o.items) i where i->>'product_type' = 'physical')
                      then 'processing' else 'delivered' end,
        notes = nullif(trim(coalesce(notes, '') || ' ' || short), '')
    where id = o.id;

    if o.customer_id is not null then
        update public.customers set
            total_spent = coalesce(total_spent, 0) + o.total,
            total_orders = coalesce(total_orders, 0) + 1,
            last_order_date = now(),
            customer_segment = case
                when coalesce(total_spent, 0) + o.total > 500000 then 'vip'
                when coalesce(total_orders, 0) + 1 >= 2 then 'returning'
                else 'new' end
        where id = o.customer_id;
    end if;

    return 'paid';
end;
$$;
revoke execute on function public.mark_order_paid(text, numeric) from public, anon, authenticated;
grant execute on function public.mark_order_paid(text, numeric) to service_role;

-- The refund itself is made in Paystack. This closes the order and puts back what it took.
create or replace function public.cancel_order(p_order uuid)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
    o public.orders%rowtype;
    item jsonb;
begin
    if not public.is_admin(auth.uid()) then raise exception 'Admins only'; end if;
    select * into o from public.orders where id = p_order for update;
    if not found then return 'not_found'; end if;
    if o.status = 'cancelled' then return 'cancelled'; end if;

    if o.payment_status = 'paid' then
        for item in select e from jsonb_array_elements(o.items) e order by e->>'product_id', e->>'option' loop
            if item->>'product_type' = 'physical' then
                perform public.shift_stock((item->>'product_id')::uuid, item->>'option', coalesce((item->>'taken')::int, (item->>'quantity')::int));
            end if;
        end loop;
        if o.customer_id is not null then
            update public.customers set
                total_spent = greatest(0, coalesce(total_spent, 0) - o.total),
                total_orders = greatest(0, coalesce(total_orders, 0) - 1),
                customer_segment = case
                    when coalesce(total_spent, 0) - o.total > 500000 then 'vip'
                    when coalesce(total_orders, 0) - 1 >= 2 then 'returning'
                    else 'new' end
            where id = o.customer_id;
        end if;
    end if;

    update public.orders set
        status = 'cancelled',
        payment_status = case when payment_status = 'paid' then 'refunded' else payment_status end
    where id = o.id;
    return 'cancelled';
end;
$$;
revoke execute on function public.cancel_order(uuid) from public, anon;
grant execute on function public.cancel_order(uuid) to authenticated;
