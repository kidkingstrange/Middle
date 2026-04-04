-- ==========================================
-- Middle Ecommerce Platform Seed Data
-- ==========================================
-- This script safely inserts 12 high-quality mock products into 
-- your `products` table for testing the Next.js Storefront UI.

-- Clear previous products (Optional - Comment out if you want to keep existing data)
-- TRUNCATE TABLE public.products CASCADE;

-- Categories: Tech, Home, Digital, Apparel

INSERT INTO public.products (name, slug, description, price, compare_at_price, product_type, category, tags, images, digital_file_url, stock_quantity, is_active)
VALUES 
-- Tech / Physical
(
    'Aether Levitating Planter', 
    'aether-levitating-planter', 
    'A minimalist, zero-gravity planter that suspends your favorite small plants in mid-air using magnetic levitation. Adds a futuristic touch to any desk setup.', 
    65000, 
    80000, 
    'physical', 
    'Home Decor', 
    '{"tech", "home", "featured"}', 
    '{"https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    15, 
    true
),
(
    'Onyx Mechanical Keyboard', 
    'onyx-mechanical-keyboard', 
    'A premium 75% hot-swappable mechanical keyboard featuring CNC machined aluminum chassis, sound-dampening foam, and custom linear switches for the ultimate typing experience.', 
    120000, 
    150000, 
    'physical', 
    'Tech', 
    '{"tech", "workspace", "new"}', 
    '{"https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    5, 
    true
),
(
    'Luminal Desk Lamp', 
    'luminal-desk-lamp', 
    'An ultra-thin LED desk lamp with touch controls, adjustable color temperatures, and wireless Qi charging built directly into the base.', 
    45000, 
    null, 
    'physical', 
    'Tech', 
    '{"tech", "workspace"}', 
    '{"https://images.unsplash.com/photo-1513506003901-1e6a229e9d15?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    25, 
    true
),

-- Apparel / Physical
(
    'Midnight Essential Hoodie', 
    'midnight-essential-hoodie', 
    'Crafted from heavy-weight, 100% organic cotton. This hoodie offers a relaxed fit, drop shoulders, and a minimalist aesthetic perfect for everyday wear.', 
    35000, 
    null, 
    'physical', 
    'Apparel', 
    '{"clothing", "essentials", "featured"}', 
    '{"https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    50, 
    true
),
(
    'Nomad Canvas Tote', 
    'nomad-canvas-tote', 
    'A durable, water-resistant canvas tote bag designed for creatives on the go. Features dedicated laptop sleeves and interior organization pockets.', 
    18000, 
    25000, 
    'physical', 
    'Apparel', 
    '{"accessories", "sale"}', 
    '{"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    100, 
    true
),

-- Home Decor / Physical
(
    'Ceramic Matcha Bowl Set', 
    'ceramic-matcha-bowl-set', 
    'Hand-thrown ceramic matcha set including a traditional bamboo whisk and scoop. Authentic Japanese design for your mindful morning routines.', 
    28000, 
    null, 
    'physical', 
    'Home Decor', 
    '{"home", "kitchen"}', 
    '{"https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    12, 
    true
),
(
    'Amber Glass Vase', 
    'amber-glass-vase', 
    'A mid-century modern inspired amber glass vase. Beautifully catches the light and serves as a stunning centerpiece with or without flora.', 
    15000, 
    20000, 
    'physical', 
    'Home Decor', 
    '{"home", "sale"}', 
    '{"https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    8, 
    true
),
(
    'Concrete Coaster Set', 
    'concrete-coaster-set', 
    'Set of 4 geometric concrete coasters with cork backing. Industrial minimalist design that protects your surfaces in style.', 
    8500, 
    null, 
    'physical', 
    'Home Decor', 
    '{"home", "accessories"}', 
    '{"https://images.unsplash.com/photo-1600100780447-b27161bcfcde?auto=format&fit=crop&q=80&w=800"}', 
    null, 
    40, 
    true
),

-- Digital Products
(
    'Mastering Next.js 14 (E-Book)', 
    'mastering-nextjs-14', 
    'A comprehensive, 300-page digital e-book covering Server Components, Server Actions, and advanced App Router patterns. Immediate PDF download.', 
    15000, 
    null, 
    'digital', 
    'Education', 
    '{"digital", "tech", "featured"}', 
    '{"https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800"}', 
    'https://example.com/downloads/mastering-nextjs.pdf', 
    999, 
    true
),
(
    'Cinematic Lightroom Presets', 
    'cinematic-lightroom-presets', 
    'A curated pack of 15 Adobe Lightroom presets designed to give your photography a moody, cinematic film aesthetic instantly. Compatible with Desktop & Mobile.', 
    5000, 
    12000, 
    'digital', 
    'Photography', 
    '{"digital", "creative", "sale"}', 
    '{"https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=800"}', 
    'https://example.com/downloads/cinematic-presets.zip', 
    999, 
    true
),
(
    'SaaS Figma Dashboard UI Kit', 
    'saas-figma-dashboard-ui-kit', 
    'Accelerate your design workflow with over 200+ meticulously crafted, responsive components and 10+ dashboard layouts specifically tailored for SaaS products.', 
    45000, 
    null, 
    'digital', 
    'Design', 
    '{"digital", "tech", "design"}', 
    '{"https://images.unsplash.com/photo-1618761714954-0b8cd0026356?auto=format&fit=crop&q=80&w=800"}', 
    'https://example.com/downloads/saas-ui-kit.fig', 
    999, 
    true
),
(
    'Lofi Beats: Royalty Free Audio Pack', 
    'lofi-beats-audio-pack', 
    '50 high-quality, completely royalty-free Lofi tracks perfect for background music in vlogs, streams, and podcasts. Includes both MP3 and WAV stems.', 
    8000, 
    null, 
    'digital', 
    'Audio', 
    '{"digital", "creative"}', 
    '{"https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800"}', 
    'https://example.com/downloads/lofi-audio-pack.zip', 
    999, 
    true
);
