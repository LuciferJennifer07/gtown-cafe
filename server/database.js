import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'data', 'db.json');

// Default initial database state
const getInitialState = () => {
  const adminSalt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', adminSalt);

  const initialMenu = [
    {
      id: "menu-1",
      name: "Classic Espresso",
      category: "Coffee",
      description: "Rich, bold, and intense double shot of espresso extracted from premium Arabica beans.",
      price: 3.50,
      image: "https://images.unsplash.com/photo-151097252790b-af4f42d91017?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Size", options: ["Single Shot", "Double Shot (+$0.75)"] },
        { name: "Sweetener", options: ["None", "Sugar", "Brown Sugar", "Honey (+$0.50)"] }
      ]
    },
    {
      id: "menu-2",
      name: "Velvet Cappuccino",
      category: "Coffee",
      description: "Balanced double shot of espresso, steamed milk, and a luxurious thick layer of microfoam.",
      price: 4.50,
      image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Milk Option", options: ["Whole Milk", "Oat Milk (+$0.75)", "Almond Milk (+$0.75)", "Soy Milk (+$0.50)"] },
        { name: "Extra toppings", options: ["Cocoa Powder", "Cinnamon", "Extra Espresso Shot (+$1.00)"] }
      ]
    },
    {
      id: "menu-3",
      name: "Caramel Macchiato",
      category: "Coffee",
      description: "Freshly steamed milk with vanilla-flavored syrup, marked with espresso, and drizzled with buttery caramel.",
      price: 5.25,
      image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Temperature", options: ["Hot", "Iced"] },
        { name: "Drizzle", options: ["Normal Caramel", "Extra Caramel (+$0.50)", "Chocolate Drizzle"] }
      ]
    },
    {
      id: "menu-4",
      name: "Ceremonial Matcha Latte",
      category: "Tea",
      description: "High-grade Japanese stone-ground matcha whisked with warm water and combined with creamy steamed milk.",
      price: 5.00,
      image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Sweetness", options: ["Unsweetened", "Less Sweet", "Regular Sweet"] },
        { name: "Milk Option", options: ["Whole Milk", "Oat Milk (+$0.75)", "Coconut Milk (+$0.75)"] }
      ]
    },
    {
      id: "menu-5",
      name: "Iced Hibiscus Peach Tea",
      category: "Cold Beverages",
      description: "Tangy herbal hibiscus tea shaken with organic peach syrup, ice, and dynamic citrus hints.",
      price: 4.25,
      image: "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Sweetness", options: ["Regular Sweet", "Low Sweet", "Sugar-Free"] },
        { name: "Toppings", options: ["None", "Boba Pearls (+$0.75)", "Chia Seeds (+$0.50)"] }
      ]
    },
    {
      id: "menu-6",
      name: "Sourdough Avocado Toast",
      category: "Breakfast",
      description: "Artisanal toasted sourdough topped with seasoned smashed Haas avocado, heirloom cherry tomatoes, radish, and microgreens.",
      price: 9.50,
      image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Add-ons", options: ["None", "Poached Egg (+$1.50)", "Smoked Salmon (+$3.50)", "Feta Cheese (+$1.00)"] }
      ]
    },
    {
      id: "menu-7",
      name: "Brioche French Toast",
      category: "Breakfast",
      description: "Thick slices of brioche dipped in spiced custard, griddled golden, served with fresh berries and organic maple syrup.",
      price: 8.75,
      image: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Toppings", options: ["Whipped Cream", "Extra Berries (+$1.50)", "Vanilla Ice Cream Scoop (+$2.00)"] }
      ]
    },
    {
      id: "menu-8",
      name: "Butter Croissant",
      category: "Snacks",
      description: "Traditional flaky French pastry made with premium cultured butter, baked fresh every morning.",
      price: 3.25,
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Serving", options: ["Warm", "Room Temperature"] },
        { name: "Spread", options: ["None", "Strawberry Jam (+$0.50)", "Nutella (+$0.75)"] }
      ]
    },
    {
      id: "menu-9",
      name: "Chocolate Lava Cake",
      category: "Desserts",
      description: "Indulgent warm chocolate cake with a rich, molten cocoa center. Served with a scoop of vanilla bean gelato.",
      price: 7.50,
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Extra Toppings", options: ["Chocolate Sauce", "Powdered Sugar", "Fresh Mint"] }
      ]
    },
    {
      id: "menu-10",
      name: "Rise & Shine Combo",
      category: "Combos",
      description: "A perfect morning start. Sourdough Avocado Toast paired with a Velvet Cappuccino.",
      price: 12.50,
      image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=400",
      isVeg: true,
      customizations: [
        { name: "Cappuccino Milk", options: ["Whole Milk", "Oat Milk (+$0.75)", "Almond Milk (+$0.75)"] },
        { name: "Toast Add-on", options: ["None", "Poached Egg (+$1.50)"] }
      ]
    }
  ];

  const initialCoupons = [
    { code: "WELCOME10", discountPercent: 10, minOrder: 10 },
    { code: "COFFEEFORFEEL", discountPercent: 15, minOrder: 15 },
    { code: "FREEPASS50", discountPercent: 50, minOrder: 100 }
  ];

  return {
    users: [
      {
        id: "admin-user",
        username: "admin",
        passwordHash: adminPasswordHash,
        role: "admin"
      }
    ],
    menu: initialMenu,
    orders: [],
    reservations: [],
    coupons: initialCoupons,
    customers: [] // loyalty users
  };
};

