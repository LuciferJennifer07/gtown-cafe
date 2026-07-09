import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const translations = {
  en: {
    heroTitle: "Artisanal Coffee & Exquisite Dining",
    heroSubtitle: "Experience premium culinary craft and swift table-side mobile ordering.",
    viewMenu: "Explore Menu",
    orderNow: "Order Table-Side",
    featuredDishes: "Chef's Specials",
    aboutUs: "Our Story",
    aboutText: "Nestled in the heart of the city, L'Arôme is a haven for coffee connoisseurs and food enthusiasts alike. We combine traditional roasting techniques with modern culinary innovations, served in a warm, sophisticated atmosphere. Scan, order, and savor the moment.",
    locationHours: "Location & Hours",
    hours: "Opening Hours",
    weekday: "Mon - Fri: 7:00 AM - 10:00 PM",
    weekend: "Sat - Sun: 8:00 AM - 11:00 PM",
    reservation: "Reserve a Table",
    reviews: "Guest Chronicles",
    cart: "Your Order Cart",
    checkout: "Proceed to Checkout",
    items: "items",
    total: "Total",
    specialInstructions: "Special Instructions",
    addNotes: "E.g., No onions, extra hot...",
    loyaltyPoints: "Loyalty Points",
    loginRegister: "Login / Loyalty Program",
    name: "Full Name",
    phone: "Phone Number",
    submit: "Submit",
    logout: "Log Out",
    welcome: "Welcome back",
    apply: "Apply",
    coupon: "Coupon Code",
    invalidCoupon: "Invalid or expired coupon",
    tableDetected: "Table Detected",
    selectPayment: "Select Payment Method",
    cash: "Pay with Cash",
    card: "Credit / Debit Card",
    upi: "UPI (GPay / PhonePe)",
    placeOrder: "Confirm & Place Order",
    statusReceived: "Order Received",
    statusPreparing: "Preparing in Kitchen",
    statusReady: "Ready for Pickup/Delivery",
    statusServed: "Served at Table",
    liveTracking: "Live Order Status"
  },
  es: {
    heroTitle: "Café Artesanal y Cocina Exquisita",
    heroSubtitle: "Experimente la gastronomía premium y el pedido móvil rápido en mesa.",
    viewMenu: "Explorar Menú",
    orderNow: "Pedir en Mesa",
    featuredDishes: "Especiales del Chef",
    aboutUs: "Nuestra Historia",
    aboutText: "Ubicado en el corazón de la ciudad, L'Arôme es un refugio para los amantes del café y los entusiastas de la comida. Combinamos técnicas de tostado tradicionales con innovaciones culinarias modernas, servidas en un ambiente cálido y sofisticado. Escanee, ordene y disfrute el momento.",
    locationHours: "Ubicación y Horarios",
    hours: "Horario de Apertura",
    weekday: "Lun - Vie: 7:00 AM - 10:00 PM",
    weekend: "Sáb - Dom: 8:00 AM - 11:00 PM",
    reservation: "Reservar una Mesa",
    reviews: "Crónicas de Invitados",
    cart: "Su Carrito de Pedido",
    checkout: "Proceder al Pago",
    items: "artículos",
    total: "Total",
    specialInstructions: "Instrucciones Especiales",
    addNotes: "Ej. Sin cebolla, muy caliente...",
    loyaltyPoints: "Puntos de Fidelidad",
    loginRegister: "Iniciar Sesión / Lealtad",
    name: "Nombre Completo",
    phone: "Número de Teléfono",
    submit: "Enviar",
    logout: "Cerrar Sesión",
    welcome: "Bienvenido de nuevo",
    apply: "Aplicar",
    coupon: "Código de Cupón",
    invalidCoupon: "Cupón inválido o vencido",
    tableDetected: "Mesa Detectada",
    selectPayment: "Seleccionar Método de Pago",
    cash: "Pagar en Efectivo",
    card: "Tarjeta de Crédito / Débito",
    upi: "UPI (Pago Móvil)",
    placeOrder: "Confirmar y Realizar Pedido",
    statusReceived: "Pedido Recibido",
    statusPreparing: "Preparando en Cocina",
    statusReady: "Listo para Servir",
    statusServed: "Servido en Mesa",
    liveTracking: "Estado del Pedido en Vivo"
  }
};

export const AppProvider = ({ children }) => {
  // Cart state
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('larome_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Table number state
  const [tableNumber, setTableNumber] = useState(() => {
    const saved = localStorage.getItem('larome_table');
    return saved ? saved : null;
  });

  // Loyalty customer user state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('larome_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('larome_theme');
    return saved ? saved : 'light';
  });

  // Language state
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('larome_lang');
    return saved ? saved : 'en';
  });

  // Active coupon discount state
  const [coupon, setCoupon] = useState(null);

  // Sync state to localstorage
  useEffect(() => {
    localStorage.setItem('larome_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (tableNumber) {
      localStorage.setItem('larome_table', tableNumber);
    } else {
      localStorage.removeItem('larome_table');
    }
  }, [tableNumber]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('larome_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('larome_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('larome_theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('larome_lang', lang);
  }, [lang]);

  // Read URL search params for table number detection
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    if (tableParam) {
      setTableNumber(tableParam);
    }
  }, []);

  const t = (key) => {
    return translations[lang][key] || key;
  };

  const addToCart = (item, selectedCustomizations, qty, specialInstructions) => {
    setCart((prev) => {
      // Create a unique key based on item ID and customizations
      const customString = JSON.stringify(selectedCustomizations || {});
      const uniqueId = `${item.id}-${customString}`;

      const existingIndex = prev.findIndex((i) => i.uniqueId === uniqueId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += qty;
        if (specialInstructions) {
          updated[existingIndex].specialInstructions = specialInstructions;
        }
        return updated;
      }

      return [
        ...prev,
        {
          uniqueId,
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: qty,
          image: item.image,
          isVeg: item.isVeg,
          customizations: selectedCustomizations,
          specialInstructions: specialInstructions || ''
        }
      ];
    });
  };

  const removeFromCart = (uniqueId) => {
    setCart((prev) => prev.filter((item) => item.uniqueId !== uniqueId));
  };

  const updateQuantity = (uniqueId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(uniqueId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.uniqueId === uniqueId ? { ...item, quantity: newQty } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
    setCoupon(null);
  };

  const applyCouponCode = async (code) => {
    try {
      const res = await fetch(`/api/coupons/${code}`);
      if (!res.ok) {
        return { success: false, message: t('invalidCoupon') };
      }
      const data = await res.json();
      setCoupon(data);
      return { success: true, coupon: data };
    } catch (e) {
      return { success: false, message: "Error applying coupon" };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const registerOrGetCustomer = async (name, phone) => {
    try {
      const res = await fetch('/api/customers/loyalty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone })
      });
      if (res.ok) {
        const customer = await res.json();
        setUser(customer);
        return customer;
      }
    } catch (e) {
      console.error("Loyalty profile setup failed", e);
    }
  };

  const logoutUser = () => {
    setUser(null);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleLang = () => {
    setLang(prev => prev === 'en' ? 'es' : 'en');
  };

  return (
    <AppContext.Provider
      value={{
        cart,
        tableNumber,
        setTableNumber,
        user,
        setUser,
        theme,
        toggleTheme,
        lang,
        toggleLang,
        coupon,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCouponCode,
        removeCoupon,
        registerOrGetCustomer,
        logoutUser,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
