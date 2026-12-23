export type ProductType = "physical" | "digital";

/** One size or colour, with its own stock. */
export interface ProductOption { name: string; stock: number }

export interface Review {
    id: string;
    product_id: string;
    name: string;
    rating: number;
    body: string | null;
    hidden: boolean;
    created_at: string;
}

export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    price: number;
    compare_at_price: number | null;
    product_type: ProductType;
    category: string | null;
    tags: string[];
    images: string[];
    stock_quantity: number;
    /** Empty when the product comes one way only. */
    options: ProductOption[];
    option_label: string;
    is_active: boolean;
    created_at: string;
}

export interface OrderItem {
    product_id: string;
    slug: string;
    name: string;
    price: number;
    quantity: number;
    image: string | null;
    option?: string | null;
    product_type: ProductType;
}

export interface Address {
    street: string;
    city: string;
    state: string;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface Order {
    id: string;
    customer_id: string | null;
    order_number: string;
    access_token: string;
    status: OrderStatus;
    payment_status: "pending" | "paid" | "failed" | "refunded";
    payment_reference: string | null;
    items: OrderItem[];
    subtotal: number;
    shipping_cost: number;
    total: number;
    shipping_address: Address | null;
    customer_name: string | null;
    email: string | null;
    phone: string | null;
    notes: string | null;
    delivery_note: string | null;
    shipped_at: string | null;
    delivered_at: string | null;
    created_at: string;
    paid_at: string | null;
}
