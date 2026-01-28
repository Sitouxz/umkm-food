/**
 * Menu Card Component
 * 
 * Displays a menu item with:
 * - Image, name, price, description
 * - Stock count with visual indicator
 * - Add to cart button (disabled when out of stock)
 * 
 * Props:
 * - menu: Menu item object
 * - umkm: UMKM vendor info { umkmId, businessName }
 * - onAddToCart: Callback when adding to cart
 */

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { getImageUrl } from '../services/api';
import './MenuCard.css';

const MenuCard = ({ menu, umkm }) => {
    const { addToCart, getItemQuantity, isCartForUMKM } = useCart();
    const [quantity, setQuantity] = useState(1);
    const [showQuantitySelector, setShowQuantitySelector] = useState(false);

    const imageUrl = getImageUrl(menu.image) || '/placeholder-food.png';

    const isOutOfStock = menu.dailyStock === 0;
    const isLowStock = menu.dailyStock > 0 && menu.dailyStock <= 5;
    const currentQtyInCart = getItemQuantity(menu._id);
    const maxCanAdd = menu.dailyStock - currentQtyInCart;

    // Format price to Indonesian Rupiah
    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleAddToCart = () => {
        if (quantity <= maxCanAdd) {
            addToCart({
                menuId: menu._id,
                name: menu.name,
                price: menu.price,
                qty: quantity,
                image: menu.image
            }, umkm);
            setQuantity(1);
            setShowQuantitySelector(false);
        }
    };

    const handleQuantityChange = (delta) => {
        const newQty = quantity + delta;
        if (newQty >= 1 && newQty <= maxCanAdd) {
            setQuantity(newQty);
        }
    };

    // Check if trying to add from different UMKM
    const isDifferentUMKM = !isCartForUMKM(umkm.umkmId);

    return (
        <div className={`menu-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
            {/* Image */}
            <div className="menu-card-image">
                <img src={imageUrl} alt={menu.name} />
                {isOutOfStock && (
                    <div className="stock-overlay">
                        <span>Habis</span>
                    </div>
                )}
                {isLowStock && !isOutOfStock && (
                    <div className="low-stock-badge">
                        Sisa {menu.dailyStock}
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="menu-card-content">
                <div className="menu-card-header">
                    <h3 className="menu-name">{menu.name}</h3>
                    <span className={`badge badge-${menu.category}`}>
                        {menu.category}
                    </span>
                </div>

                {menu.description && (
                    <p className="menu-description">{menu.description}</p>
                )}

                <div className="menu-card-footer">
                    <div className="menu-price">{formatPrice(menu.price)}</div>

                    {/* Stock indicator */}
                    <div className={`stock-indicator ${isOutOfStock ? 'empty' : isLowStock ? 'low' : 'available'}`}>
                        <span className="stock-dot"></span>
                        <span className="stock-text">
                            {isOutOfStock ? 'Stok Habis' : `Stok: ${menu.dailyStock}`}
                        </span>
                    </div>
                </div>

                {/* Cart quantity in cart */}
                {currentQtyInCart > 0 && (
                    <div className="in-cart-indicator">
                        {currentQtyInCart} dalam keranjang
                    </div>
                )}

                {/* Add to cart section */}
                {!isOutOfStock && (
                    <div className="add-to-cart-section">
                        {showQuantitySelector ? (
                            <div className="quantity-selector">
                                <button
                                    className="qty-btn"
                                    onClick={() => handleQuantityChange(-1)}
                                    disabled={quantity <= 1}
                                >
                                    −
                                </button>
                                <span className="qty-value">{quantity}</span>
                                <button
                                    className="qty-btn"
                                    onClick={() => handleQuantityChange(1)}
                                    disabled={quantity >= maxCanAdd}
                                >
                                    +
                                </button>
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={handleAddToCart}
                                    disabled={maxCanAdd <= 0}
                                >
                                    Tambah
                                </button>
                            </div>
                        ) : (
                            <button
                                className="btn btn-primary btn-add-cart"
                                onClick={() => setShowQuantitySelector(true)}
                                disabled={maxCanAdd <= 0}
                            >
                                {isDifferentUMKM ? 'Ganti Keranjang' : (
                                    maxCanAdd <= 0 ? 'Maks. di Keranjang' : '+ Keranjang'
                                )}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MenuCard;
