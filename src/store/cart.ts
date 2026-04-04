import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    id: string;
    product_id: string;
    name: string;
    price: number;
    quantity: number;
    image_url?: string | null;
    product_type: 'physical' | 'digital';
    stock_quantity: number;
}

interface CartState {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'id'>) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, quantity: number) => void;
    clearCart: () => void;
    getCartTotal: () => number;
    getCartCount: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],

            addItem: (newItem) => set((state) => {
                const existingItemIndex = state.items.findIndex(
                    item => item.product_id === newItem.product_id
                );

                if (existingItemIndex > -1) {
                    // Item exists, update quantity
                    const updatedItems = [...state.items];
                    const existingItem = updatedItems[existingItemIndex];

                    // Don't exceed stock for physical items
                    let newQuantity = existingItem.quantity + newItem.quantity;
                    if (newItem.product_type === 'physical' && newQuantity > newItem.stock_quantity) {
                        newQuantity = newItem.stock_quantity;
                    }

                    // Digital items can only have quantity 1 conceptually.
                    if (newItem.product_type === 'digital') {
                        newQuantity = 1;
                    }

                    updatedItems[existingItemIndex] = {
                        ...existingItem,
                        quantity: Math.max(1, newQuantity)
                    };
                    return { items: updatedItems };
                }

                // New item
                const id = crypto.randomUUID();
                return {
                    items: [...state.items, {
                        ...newItem,
                        id,
                        quantity: newItem.product_type === 'digital' ? 1 : Math.min(newItem.quantity, newItem.stock_quantity)
                    }]
                };
            }),

            removeItem: (id) => set((state) => ({
                items: state.items.filter(item => item.id !== id)
            })),

            updateQuantity: (id, quantity) => set((state) => ({
                items: state.items.map(item => {
                    if (item.id === id) {
                        // Enforce stock limits
                        const safeQuantity = item.product_type === 'digital' ? 1 :
                            Math.min(Math.max(1, quantity), item.stock_quantity);
                        return { ...item, quantity: safeQuantity };
                    }
                    return item;
                })
            })),

            clearCart: () => set({ items: [] }),

            getCartTotal: () => {
                return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
            },

            getCartCount: () => {
                return get().items.reduce((count, item) => count + item.quantity, 0);
            }
        }),
        {
            name: 'middle-cart-storage', // unique name for localStorage key
        }
    )
);
