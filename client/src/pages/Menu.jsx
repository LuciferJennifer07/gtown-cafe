import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, Plus, Minus, Tag, Check, X, CreditCard, DollarSign, Smartphone } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Menu() {
  const { 
    cart, tableNumber, setTableNumber, user, coupon, addToCart, 
    removeFromCart, updateQuantity, clearCart, applyCouponCode, removeCoupon, t 
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  // Active View Tab: 'menu' or 'cart'
  const [activeTab, setActiveTab] = useState('menu');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('Coffee');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  // Customization Modal State
  const [customizingItem, setCustomizingItem] = useState(null);
  const [selectedCustomizations, setSelectedCustomizations] = useState({});
  const [customQty, setCustomQty] = useState(1);
  const [customInstructions, setCustomInstructions] = useState('');
  const [customModalOpen, setCustomModalOpen] = useState(false);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Order placing details
  const [orderTable, setOrderTable] = useState(tableNumber || '');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [customerName, setCustomerName] = useState(user ? user.name : '');
  const [customerPhone, setCustomerPhone] = useState(user ? user.phone : '');
  const [placingOrder, setPlacingOrder] = useState(false);

  // Fetch Menu from Server
  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => {
        setMenuItems(data);
        setLoading(false);
      })
      .catch(e => {
        console.error("Error loading menu", e);
        setLoading(false);
      });
  }, []);

  // Update active view from URL search param e.g. /menu?tab=cart
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'cart') {
      setActiveTab('cart');
    } else {
      setActiveTab('menu');
    }
  }, [location]);

  // Sync state table if detected
  useEffect(() => {
    if (tableNumber) {
      setOrderTable(tableNumber);
    }
  }, [tableNumber]);

  const categories = ['Coffee', 'Tea', 'Cold Beverages', 'Breakfast', 'Snacks', 'Desserts', 'Combos'];

  // Filter menu items
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = vegOnly ? item.isVeg : true;
    return matchesCategory && matchesSearch && matchesVeg;
  });

  // Open customization modal
  const handleOpenCustomize = (item) => {
    setCustomizingItem(item);
    // Initialize customizations with first option of each category
    const initial = {};
    if (item.customizations) {
      item.customizations.forEach(c => {
        initial[c.name] = c.options[0];
      });
    }
    setSelectedCustomizations(initial);
    setCustomQty(1);
    setCustomInstructions('');
    setCustomModalOpen(true);
  };

  // Close modal helper
  const handleCloseCustomize = () => {
    setCustomModalOpen(false);
    setCustomizingItem(null);
  };

  // Calculate current price of customizing item with options
  const calculateCurrentPrice = () => {
    if (!customizingItem) return 0;
    let price = customizingItem.price;

    Object.entries(selectedCustomizations).forEach(([optName, optVal]) => {
      // Find matches like (+$0.75) or (+$1.00)
      const match = optVal.match(/\(+\$([0-9.]+)\)/);
      if (match && match[1]) {
        price += parseFloat(match[1]);
      }
    });

    return price * customQty;
  };

  // Add to cart from modal
  const handleAddToCartConfirm = () => {
    addToCart(customizingItem, selectedCustomizations, customQty, customInstructions);
    handleCloseCustomize();
    
    // Tiny toast or direct sound/confetti or feedback
    const originalText = "Success";
  };

  // Cart Calculations
  const getSubtotal = () => {
    return cart.reduce((sum, item) => {
      let base = item.price;
      // Re-calculate customizations additions
      if (item.customizations) {
        Object.values(item.customizations).forEach(val => {
          const match = val.match(/\(+\$([0-9.]+)\)/);
          if (match && match[1]) base += parseFloat(match[1]);
        });
      }
      return sum + (base * item.quantity);
    }, 0);
  };

  const getDiscount = (subtotal) => {
    if (!coupon) return 0;
    if (subtotal < coupon.minOrder) return 0;
    return (subtotal * coupon.discountPercent) / 100;
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    
    if (!couponCode) return;
    const sub = getSubtotal();
    const result = await applyCouponCode(couponCode);
    
    if (result.success) {
      if (sub < result.coupon.minOrder) {
        setCouponError(`Min order to apply this code is $${result.coupon.minOrder}`);
        removeCoupon();
      } else {
        setCouponSuccess(`Coupon applied! ${result.coupon.discountPercent}% Off`);
      }
    } else {
      setCouponError(result.message);
    }
  };

  // Submit Order to Server
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!orderTable) {
      alert("Please select your table number or select 'Takeaway'");
      return;
    }

    setPlacingOrder(true);

    const subtotal = getSubtotal();
    const discount = getDiscount(subtotal);
    const total = subtotal - discount;

    const orderData = {
      tableNumber: orderTable,
      items: cart,
      subtotal,
      discount,
      total,
      paymentMethod,
      specialInstructions: cart.map(i => i.specialInstructions).filter(Boolean).join('. '),
      customerName: customerName || 'Guest',
      customerPhone: customerPhone || ''
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        const completedOrder = await res.json();
        // Fire confetti
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        
        // Save Table Number permanently to AppContext
        if (orderTable !== 'Takeaway') {
          setTableNumber(orderTable);
        }

        clearCart();
        setPlacingOrder(false);
        // Navigate to live tracking page!
        navigate(`/order-tracking/${completedOrder.id}`);
      } else {
        alert("Failed to submit order. Please try again.");
        setPlacingOrder(false);
      }
    } catch (err) {
      console.error(err);
      alert("Error connection failed");
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Tab Switcher */}
      <div className="flex border-b border-cafe-gold/25 mb-8">
        <button
          onClick={() => {
            setActiveTab('menu');
            navigate('/menu');
          }}
          className={`py-4 px-8 text-lg font-serif font-bold transition-all duration-200 border-b-2 flex items-center gap-2 ${
            activeTab === 'menu'
              ? 'border-cafe-gold text-cafe-gold'
              : 'border-transparent text-gray-500 hover:text-cafe-espresso dark:hover:text-white'
          }`}
        >
          <span>Digital Menu</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('cart');
            navigate('/menu?tab=cart');
          }}
          className={`py-4 px-8 text-lg font-serif font-bold transition-all duration-200 border-b-2 flex items-center gap-2 relative ${
            activeTab === 'cart'
              ? 'border-cafe-gold text-cafe-gold'
              : 'border-transparent text-gray-500 hover:text-cafe-espresso dark:hover:text-white'
          }`}
        >
          <span>Shopping Cart</span>
          {cart.length > 0 && (
            <span className="bg-cafe-gold text-cafe-espresso font-bold text-xs px-2 py-0.5 rounded-full ml-1 border border-cafe-espresso/20">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'menu' ? (
        /* MENU VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Categories panel (Left 3 columns) */}
          <div className="lg:col-span-3 space-y-2">
            <h3 className="font-serif text-xl font-bold mb-4 hidden lg:block">Categories</h3>
            <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-4 lg:pb-0 scrollbar-none">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`py-3 px-5 rounded-xl text-sm font-semibold transition-all duration-300 whitespace-nowrap text-left shrink-0 w-full ${
                    selectedCategory === cat
                      ? 'bg-cafe-espresso text-white dark:bg-cafe-gold dark:text-cafe-espresso shadow-lg'
                      : 'bg-cafe-beige dark:bg-cafe-card text-cafe-espresso dark:text-gray-300 hover:bg-cafe-gold/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Items & Search panel (Right 9 columns) */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* Controls Bar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-cafe-card p-4 rounded-2xl border border-cafe-gold/15 shadow-sm">
              {/* Search */}
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3.5 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              {/* Veg Toggle */}
              <div className="flex items-center space-x-3 shrink-0">
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">Vegetarian Only</span>
                <button
                  onClick={() => setVegOnly(!vegOnly)}
                  className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
                    vegOnly ? 'bg-green-600' : 'bg-gray-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-4.5 h-4.5 bg-white rounded-full transition-transform duration-200 transform ${
                      vegOnly ? 'translate-x-5.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Menu List Grid */}
            {loading ? (
              <div className="text-center py-20 text-gray-500">
                <div className="w-10 h-10 border-4 border-cafe-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                Loading Menu...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                No items match your criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white dark:bg-cafe-card rounded-2xl overflow-hidden shadow-sm border border-cafe-gold/10 flex flex-col justify-between"
                  >
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.isVeg ? 'bg-green-150 border border-green-500 text-green-700 bg-green-50' : 'bg-red-50 border border-red-500 text-red-700'
                        }`}>
                          {item.isVeg ? 'VEG' : 'NON-VEG'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-1 mb-1">
                          <h4 className="font-serif text-lg font-bold text-cafe-espresso dark:text-white leading-tight">
                            {item.name}
                          </h4>
                          <span className="font-bold text-cafe-gold shrink-0">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-light leading-relaxed mt-1 line-clamp-3">
                          {item.description}
                        </p>
                      </div>

                      <button
                        onClick={() => handleOpenCustomize(item)}
                        className="mt-4 w-full py-2.5 bg-cafe-beige dark:bg-cafe-espresso hover:bg-cafe-gold hover:text-cafe-espresso dark:hover:bg-cafe-gold text-cafe-espresso dark:text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-1 text-sm border border-cafe-gold/25"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Customize & Add</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CART & CHECKOUT VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Cart Items List (8 Columns) */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="font-serif text-2xl font-bold mb-4 flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 text-cafe-gold" />
              <span>Cart Items</span>
            </h3>

            {cart.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/10 p-6 space-y-4">
                <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto" />
                <p className="text-gray-500">Your cart is empty.</p>
                <button
                  onClick={() => navigate('/menu')}
                  className="px-6 py-2 bg-cafe-gold text-cafe-espresso font-bold rounded-xl"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.uniqueId}
                    className="flex bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/10 p-4 shadow-sm items-center gap-4 relative"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />

                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-base font-bold text-cafe-espresso dark:text-white">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.uniqueId)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Render custom options */}
                      {item.customizations && Object.keys(item.customizations).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {Object.entries(item.customizations).map(([k, v]) => (
                            <span
                              key={k}
                              className="px-2 py-0.5 bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/25 rounded text-[10px] text-gray-500 font-semibold"
                            >
                              {k}: {v}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Render special notes */}
                      {item.specialInstructions && (
                        <p className="text-[10px] text-amber-600 dark:text-amber-500 mt-1 font-semibold italic">
                          Note: "{item.specialInstructions}"
                        </p>
                      )}

                      <div className="flex justify-between items-center mt-3">
                        <div className="flex items-center space-x-2 border border-cafe-gold/30 rounded-lg p-0.5">
                          <button
                            onClick={() => updateQuantity(item.uniqueId, item.quantity - 1)}
                            className="p-1 text-gray-500 hover:bg-cafe-beige dark:hover:bg-cafe-dark rounded"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-xs w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.uniqueId, item.quantity + 1)}
                            className="p-1 text-gray-500 hover:bg-cafe-beige dark:hover:bg-cafe-dark rounded"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-cafe-espresso dark:text-white text-sm">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Coupons panel */}
            {cart.length > 0 && (
              <div className="bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/15 p-5 shadow-sm space-y-3">
                <h4 className="font-serif font-bold text-sm flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-cafe-gold" />
                  <span>Apply Discount Coupon</span>
                </h4>
                
                {coupon ? (
                  <div className="flex justify-between items-center bg-green-55 bg-green-50 border border-green-300 px-4 py-2.5 rounded-xl">
                    <div className="flex items-center gap-1.5 text-green-700 text-xs font-semibold">
                      <Check className="w-4 h-4" />
                      <span>Code <strong>{coupon.code}</strong> Applied ({coupon.discountPercent}% Off)</span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-red-500 hover:underline font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter WELCOME10, etc."
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-grow bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/25 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-cafe-espresso text-cafe-cream hover:bg-cafe-gold hover:text-cafe-espresso font-bold rounded-xl text-xs transition-colors duration-200"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] text-green-600 font-semibold">{couponSuccess}</p>}
                
                <p className="text-[10px] text-gray-400">Available: WELCOME10 (10%), COFFEEFORFEEL (15%), FREEPASS50 (50% on $100+)</p>
              </div>
            )}
          </div>

          {/* Checkout Checkout Panel (5 Columns) */}
          {cart.length > 0 && (
            <div className="lg:col-span-5">
              <form
                onSubmit={handlePlaceOrder}
                className="bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/20 p-6 shadow-xl sticky top-24 space-y-6"
              >
                <h3 className="font-serif text-xl font-bold text-cafe-espresso dark:text-white border-b border-cafe-gold/15 pb-3">
                  Checkout Summary
                </h3>

                {/* Table Identification */}
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5">
                    Dining Table Selection
                  </label>
                  <select
                    required
                    value={orderTable}
                    onChange={(e) => setOrderTable(e.target.value)}
                    className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
                  >
                    <option value="" disabled>Select Table...</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                      <option key={n} value={n.toString()}>Table {n}</option>
                    ))}
                    <option value="Takeaway">Takeaway / Pick-up</option>
                  </select>
                </div>

                {/* Personal Information */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      placeholder="Name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">
                      Phone (Loyalty)
                    </label>
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
                    />
                  </div>
                </div>

                {/* Payment Option */}
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-2">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'UPI', label: 'UPI', icon: Smartphone },
                      { id: 'Card', label: 'Card', icon: CreditCard },
                      { id: 'Cash', label: 'Cash', icon: DollarSign }
                    ].map(pay => {
                      const Icon = pay.icon;
                      return (
                        <button
                          key={pay.id}
                          type="button"
                          onClick={() => setPaymentMethod(pay.id)}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all ${
                            paymentMethod === pay.id
                              ? 'bg-cafe-espresso text-white border-cafe-espresso dark:bg-cafe-gold dark:text-cafe-espresso'
                              : 'bg-transparent text-gray-500 border-cafe-gold/35 hover:bg-cafe-beige'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{pay.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bill Breakdown */}
                <div className="bg-cafe-beige dark:bg-cafe-dark/40 rounded-2xl p-4 text-xs space-y-2 border border-cafe-gold/10">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold">${getSubtotal().toFixed(2)}</span>
                  </div>
                  {coupon && (
                    <div className="flex justify-between text-green-600 font-semibold">
                      <span>Discount ({coupon.discountPercent}%)</span>
                      <span>-${getDiscount(getSubtotal()).toFixed(2)}</span>
                    </div>
                  )}
                  {customerPhone && (
                    <div className="flex justify-between text-cafe-gold font-semibold pt-1 border-t border-cafe-gold/10">
                      <span>Loyalty Points Earning</span>
                      <span>+{Math.floor(getSubtotal() - getDiscount(getSubtotal()))} pts</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold pt-2 border-t border-cafe-gold/20 text-cafe-espresso dark:text-white">
                    <span>Grand Total</span>
                    <span>${(getSubtotal() - getDiscount(getSubtotal())).toFixed(2)}</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={placingOrder}
                  className="w-full py-4 bg-cafe-gold hover:bg-cafe-gold-dark text-cafe-espresso hover:text-white font-bold rounded-xl text-sm transition-all duration-300 shadow-lg hover:shadow-cafe-gold/25"
                >
                  {placingOrder ? "Sending Order..." : "Confirm & Send to Kitchen"}
                </button>
              </form>
            </div>
          )}

        </div>
      )}

      {/* CUSTOMIZATION MODAL (AnimatePresence) */}
      <AnimatePresence>
        {customModalOpen && customizingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-cafe-cream dark:bg-cafe-card rounded-2xl border border-cafe-gold/30 p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-y-auto"
            >
              {/* Close */}
              <button
                onClick={handleCloseCustomize}
                className="absolute top-4 right-4 text-gray-400 hover:text-cafe-espresso dark:hover:text-cafe-cream"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex gap-4 border-b border-cafe-gold/20 pb-4 mb-4">
                <img
                  src={customizingItem.image}
                  alt={customizingItem.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div>
                  <h3 className="font-serif text-xl font-bold text-cafe-espresso dark:text-white">
                    Customize {customizingItem.name}
                  </h3>
                  <p className="text-xs text-gray-500 font-light mt-0.5 leading-relaxed">
                    {customizingItem.description}
                  </p>
                </div>
              </div>

              {/* Customizations options */}
              <div className="space-y-5 flex-grow">
                {customizingItem.customizations && customizingItem.customizations.map((cust) => (
                  <div key={cust.name} className="space-y-2">
                    <span className="block text-xs font-bold uppercase text-cafe-gold tracking-wide">
                      {cust.name}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {cust.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedCustomizations((prev) => ({
                              ...prev,
                              [cust.name]: opt
                            }))
                          }
                          className={`py-2 px-3 border text-xs font-semibold rounded-xl text-left transition-colors ${
                            selectedCustomizations[cust.name] === opt
                              ? 'bg-cafe-espresso text-white border-cafe-espresso dark:bg-cafe-gold dark:text-cafe-espresso'
                              : 'bg-transparent text-gray-500 border-cafe-gold/25 hover:bg-cafe-beige'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Special Instructions inside Modal */}
                <div className="space-y-2">
                  <span className="block text-xs font-bold uppercase text-cafe-gold tracking-wide">
                    Add Special Instructions
                  </span>
                  <input
                    type="text"
                    placeholder="E.g., No sugar, extra hot, syrup on the side..."
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                  />
                </div>

                {/* Quantity Controls */}
                <div className="flex justify-between items-center pt-4 border-t border-cafe-gold/15">
                  <div className="flex items-center space-x-3.5">
                    <span className="text-sm font-semibold">Quantity</span>
                    <div className="flex items-center space-x-3 border border-cafe-gold/30 rounded-xl p-1 bg-white dark:bg-cafe-dark">
                      <button
                        type="button"
                        onClick={() => setCustomQty(Math.max(1, customQty - 1))}
                        className="p-1 hover:bg-cafe-beige dark:hover:bg-cafe-card rounded-lg text-gray-500"
                      >
                        <Minus className="w-4.5 h-4.5" />
                      </button>
                      <span className="font-bold text-sm w-8 text-center">{customQty}</span>
                      <button
                        type="button"
                        onClick={() => setCustomQty(customQty + 1)}
                        className="p-1 hover:bg-cafe-beige dark:hover:bg-cafe-card rounded-lg text-gray-500"
                      >
                        <Plus className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] text-gray-400">Total Price</span>
                    <span className="text-xl font-bold text-cafe-gold">
                      ${calculateCurrentPrice().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Add to Cart button */}
              <button
                onClick={handleAddToCartConfirm}
                className="w-full mt-6 py-3.5 bg-cafe-gold text-cafe-espresso hover:bg-cafe-gold-dark hover:text-white font-bold rounded-xl transition-colors duration-300 text-sm shadow-md"
              >
                Add to Cart
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
