import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { cartApi, checkoutApi } from '../services/api';
import { Cart, CartItem, Order } from '../types';

interface CartViewProps {
  userId: string;
  setUserId: (userId: string) => void;
  sampleProducts: CartItem[];
}

export default function CartView({
  userId,
  setUserId,
  sampleProducts,
}: CartViewProps) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userIdError, setUserIdError] = useState<string | null>(null);
  const [discountCodeError, setDiscountCodeError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [discountCode, setDiscountCode] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);

  const [showOrderHistory, setShowOrderHistory] = useState(false);

  useEffect(() => {
    loadCart();
    loadOrderHistory();
  }, [userId]);

  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      setUserIdError(null);
      const cartData = await cartApi.getCart(userId);
      setCart(cartData);
      setCartItems(cartData.items);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setCart(null);
        setCartItems([]);
        setUserIdError(null);
      } else {
        setUserIdError(err.response?.data?.error || 'Failed to load cart');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadOrderHistory = async () => {
    try {
      const orders = await checkoutApi.getUserOrders(userId);
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrderHistory(orders);
    } catch (err: any) {
      setOrderHistory([]);
    }
  };

  const handleAddToCart = async (product: CartItem) => {
    try {
      setLoading(true);
      setError(null);

      const itemToAdd = { ...product, quantity: 1 };
      const updatedCart = await cartApi.addItems(userId, [itemToAdd]);

      setCart(updatedCart);
      setCartItems(updatedCart.items);
      setSuccess('Item added to bag');
      setTimeout(() => setSuccess(null), 2000);
    } catch (err: any) {
      console.error('Failed to add item', err);
      setError('Failed to add item to cart');
    } finally {
      setLoading(false);
    }
  };



  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) {
      setDiscountCodeError('Please enter a discount code');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setDiscountCodeError(null);
      const updatedCart = await cartApi.applyDiscount(userId, discountCode);
      setCart(updatedCart);
      setSuccess('Discount code applied successfully');
      setDiscountCode('');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Failed to apply discount code';
      setDiscountCodeError(errorMsg);
      if (errorMsg.includes('already applied')) {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDiscount = async () => {
    try {
      setLoading(true);
      setError(null);
      setDiscountCodeError(null);
      const updatedCart = await cartApi.removeDiscount(userId);
      setCart(updatedCart);
      setSuccess('Discount code removed successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to remove discount code');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!cart || cart.items.length === 0) {
      setError('Cart is empty');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const orderData = await checkoutApi.checkout(userId, cart.discountCode);
      setOrder(orderData);
      setCart(null);
      setCartItems([]);
      setSuccess('Order placed successfully');
      loadOrderHistory();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, newQuantity: number) => {
    if (newQuantity < 0) return;

    // Optimistic update
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );

    try {
      const updatedCart = await cartApi.updateItem(userId, productId, newQuantity);
      setCart(updatedCart);
      setCartItems(updatedCart.items);
    } catch (err) {
      console.error('Failed to sync quantity', err);
      // fallback: reload cart to ensure consistency
      loadCart();
    }
  };

  const removeItem = (productId: string) => {
    updateQuantity(productId, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Local Messages */}
      {success && (
        <div className="fixed top-24 right-8 z-50 bg-luxury-black text-white px-6 py-4 shadow-xl animate-fade-in border-l-2 border-luxury-gold">
          <p className="text-sm tracking-[0.1em] uppercase">{success}</p>
        </div>
      )}
      {error && (
        <div className="fixed top-24 right-8 z-50 bg-white text-red-600 px-6 py-4 shadow-xl animate-fade-in border-l-2 border-red-500">
          <p className="text-sm tracking-[0.1em] uppercase">{error}</p>
        </div>
      )}

      {order ? (
        /* Order Receipt View */
        <div className="max-w-xl mx-auto w-full pt-12 animate-fade-in">
          <div className="bg-white border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-luxury-gold/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <span className="text-2xl text-luxury-gold">✓</span>
            </div>
            <h2 className="text-2xl font-semibold text-luxury-black tracking-wide mb-2">Order Confirmed</h2>
            <p className="text-sm text-gray-800 mb-8 font-semibold">Thank you for your purchase.</p>

            <div className="space-y-4 mb-8 text-left bg-gray-50 p-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-800 uppercase tracking-widest text-sm">Order ID</span>
                <span className="font-mono text-sm">{order.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-800 uppercase tracking-widest text-sm">Total Paid</span>
                <span className="font-medium">${order.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => setOrder(null)}
              className="btn-luxury w-full"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        /* Split Split View */
        <div className="flex flex-col lg:flex-row gap-8 lg:h-[calc(100vh-12rem)]">
          {/* Left Panel: Products */}
          <div className="flex-1 lg:overflow-y-auto pr-2">
            {/* User ID (Compact) */}
            <div className="mb-8 flex items-end gap-4 border-b border-gray-100 pb-4">
              <div className="flex-1 max-w-xs">
                <label className="text-sm text-gray-800 uppercase tracking-widest mb-1 block">Customer ID</label>
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    setUserIdError(null);
                  }}
                  className="w-full bg-transparent border-b border-gray-300 py-1 text-sm tracking-widest font-semibold focus:outline-none focus:border-luxury-gold transition-colors"
                />
              </div>
              {userIdError && <span className="text-sm text-red-500">{userIdError}</span>}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {sampleProducts.map((product) => (
                <div
                  key={product.productId}
                  className="group cursor-pointer border border-transparent hover:border-gray-100 transition-all p-2"
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100 mb-3">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <span className="text-sm uppercase tracking-widest">No Image</span>
                      </div>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className="absolute bottom-2 right-2 w-8 h-8 bg-white/90 backdrop-blur text-luxury-black flex items-center justify-center hover:bg-luxury-black hover:text-white transition-colors shadow-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300"
                    >
                      +
                    </button>
                  </div>
                  <div>
                    <h3 className="text-sm tracking-wide text-luxury-black uppercase truncate">{product.name}</h3>
                    <p className="text-sm text-gray-800 font-semibold mt-1">${product.price.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* History Toggle Link */}
            <div className="mt-12 pt-8 border-t border-gray-100">
              <button onClick={() => setShowOrderHistory(!showOrderHistory)} className="text-sm text-gray-800 hover:text-luxury-black uppercase tracking-widest transition-colors flex items-center gap-2">
                <span>{showOrderHistory ? 'Hide History' : 'View Past Orders'}</span>
                <span>{orderHistory.length > 0 ? `(${orderHistory.length})` : ''}</span>
              </button>

              {showOrderHistory && (
                <div className="mt-6 space-y-4">
                  {orderHistory.map(h => (
                    <div key={h.id} className="flex justify-between text-sm font-semibold p-3 bg-gray-50">
                      <span className="font-mono text-gray-800">{h.id.substring(0, 8)}</span>
                      <span>${h.total.toFixed(2)}</span>
                      <span className="text-gray-800">{new Date(h.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Cart */}
          <div className="w-full lg:w-[380px] flex flex-col bg-white border border-gray-100 shadow-sm h-full max-h-[600px] lg:max-h-full">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-sm font-semibold tracking-[0.2em] text-luxury-black uppercase">Shopping Bag ({getTotalItems()})</h2>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-2">
                  <span className="text-2xl font-semibold">Empty</span>
                  <span className="text-sm uppercase tracking-widest">Add items from collection</span>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.productId} className="flex gap-4">
                    <div className="w-16 h-16 bg-gray-100 border border-gray-100 flex-shrink-0">
                      {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-sm text-luxury-black uppercase tracking-wide truncate pr-2">{item.name}</h4>
                        <span className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-gray-200">
                          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-gray-800 hover:bg-gray-50 text-sm">-</button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)}
                            className="w-12 text-center text-sm font-semibold border-none focus:outline-none focus:ring-1 focus:ring-luxury-gold appearance-none m-0 p-0"
                          />
                          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-gray-800 hover:bg-gray-50 text-sm">+</button>
                        </div>
                        <button onClick={() => removeItem(item.productId)} className="text-sm text-gray-800 hover:text-red-500 uppercase tracking-widest">
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-4">


              {/* Subtotal/Total Display */}
              {cart && (
                <div className="space-y-2 pt-2 border-t border-gray-200/50">
                  <div className="flex justify-between text-sm font-semibold text-gray-800">
                    <span>Subtotal</span>
                    <span>${cart.subtotal.toFixed(2)}</span>
                  </div>
                  {cart.discount > 0 && (
                    <div className="flex justify-between text-sm font-semibold text-luxury-gold">
                      <span>Discount ({cart.discountCode})</span>
                      <span>-${cart.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-semibold text-luxury-black pt-2">
                    <span>Total</span>
                    <span>${cart.total.toFixed(2)}</span>
                  </div>
                </div>
              )}

              {/* Discount Input */}
              <div className="relative">
                <input
                  type="text"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder={cart?.discountCode ? 'CODE APPLIED' : 'PROMO CODE'}
                  disabled={!!cart?.discountCode}
                  className="w-full bg-white border border-gray-200 py-3 px-4 text-sm tracking-widest uppercase focus:outline-none focus:border-luxury-black transition-colors"
                />
                {cart?.discountCode ? (
                  <button onClick={handleRemoveDiscount} className="absolute right-3 top-3 text-sm text-red-400 hover:text-red-600">✕</button>
                ) : (
                  <button onClick={handleApplyDiscount} disabled={!discountCode} className="absolute right-3 top-3 text-sm uppercase tracking-widest text-luxury-gold hover:text-luxury-black disabled:opacity-50">Apply</button>
                )}
              </div>
              {discountCodeError && (
                <p className="text-sm text-red-500 uppercase tracking-wide mt-1">{discountCodeError}</p>
              )}

              <button
                onClick={handleCheckout}
                disabled={loading || cartItems.length === 0}
                className="w-full btn-luxury"
              >
                {loading ? 'Processing...' : 'Checkout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
