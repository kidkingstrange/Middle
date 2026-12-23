-- Run after 0001_initial.sql. Safe on a database that already holds data.
-- Fixes: products unreadable (policy recursion), customers able to make themselves
-- admin, customers able to insert "paid" orders, download links readable by anyone.

-- ------------------------------------------------------------
-- 1. Admin check that does not trigger the customers policies
-- ------------------------------------------------------------
create or replace function middle.is_admin(user_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
    select coalesce((select c.is_admin from middle.customers c where c.id = is_admin.user_id), false);
$$;

drop policy if exists "Admins can view all customers." on middle.customers;
create policy "Admins can manage all customers." on middle.customers
    for all using ((select middle.is_admin(auth.uid())))
    with check ((select middle.is_admin(auth.uid())));

drop policy if exists "Products are viewable by everyone." on middle.products;
create policy "Active products are viewable by everyone." on middle.products
    for select using (is_active or (select middle.is_admin(auth.uid())));

drop policy if exists "Products are editable by admins." on middle.products;
create policy "Products are editable by admins." on middle.products
    for all using ((select middle.is_admin(auth.uid())))
    with check ((select middle.is_admin(auth.uid())));

drop policy if exists "Admins can view and edit all orders." on middle.orders;
create policy "Admins can view and edit all orders." on middle.orders
    for all using ((select middle.is_admin(auth.uid())))
    with check ((select middle.is_admin(auth.uid())));

drop policy if exists "Email campaigns are accessible by admins only." on middle.email_campaigns;
create policy "Email campaigns are accessible by admins only." on middle.email_campaigns
    for all using ((select middle.is_admin(auth.uid())))
    with check ((select middle.is_admin(auth.uid())));

drop policy if exists "Admins can manage all recommendations." on middle.product_recommendations;
create policy "Admins can manage all recommendations." on middle.product_recommendations
    for all using ((select middle.is_admin(auth.uid())))
    with check ((select middle.is_admin(auth.uid())));

-- ------------------------------------------------------------
-- 2. Customers may edit contact details only, never is_admin or spend
-- ------------------------------------------------------------
revoke insert, update, delete on middle.customers from anon, authenticated;
grant update (first_name, last_name, phone, address, email_opt_in) on middle.customers to authenticated;

-- Orders are created by the server only, with prices read from the database.
drop policy if exists "Users can insert their own orders." on middle.orders;
revoke insert, update, delete on middle.orders from anon, authenticated;
grant update (status, notes) on middle.orders to authenticated; -- row access still admin-only

-- ------------------------------------------------------------
-- 3. Orders: guest checkout, private order link
-- ------------------------------------------------------------
alter table middle.orders
    add column if not exists email text,
    add column if not exists phone text,
    add column if not exists customer_name text,
    add column if not exists access_token uuid not null default gen_random_uuid(),
    add column if not exists paid_at timestamptz;

create unique index if not exists orders_access_token_key on middle.orders (access_token);
create unique index if not exists orders_payment_reference_key on middle.orders (payment_reference);
create index if not exists orders_customer_id_idx on middle.orders (customer_id, created_at desc);
create index if not exists products_active_idx on middle.products (is_active, created_at desc);

-- Counting rows gave two simultaneous orders the same number; a sequence cannot.
create sequence if not exists middle.order_number_seq;
select setval('middle.order_number_seq', greatest((select count(*) from middle.orders), 1), (select count(*) > 0 from middle.orders));

create or replace function middle.generate_order_number()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
    new.order_number := 'MID-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('middle.order_number_seq')::text, 5, '0');
    return new;
end;
$$;

-- ------------------------------------------------------------
-- 4. Download files, kept out of the public products table
-- ------------------------------------------------------------
create table if not exists middle.product_files (
    product_id uuid primary key references middle.products(id) on delete cascade,
    path text not null,
    updated_at timestamptz default now()
);
alter table middle.product_files enable row level security;
create policy "Admins can manage product files." on middle.product_files
    for all using ((select middle.is_admin(auth.uid())))
    with check ((select middle.is_admin(auth.uid())));

insert into middle.product_files (product_id, path)
    select id, digital_file_url from middle.products where coalesce(digital_file_url, '') <> ''
    on conflict (product_id) do nothing;
alter table middle.products drop column if exists digital_file_url;

-- ------------------------------------------------------------
-- 5. Newsletter sign-ups
-- ------------------------------------------------------------
create table if not exists middle.subscribers (
    id uuid primary key default gen_random_uuid(),
    email text unique not null,
    subscribed boolean not null default true,
    created_at timestamptz default now()
);
alter table middle.subscribers enable row level security;
create policy "Admins can view subscribers." on middle.subscribers
    for select using ((select middle.is_admin(auth.uid())));

-- ------------------------------------------------------------
-- 6. Settle a payment exactly once
-- ------------------------------------------------------------
-- Called by both the Paystack webhook and the return page; whichever is second is a no-op.
drop trigger if exists on_order_payment_status_paid on middle.orders;
drop function if exists middle.update_customer_stats_on_payment();

create or replace function middle.mark_order_paid(p_reference text, p_amount_kobo numeric)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
    o middle.orders%rowtype;
    item jsonb;
    left_over integer;
    short text := '';
begin
    select * into o from middle.orders where payment_reference = p_reference for update;
    if not found then return 'not_found'; end if;
    if o.payment_status = 'paid' then return 'already_paid'; end if;
    if p_amount_kobo < round(o.total * 100) then return 'amount_mismatch'; end if;

    for item in select * from jsonb_array_elements(o.items) loop
        if item->>'product_type' = 'physical' then
            update middle.products
                set stock_quantity = stock_quantity - (item->>'quantity')::int
                where id = (item->>'product_id')::uuid
                returning stock_quantity into left_over;
            if left_over < 0 then
                short := short || 'Oversold: ' || (item->>'name') || ' (short by ' || least(-left_over, (item->>'quantity')::int) || '). ';
                update middle.products set stock_quantity = 0 where id = (item->>'product_id')::uuid;
            end if;
        end if;
    end loop;

    update middle.orders set
        payment_status = 'paid',
        paid_at = now(),
        -- Orders with nothing to ship are finished the moment they are paid.
        status = case when exists (select 1 from jsonb_array_elements(o.items) i where i->>'product_type' = 'physical')
                      then 'processing' else 'delivered' end,
        notes = nullif(trim(coalesce(notes, '') || ' ' || short), '')
    where id = o.id;

    if o.customer_id is not null then
        update middle.customers set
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
revoke execute on function middle.mark_order_paid(text, numeric) from public, anon, authenticated;
grant execute on function middle.mark_order_paid(text, numeric) to service_role;

alter function middle.handle_new_user() set search_path = '';
alter function middle.handle_updated_at() set search_path = '';
