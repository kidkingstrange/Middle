-- Everything Middle owns lives in its own schema, so it can share a Supabase project with
-- another app without touching that app's tables. The API must be told about it once:
-- Project Settings -> Data API -> Exposed schemas -> add "middle".
create schema middle;
grant usage on schema middle to anon, authenticated, service_role;
alter default privileges in schema middle grant all on tables to anon, authenticated, service_role;
alter default privileges in schema middle grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema middle grant execute on functions to anon, authenticated, service_role;

-- ==========================================
-- 1. TABLES
-- ==========================================

-- Customers (CRM) Table
create table middle.customers (
    id uuid references auth.users on delete cascade not null primary key,
    email text unique not null,
    first_name text,
    last_name text,
    phone text,
    address jsonb,
    total_spent numeric default 0,
    total_orders integer default 0,
    last_order_date timestamptz,
    customer_segment text default 'new' check (customer_segment in ('new', 'returning', 'vip', 'at_risk', 'churned')),
    tags text[] default '{}',
    notes text,
    email_opt_in boolean default true,
    is_admin boolean default false,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Products Table
create table middle.products (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    slug text unique not null,
    description text,
    price numeric not null,
    compare_at_price numeric,
    currency text default 'NGN',
    product_type text check (product_type in ('physical', 'digital')),
    category text,
    tags text[] default '{}',
    images text[] default '{}',
    digital_file_url text,
    stock_quantity integer default 0,
    is_active boolean default true,
    metadata jsonb default '{}',
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Orders Table
create table middle.orders (
    id uuid default gen_random_uuid() primary key,
    customer_id uuid references middle.customers(id) on delete set null,
    order_number text unique not null,
    status text default 'pending' check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
    payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
    payment_reference text,
    items jsonb not null,
    subtotal numeric not null,
    shipping_cost numeric default 0,
    total numeric not null,
    shipping_address jsonb,
    notes text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Email Campaigns Table
create table middle.email_campaigns (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    subject text not null,
    body_html text not null,
    segment_filter jsonb,
    status text default 'draft' check (status in ('draft', 'scheduled', 'sent')),
    scheduled_for timestamptz,
    sent_at timestamptz,
    stats jsonb default '{}',
    created_at timestamptz default now()
);

-- Product Recommendations Table
create table middle.product_recommendations (
    id uuid default gen_random_uuid() primary key,
    customer_id uuid references middle.customers(id) on delete cascade not null,
    product_id uuid references middle.products(id) on delete cascade not null,
    score numeric,
    reason text,
    emailed boolean default false,
    created_at timestamptz default now()
);

-- ==========================================
-- 2. ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
alter table middle.customers enable row level security;
alter table middle.products enable row level security;
alter table middle.orders enable row level security;
alter table middle.email_campaigns enable row level security;
alter table middle.product_recommendations enable row level security;

-- Products Policies
create policy "Products are viewable by everyone." on middle.products
    for select using (true);

create policy "Products are editable by admins." on middle.products
    for all using (
        exists (select 1 from middle.customers where id = auth.uid() and is_admin = true)
    );

-- Customers Policies
create policy "Users can view their own customer profile." on middle.customers
    for select using (auth.uid() = id);

create policy "Users can update their own customer profile." on middle.customers
    for update using (auth.uid() = id);

create policy "Admins can view all customers." on middle.customers
    for all using (
        exists (select 1 from middle.customers where id = auth.uid() and is_admin = true)
    );

-- Orders Policies
create policy "Users can view their own orders." on middle.orders
    for select using (auth.uid() = customer_id);

create policy "Users can insert their own orders." on middle.orders
    for insert with check (auth.uid() = customer_id);

create policy "Admins can view and edit all orders." on middle.orders
    for all using (
        exists (select 1 from middle.customers where id = auth.uid() and is_admin = true)
    );

-- Email Campaigns Policies
create policy "Email campaigns are accessible by admins only." on middle.email_campaigns
    for all using (
        exists (select 1 from middle.customers where id = auth.uid() and is_admin = true)
    );

-- Product Recommendations Policies
create policy "Users can view their own recommendations." on middle.product_recommendations
    for select using (auth.uid() = customer_id);

create policy "Admins can manage all recommendations." on middle.product_recommendations
    for all using (
        exists (select 1 from middle.customers where id = auth.uid() and is_admin = true)
    );

-- ==========================================
-- 3. FUNCTIONS & TRIGGERS
-- ==========================================

-- Function to handle auto-updating `updated_at` column
create or replace function middle.handle_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

-- Triggers for `updated_at`
create trigger on_customer_updated
    before update on middle.customers
    for each row execute procedure middle.handle_updated_at();

create trigger on_product_updated
    before update on middle.products
    for each row execute procedure middle.handle_updated_at();

create trigger on_order_updated
    before update on middle.orders
    for each row execute procedure middle.handle_updated_at();

-- Function to auto-create customer profile on auth.user signup
create or replace function middle.handle_new_user() 
returns trigger as $$
begin
    insert into middle.customers (id, email, first_name, last_name)
    values (
        new.id, 
        new.email, 
        new.raw_user_meta_data->>'first_name', 
        new.raw_user_meta_data->>'last_name'
    );
    return new;
end;
$$ language plpgsql security definer;

-- Trigger for auth.users signup
-- Logins are shared by the whole project, so only sign-ups made in this shop become customers.
create trigger middle_on_auth_user_created
    after insert on auth.users
    for each row when (new.raw_user_meta_data->>'shop' = 'middle')
    execute procedure middle.handle_new_user();

-- Function to auto-generate order_number (Format: MID-YYYY-XXXXX)
create or replace function middle.generate_order_number()
returns trigger as $$
declare
    year_str text;
    seq_val integer;
begin
    year_str := to_char(now(), 'YYYY');
    
    -- In a high-traffic production app, we'd use a robust sequence per year.
    -- For simplicity, we count existing orders for this year and pad length.
    select count(*) + 1 into seq_val from middle.orders where to_char(created_at, 'YYYY') = year_str;
    
    new.order_number := 'MID-' || year_str || '-' || lpad(seq_val::text, 5, '0');
    return new;
end;
$$ language plpgsql;

create trigger on_order_created_generate_number
    before insert on middle.orders
    for each row
    when (new.order_number is null)
    execute procedure middle.generate_order_number();

-- Function to update customer totals when an order status becomes 'paid'
create or replace function middle.update_customer_stats_on_payment()
returns trigger as $$
begin
    -- Only act if the payment_status CHANGED to 'paid'
    if new.payment_status = 'paid' and old.payment_status != 'paid' then
        update middle.customers
        set 
            total_spent = total_spent + new.total,
            total_orders = total_orders + 1,
            last_order_date = new.created_at
        where id = new.customer_id;
    end if;
    return new;
end;
$$ language plpgsql;

create trigger on_order_payment_status_paid
    after update on middle.orders
    for each row execute procedure middle.update_customer_stats_on_payment();

-- Function for Edge Functions / Rpc to quickly check admin status
create or replace function middle.is_admin(user_id uuid)
returns boolean as $$
declare
    admin_status boolean;
begin
    select is_admin into admin_status from middle.customers where id = user_id;
    return coalesce(admin_status, false);
end;
$$ language plpgsql security definer;