class LocalDatabase {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    try {
      const dataDir = path.dirname(DB_PATH);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      if (!fs.existsSync(DB_PATH)) {
        this.data = getInitialState();
        this.save();
      } else {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure structure is correct
        const defaults = getInitialState();
        for (const key of Object.keys(defaults)) {
          if (!this.data[key]) {
            this.data[key] = defaults[key];
          }
        }
      }
    } catch (e) {
      console.error("Failed to initialize database:", e);
      this.data = getInitialState();
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to save database file:", e);
    }
  }

  // Generic helper CRUD operations
  getCollection(name) {
    this.init(); // ensure updated data
    return this.data[name] || [];
  }

  saveCollection(name, list) {
    this.data[name] = list;
    this.save();
  }

  // Admin login check
  verifyAdmin(username, password) {
    const users = this.getCollection('users');
    const user = users.find(u => u.username === username);
    if (!user) return null;
    if (bcrypt.compareSync(password, user.passwordHash)) {
      return { id: user.id, username: user.username, role: user.role };
    }
    return null;
  }

  // Menu management
  getMenu() {
    return this.getCollection('menu');
  }

  addMenuItem(item) {
    const menu = this.getMenu();
    const newItem = {
      id: `menu-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...item,
      price: parseFloat(item.price) || 0
    };
    menu.push(newItem);
    this.saveCollection('menu', menu);
    return newItem;
  }

  updateMenuItem(id, updatedFields) {
    const menu = this.getMenu();
    const index = menu.findIndex(item => item.id === id);
    if (index === -1) return null;
    menu[index] = {
      ...menu[index],
      ...updatedFields,
      price: parseFloat(updatedFields.price) !== undefined ? parseFloat(updatedFields.price) : menu[index].price
    };
    this.saveCollection('menu', menu);
    return menu[index];
  }

  deleteMenuItem(id) {
    const menu = this.getMenu();
    const filtered = menu.filter(item => item.id !== id);
    this.saveCollection('menu', filtered);
    return true;
  }

  // Order management
  getOrders() {
    return this.getCollection('orders');
  }

  addOrder(orderData) {
    const orders = this.getOrders();
    const newOrder = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tableNumber: orderData.tableNumber, // numeric or 'Takeaway'
      items: orderData.items,
      subtotal: parseFloat(orderData.subtotal),
      discount: parseFloat(orderData.discount || 0),
      total: parseFloat(orderData.total),
      paymentMethod: orderData.paymentMethod,
      specialInstructions: orderData.specialInstructions || '',
      status: 'Order Received', // Order Received, Preparing, Ready, Served
      createdAt: new Date().toISOString(),
      customerName: orderData.customerName || 'Guest',
      customerPhone: orderData.customerPhone || ''
    };
    orders.push(newOrder);
    this.saveCollection('orders', orders);
    return newOrder;
  }

  updateOrderStatus(id, status) {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) return null;
    orders[index].status = status;
    orders[index].updatedAt = new Date().toISOString();
    this.saveCollection('orders', orders);
    return orders[index];
  }

  // Reservations
  getReservations() {
    return this.getCollection('reservations');
  }

  addReservation(resData) {
    const reservations = this.getReservations();
    const newRes = {
      id: `res-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: resData.name,
      phone: resData.phone,
      guests: parseInt(resData.guests),
      date: resData.date,
      time: resData.time,
      specialRequests: resData.specialRequests || '',
      status: 'Pending', // Pending, Confirmed, Cancelled
      createdAt: new Date().toISOString()
    };
    reservations.push(newRes);
    this.saveCollection('reservations', reservations);
    return newRes;
  }

  updateReservationStatus(id, status) {
    const reservations = this.getReservations();
    const index = reservations.findIndex(r => r.id === id);
    if (index === -1) return null;
    reservations[index].status = status;
    this.saveCollection('reservations', reservations);
    return reservations[index];
  }

  // Loyalty customer register/login
  getCustomer(phone) {
    const customers = this.getCollection('customers');
    return customers.find(c => c.phone === phone) || null;
  }

  registerOrGetCustomer(name, phone) {
    const customers = this.getCollection('customers');
    let customer = customers.find(c => c.phone === phone);
    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        name: name,
        phone: phone,
        points: 0,
        orderHistory: [],
        createdAt: new Date().toISOString()
      };
      customers.push(customer);
      this.saveCollection('customers', customers);
    }
    return customer;
  }

  addLoyaltyPoints(phone, points, orderId) {
    const customers = this.getCollection('customers');
    const index = customers.findIndex(c => c.phone === phone);
    if (index === -1) return null;
    customers[index].points = (customers[index].points || 0) + points;
    if (!customers[index].orderHistory) customers[index].orderHistory = [];
    customers[index].orderHistory.push(orderId);
    this.saveCollection('customers', customers);
    return customers[index];
  }

  deductLoyaltyPoints(phone, points) {
    const customers = this.getCollection('customers');
    const index = customers.findIndex(c => c.phone === phone);
    if (index === -1) return null;
    customers[index].points = Math.max(0, (customers[index].points || 0) - points);
    this.saveCollection('customers', customers);
    return customers[index];
  }

  // Coupons check
  getCoupon(code) {
    const coupons = this.getCollection('coupons');
    return coupons.find(c => c.code.toUpperCase() === code.toUpperCase()) || null;
  }
}

const db = new LocalDatabase();
export default db;
