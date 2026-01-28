/**
 * Cart Context
 * 
 * Manages shopping cart state:
 * - items: Array of cart items
 * - addToCart/removeFromCart: Item management
 * - updateQuantity: Change item quantity
 * - clearCart: Empty the cart
 * - cartTotal: Calculated total price
 * - cartCount: Total number of items
 * 
 * Cart is persisted to localStorage and grouped by UMKM
 * (users can only order from one UMKM at a time)
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    // Cart structure: { umkmId, umkmName, items: [{ menuId, name, price, qty, image }] }
    const [cart, setCart] = useState({
        umkmId: null,
        umkmName: '',
        items: []
    });

    // Load cart from localStorage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                setCart(JSON.parse(savedCart));
            } catch (err) {
                console.error('Failed to parse cart from localStorage');
            }
        }
    }, []);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    /**
     * Add item to cart
     * @param {Object} item - { menuId, name, price, qty, image }
     * @param {Object} umkm - { umkmId, businessName }
     */
    const addToCart = useCallback((item, umkm) => {
        setCart(prevCart => {
            // If adding from a different UMKM, clear cart first
            if (prevCart.umkmId && prevCart.umkmId !== umkm.umkmId) {
                return {
                    umkmId: umkm.umkmId,
                    umkmName: umkm.businessName,
                    items: [{ ...item, qty: item.qty || 1 }]
                };
            }

            // Check if item already exists in cart
            const existingIndex = prevCart.items.findIndex(i => i.menuId === item.menuId);

            if (existingIndex >= 0) {
                // Update quantity of existing item
                const newItems = [...prevCart.items];
                newItems[existingIndex] = {
                    ...newItems[existingIndex],
                    qty: newItems[existingIndex].qty + (item.qty || 1)
                };
                return {
                    ...prevCart,
                    umkmId: umkm.umkmId,
                    umkmName: umkm.businessName,
                    items: newItems
                };
            }

            // Add new item
            return {
                ...prevCart,
                umkmId: umkm.umkmId,
                umkmName: umkm.businessName,
                items: [...prevCart.items, { ...item, qty: item.qty || 1 }]
            };
        });
    }, []);

    /**
     * Remove item from cart
     * @param {string} menuId - ID of menu item to remove
     */
    const removeFromCart = useCallback((menuId) => {
        setCart(prevCart => {
            const newItems = prevCart.items.filter(item => item.menuId !== menuId);

            // If cart is now empty, reset umkm
            if (newItems.length === 0) {
                return { umkmId: null, umkmName: '', items: [] };
            }

            return { ...prevCart, items: newItems };
        });
    }, []);

    /**
     * Update quantity of an item
     * @param {string} menuId - ID of menu item
     * @param {number} qty - New quantity
     */
    const updateQuantity = useCallback((menuId, qty) => {
        if (qty < 1) {
            removeFromCart(menuId);
            return;
        }

        setCart(prevCart => {
            const newItems = prevCart.items.map(item =>
                item.menuId === menuId ? { ...item, qty } : item
            );
            return { ...prevCart, items: newItems };
        });
    }, [removeFromCart]);

    /**
     * Clear entire cart
     */
    const clearCart = useCallback(() => {
        setCart({ umkmId: null, umkmName: '', items: [] });
    }, []);

    /**
     * Get quantity of a specific item in cart
     * @param {string} menuId - ID of menu item
     * @returns {number} - Quantity in cart (0 if not in cart)
     */
    const getItemQuantity = useCallback((menuId) => {
        const item = cart.items.find(i => i.menuId === menuId);
        return item ? item.qty : 0;
    }, [cart.items]);

    /**
     * Check if cart belongs to a specific UMKM
     * @param {string} umkmId - ID of UMKM to check
     * @returns {boolean}
     */
    const isCartForUMKM = useCallback((umkmId) => {
        return cart.umkmId === umkmId || cart.items.length === 0;
    }, [cart.umkmId, cart.items.length]);

    // Calculated values
    const cartTotal = cart.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const cartCount = cart.items.reduce((sum, item) => sum + item.qty, 0);

    const value = {
        cart,
        items: cart.items,
        umkmId: cart.umkmId,
        umkmName: cart.umkmName,
        cartTotal,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getItemQuantity,
        isCartForUMKM
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export default CartContext;
