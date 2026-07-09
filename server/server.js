import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import db from './database.js';

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'premium_cafe_secret_key_2026';

app.use(cors());
app.use(express.json());

// Socket.io Setup
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all for local dev
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Real-time client connections
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Clients join a room based on order ID to get live status updates
  socket.on('join_order_room', (orderId) => {
    socket.join(orderId);
    console.log(`Socket ${socket.id} joined room ${orderId}`);
  });

  // Admin clients join admin room for new orders
  socket.on('join_admin_room', () => {
    socket.join('admins');
    console.log(`Socket ${socket.id} joined admin room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Middleware for Admin Auth
const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized access. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
};

// --- AUTH ROUTES ---
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  const user = db.verifyAdmin(username, password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password.' });
  }

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user });
});

app.get('/api/auth/me', authenticateAdmin, (req, res) => {
  res.json({ user: req.user });
});

// --- MENU ROUTES ---
app.get('/api/menu', (req, res) => {
  res.json(db.getMenu());
});

app.post('/api/menu', authenticateAdmin, (req, res) => {
  const { name, category, description, price, image, isVeg, customizations } = req.body;
  if (!name || !category || price === undefined) {
    return res.status(400).json({ message: 'Name, category, and price are required.' });
  }
  const newItem = db.addMenuItem({ name, category, description, price, image, isVeg, customizations });
  res.status(201).json(newItem);
});

app.put('/api/menu/:id', authenticateAdmin, (req, res) => {
  const updated = db.updateMenuItem(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }
  res.json(updated);
});

app.delete('/api/menu/:id', authenticateAdmin, (req, res) => {
  const success = db.deleteMenuItem(req.params.id);
  if (!success) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }
  res.json({ message: 'Menu item deleted successfully.' });
});

// --- ORDER ROUTES ---
app.get('/api/orders', authenticateAdmin, (req, res) => {
  res.json(db.getOrders());
});

app.get('/api/orders/:id', (req, res) => {
  const orders = db.getOrders();
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }
  res.json(order);
});

app.post('/api/orders', (req, res) => {
  const { tableNumber, items, subtotal, discount, total, paymentMethod, specialInstructions, customerName, customerPhone } = req.body;
  if (!items || items.length === 0 || !tableNumber || total === undefined) {
    return res.status(400).json({ message: 'Order must contain items, table number, and total price.' });
  }

  const newOrder = db.addOrder({
    tableNumber,
    items,
    subtotal,
    discount,
    total,
    paymentMethod,
    specialInstructions,
    customerName,
    customerPhone
  });

  // If customer checked in with loyalty, award loyalty points (1 point per dollar spent)
  if (customerPhone) {
    const pointsAwarded = Math.floor(newOrder.total);
    db.addLoyaltyPoints(customerPhone, pointsAwarded, newOrder.id);
  }

  // Notify all admins/kitchen of the new order
  io.to('admins').emit('new_order', newOrder);

  res.status(201).json(newOrder);
});

app.put('/api/orders/:id/status', authenticateAdmin, (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ message: 'Status is required.' });
  }

  const updatedOrder = db.updateOrderStatus(req.params.id, status);
  if (!updatedOrder) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  // Notify customer's browser in real-time
  io.to(updatedOrder.id).emit('order_status_updated', updatedOrder);
  // Also notify admins to refresh lists if open on multiple devices
  io.to('admins').emit('order_updated', updatedOrder);

  res.json(updatedOrder);
});

// --- RESERVATION ROUTES ---
app.get('/api/reservations', authenticateAdmin, (req, res) => {
  res.json(db.getReservations());
});

app.post('/api/reservations', (req, res) => {
  const { name, phone, guests, date, time, specialRequests } = req.body;
  if (!name || !phone || !guests || !date || !time) {
    return res.status(400).json({ message: 'Required fields missing for table booking.' });
  }

  const reservation = db.addReservation({ name, phone, guests, date, time, specialRequests });
  // Notify admins of new reservation
  io.to('admins').emit('new_reservation', reservation);

  res.status(201).json(reservation);
});

app.put('/api/reservations/:id/status', authenticateAdmin, (req, res) => {
  const { status } = req.body;
  const updated = db.updateReservationStatus(req.params.id, status);
  if (!updated) {
    return res.status(404).json({ message: 'Reservation not found.' });
  }
  io.to('admins').emit('reservation_updated', updated);
  res.json(updated);
});

// --- COUPON ROUTE ---
app.get('/api/coupons/:code', (req, res) => {
  const coupon = db.getCoupon(req.params.code);
  if (!coupon) {
    return res.status(404).json({ message: 'Coupon invalid or expired.' });
  }
  res.json(coupon);
});

// --- LOYALTY PROFILE ROUTE ---
app.post('/api/customers/loyalty', (req, res) => {
  const { name, phone } = req.body;
  if (!phone) {
    return res.status(400).json({ message: 'Phone number is required.' });
  }
  const customer = db.registerOrGetCustomer(name || 'Guest', phone);
  res.json(customer);
});

// --- SALES & ANALYTICS ---
app.get('/api/analytics', authenticateAdmin, (req, res) => {
  const orders = db.getOrders();
  const menu = db.getMenu();
  const reservations = db.getReservations();

  const totalSales = orders
    .filter(o => o.status === 'Served' || o.paymentMethod === 'Card' || o.paymentMethod === 'UPI')
    .reduce((sum, o) => sum + o.total, 0);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status !== 'Served').length;

  // Breakdown by items sold
  const itemSales = {};
  orders.forEach(o => {
    o.items.forEach(it => {
      const name = it.name;
      const count = it.quantity || 1;
      itemSales[name] = (itemSales[name] || 0) + count;
    });
  });

  const topItems = Object.entries(itemSales)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Categories popular count
  const categorySales = {};
  orders.forEach(o => {
    o.items.forEach(it => {
      const menuIt = menu.find(m => m.id === it.id || m.name === it.name);
      const cat = menuIt ? menuIt.category : 'Other';
      const count = it.quantity || 1;
      categorySales[cat] = (categorySales[cat] || 0) + count;
    });
  });

  const salesByCategory = Object.entries(categorySales).map(([name, count]) => ({ name, value: count }));

  // Last 7 days orders trends
  const dailyTrends = {};
  orders.forEach(o => {
    if (!o.createdAt) return;
    const dateStr = o.createdAt.split('T')[0];
    dailyTrends[dateStr] = (dailyTrends[dateStr] || 0) + o.total;
  });

  const salesTrends = Object.entries(dailyTrends)
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  res.json({
    totalSales,
    totalOrders,
    pendingOrders,
    totalReservations: reservations.length,
    topItems,
    salesByCategory,
    salesTrends
  });
});

// Start the server
httpServer.listen(PORT, () => {
  console.log(`Premium Cafe Server listening on port ${PORT}`);
});
