import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Coffee, LogOut, ClipboardList, ChefHat, Layers, Calendar, QrCode, TrendingUp, 
  Trash2, Edit, Plus, Check, X, ShieldAlert, Sparkles, UserCheck 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';

export default function AdminDashboard() {
  const navigate = useNavigate();
  
  // Navigation Tabs: 'orders', 'menu', 'reservations', 'qr', 'analytics'
  const [activePanel, setActivePanel] = useState('orders');
  
  // Auth state
  const [adminUser, setAdminUser] = useState(null);
  
  // App data lists
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Menu Modal / Form States
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('Coffee');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemImage, setItemImage] = useState('');
  const [itemIsVeg, setItemIsVeg] = useState(true);

  // Sound generator using Web Audio API (to avoid loading external audio files)
  const playNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.warn("Web Audio failed", e);
    }
  };

  // Auth Guard
  useEffect(() => {
    const token = localStorage.getItem('larome_admin_token');
    const userStr = localStorage.getItem('larome_admin_user');
    
    if (!token || !userStr) {
      navigate('/admin/login');
    } else {
      setAdminUser(JSON.parse(userStr));
    }
  }, [navigate]);

  // Fetch initial dashboard data
  useEffect(() => {
    const token = localStorage.getItem('larome_admin_token');
    if (!token) return;

    const headers = { 'Authorization': `Bearer ${token}` };

    // Fetch Orders
    fetch('/api/orders', { headers })
      .then(res => res.json())
      .then(data => setOrders(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))));

    // Fetch Menu
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => setMenu(data));

    // Fetch Reservations
    fetch('/api/reservations', { headers })
      .then(res => res.json())
      .then(data => setReservations(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))));

    // Fetch Analytics
    fetch('/api/analytics', { headers })
      .then(res => res.json())
      .then(data => setAnalytics(data));
  }, [activePanel]);

  // Socket Connection for Kitchen Alerts
  useEffect(() => {
    const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin;
    const socket = io(socketUrl);

    socket.on('connect', () => {
      socket.emit('join_admin_room');
    });

    socket.on('new_order', (newOrder) => {
      playNotificationSound();
      setOrders(prev => [newOrder, ...prev]);
    });

    socket.on('order_updated', (updatedOrder) => {
      setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    });

    socket.on('new_reservation', (newRes) => {
      playNotificationSound();
      setReservations(prev => [newRes, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('larome_admin_token');
    localStorage.removeItem('larome_admin_user');
    navigate('/');
  };

  // Update order status on server
  const handleUpdateOrderStatus = async (id, currentStatus) => {
    const token = localStorage.getItem('larome_admin_token');
    let nextStatus = 'Order Received';
    if (currentStatus === 'Order Received') nextStatus = 'Preparing';
    else if (currentStatus === 'Preparing') nextStatus = 'Ready';
    else if (currentStatus === 'Ready') nextStatus = 'Served';
    else return;

    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders(prev => prev.map(o => o.id === id ? updated : o));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update reservation status on server
  const handleUpdateReservationStatus = async (id, status) => {
    const token = localStorage.getItem('larome_admin_token');
    try {
      const res = await fetch(`/api/reservations/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setReservations(prev => prev.map(r => r.id === id ? updated : r));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Menu Form CRUD Action
  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('larome_admin_token');

    const itemData = {
      name: itemName,
      category: itemCategory,
      price: parseFloat(itemPrice),
      description: itemDesc,
      image: itemImage || 'https://images.unsplash.com/photo-151097252790b-af4f42d91017?auto=format&fit=crop&q=80&w=400',
      isVeg: itemIsVeg,
      customizations: editingItem ? editingItem.customizations : [
        { name: "Size", options: ["Regular", "Large (+$0.75)"] },
        { name: "Preparation", options: ["Standard", "Sweetened", "Unsweetened"] }
      ]
    };

    const method = editingItem ? 'PUT' : 'POST';
    const url = editingItem ? `/api/menu/${editingItem.id}` : '/api/menu';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(itemData)
      });
      if (res.ok) {
        const saved = await res.json();
        if (editingItem) {
          setMenu(prev => prev.map(item => item.id === editingItem.id ? saved : item));
        } else {
          setMenu(prev => [...prev, saved]);
        }
        setMenuModalOpen(false);
        setEditingItem(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenAddMenu = () => {
    setEditingItem(null);
    setItemName('');
    setItemCategory('Coffee');
    setItemPrice('');
    setItemDesc('');
    setItemImage('');
    setItemIsVeg(true);
    setMenuModalOpen(true);
  };

  const handleOpenEditMenu = (item) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemCategory(item.category);
    setItemPrice(item.price.toString());
    setItemDesc(item.description);
    setItemImage(item.image);
    setItemIsVeg(item.isVeg);
    setMenuModalOpen(true);
  };

  const handleDeleteMenuItem = async (id) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    const token = localStorage.getItem('larome_admin_token');

    try {
      const res = await fetch(`/api/menu/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMenu(prev => prev.filter(item => item.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Table QR Code Generation Helper
  const tablesList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const colors = ['#C5A880', '#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

  return (
    <div className="min-h-screen bg-cafe-beige dark:bg-cafe-dark transition-colors duration-300 flex flex-col md:flex-row">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-cafe-espresso text-cafe-cream shrink-0 flex flex-col justify-between border-r border-cafe-gold/25">
        <div className="p-6">
          <div className="flex items-center space-x-2.5 mb-8 pb-4 border-b border-cafe-gold/20">
            <div className="p-1.5 bg-cafe-gold rounded-lg">
              <Coffee className="w-5 h-5 text-cafe-espresso" />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-wide text-white block">L'Arôme Console</span>
              <span className="text-[10px] text-cafe-gold font-bold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Admin Mode</span>
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: 'orders', label: 'Kitchen Orders', icon: ChefHat },
              { id: 'menu', label: 'Menu Catalog', icon: Layers },
              { id: 'reservations', label: 'Reservations', icon: Calendar },
              { id: 'qr', label: 'Table QR Generator', icon: QrCode },
              { id: 'analytics', label: 'Analytics Panel', icon: TrendingUp }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActivePanel(tab.id)}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center gap-3 transition-colors text-left ${
                    activePanel === tab.id
                      ? 'bg-cafe-gold text-cafe-espresso'
                      : 'hover:bg-white/10 text-cafe-cream/80'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-cafe-gold/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-cafe-gold/20 flex items-center justify-center font-bold text-cafe-gold">
                A
              </div>
              <div className="leading-none text-left">
                <p className="text-xs font-semibold text-white">Administrator</p>
                <p className="text-[10px] text-cafe-gold mt-0.5">Staff Portal</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 hover:bg-red-500/25 text-red-400 hover:text-red-300 rounded-lg transition-colors duration-200"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-grow p-6 sm:p-8 overflow-y-auto">
        
        {/* PANEL 1: KITCHEN ORDERS */}
        {activePanel === 'orders' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-cafe-espresso dark:text-white">Active Kitchen Orders</h2>
                <p className="text-xs text-gray-500 mt-1">Real-time status coordination panel</p>
              </div>
              <button 
                onClick={playNotificationSound}
                className="px-3.5 py-1.5 bg-cafe-espresso text-cafe-cream hover:bg-cafe-gold hover:text-cafe-espresso font-bold rounded-xl text-xs flex items-center gap-1.5"
              >
                <span>Test Alert</span>
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/15 p-6">
                <ChefHat className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">No incoming orders at the moment.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orders.map(order => (
                  <div
                    key={order.id}
                    className={`bg-white dark:bg-cafe-card rounded-2xl border p-5 shadow-sm space-y-4 transition-all relative ${
                      order.status === 'Order Received'
                        ? 'border-blue-300 ring-2 ring-blue-100 dark:ring-blue-900/10'
                        : order.status === 'Preparing'
                        ? 'border-amber-300 ring-2 ring-amber-100 dark:ring-amber-900/10'
                        : order.status === 'Ready'
                        ? 'border-indigo-300 ring-2 ring-indigo-100 dark:ring-indigo-900/10'
                        : 'border-cafe-gold/15 opacity-70'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                          order.tableNumber === 'Takeaway' ? 'bg-purple-100 text-purple-700' : 'bg-cafe-gold/15 text-cafe-espresso dark:text-cafe-gold'
                        }`}>
                          {order.tableNumber === 'Takeaway' ? 'Takeaway' : `Table ${order.tableNumber}`}
                        </span>
                        <p className="text-[10px] text-gray-400 mt-1">ID: {order.id}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        order.status === 'Order Received' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'Preparing' ? 'bg-amber-100 text-amber-700' :
                        order.status === 'Ready' ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="divide-y divide-cafe-gold/10 border-y border-cafe-gold/10 py-2.5 text-xs space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="pt-2 first:pt-0 flex justify-between gap-2">
                          <div>
                            <span className="font-bold">{item.quantity}x</span>
                            <span className="ml-1.5 font-semibold text-cafe-espresso dark:text-white">{item.name}</span>
                            {item.customizations && Object.keys(item.customizations).length > 0 && (
                              <div className="flex gap-1 flex-wrap mt-0.5">
                                {Object.entries(item.customizations).map(([k, v]) => (
                                  <span key={k} className="text-[9px] bg-cafe-beige dark:bg-cafe-dark px-1 rounded text-gray-500">
                                    {v}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <span className="font-bold shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Special Instruction alert */}
                    {order.specialInstructions && (
                      <div className="p-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 rounded text-[10px] text-amber-800 dark:text-amber-400">
                        <strong>Notes:</strong> "{order.specialInstructions}"
                      </div>
                    )}

                    {/* Customer Info & Total */}
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold">{order.customerName}</p>
                        <p className="text-[10px] text-gray-400">{order.customerPhone || 'No Phone'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block">Grand Total</span>
                        <span className="font-bold text-sm text-cafe-gold">${order.total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Actions progress */}
                    {order.status !== 'Served' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, order.status)}
                        className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                          order.status === 'Order Received' ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' :
                          order.status === 'Preparing' ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md' :
                          'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {order.status === 'Order Received' ? 'Mark Preparing' :
                           order.status === 'Preparing' ? 'Mark Ready for pickup' :
                           'Mark Served at table'}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PANEL 2: MENU CATALOG CRUD */}
        {activePanel === 'menu' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-serif text-3xl font-bold text-cafe-espresso dark:text-white">Menu Item Management</h2>
                <p className="text-xs text-gray-500 mt-1">Add, update, or remove cafe offerings</p>
              </div>
              <button
                onClick={handleOpenAddMenu}
                className="px-4 py-2.5 bg-cafe-gold hover:bg-cafe-gold-dark text-cafe-espresso hover:text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add Food Item</span>
              </button>
            </div>

            <div className="bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/15 overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-cafe-espresso text-cafe-cream border-b border-cafe-gold/20">
                    <th className="py-4 px-6 font-serif">Image</th>
                    <th className="py-4 px-6 font-serif">Item Info</th>
                    <th className="py-4 px-6 font-serif">Category</th>
                    <th className="py-4 px-6 font-serif">Price</th>
                    <th className="py-4 px-6 font-serif">Veg Status</th>
                    <th className="py-4 px-6 font-serif text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cafe-gold/10">
                  {menu.map(item => (
                    <tr key={item.id} className="hover:bg-cafe-beige/25">
                      <td className="py-4 px-6">
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                      </td>
                      <td className="py-4 px-6">
                        <h4 className="font-bold text-cafe-espresso dark:text-white">{item.name}</h4>
                        <p className="text-[10px] text-gray-400 truncate max-w-xs mt-0.5">{item.description}</p>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 bg-cafe-beige dark:bg-cafe-dark rounded-xl text-xs font-semibold">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-cafe-gold">${item.price.toFixed(2)}</td>
                      <td className="py-4 px-6">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          item.isVeg ? 'bg-green-50 text-green-700 border border-green-500' : 'bg-red-50 text-red-700 border border-red-500'
                        }`}>
                          {item.isVeg ? 'VEG' : 'NON-VEG'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2.5">
                          <button
                            onClick={() => handleOpenEditMenu(item)}
                            className="p-2 hover:bg-cafe-beige dark:hover:bg-cafe-dark text-cafe-gold rounded-lg"
                            title="Edit"
                          >
                            <Edit className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMenuItem(item.id)}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PANEL 3: RESERVATIONS LOGGER */}
        {activePanel === 'reservations' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-bold text-cafe-espresso dark:text-white">Table Booking Reservations</h2>
              <p className="text-xs text-gray-500 mt-1">Review table reservations status</p>
            </div>

            {reservations.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/15 p-6">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">No guest reservations registered yet.</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/15 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-cafe-espresso text-cafe-cream border-b border-cafe-gold/20">
                      <th className="py-4 px-6 font-serif">Guest Details</th>
                      <th className="py-4 px-6 font-serif">Date & Time</th>
                      <th className="py-4 px-6 font-serif">Guests Count</th>
                      <th className="py-4 px-6 font-serif">Special requests</th>
                      <th className="py-4 px-6 font-serif">Status</th>
                      <th className="py-4 px-6 font-serif text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cafe-gold/10">
                    {reservations.map(res => (
                      <tr key={res.id} className="hover:bg-cafe-beige/25">
                        <td className="py-4 px-6">
                          <h4 className="font-bold text-cafe-espresso dark:text-white">{res.name}</h4>
                          <p className="text-[10px] text-gray-400 mt-0.5">{res.phone}</p>
                        </td>
                        <td className="py-4 px-6 font-semibold">{res.date} at {res.time}</td>
                        <td className="py-4 px-6 font-bold text-cafe-gold">{res.guests} Guests</td>
                        <td className="py-4 px-6 font-light max-w-xs truncate">{res.specialRequests || '-'}</td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            res.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                            res.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {res.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          {res.status === 'Pending' && (
                            <div className="flex justify-end gap-1">
                              <button
                                onClick={() => handleUpdateReservationStatus(res.id, 'Confirmed')}
                                className="p-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold"
                                title="Confirm"
                              >
                                <Check className="w-4.5 h-4.5" />
                              </button>
                              <button
                                onClick={() => handleUpdateReservationStatus(res.id, 'Cancelled')}
                                className="p-1.5 bg-red-550 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-bold animate-pulse-once"
                                title="Cancel"
                              >
                                <X className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* PANEL 4: TABLE QR CODE GENERATOR */}
        {activePanel === 'qr' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-bold text-cafe-espresso dark:text-white">Smart Table QR Generator</h2>
              <p className="text-xs text-gray-500 mt-1">Generate scan codes linked directly to dining table ordering systems</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {tablesList.map(table => {
                const targetUrl = `${window.location.origin}/menu?table=${table}`;
                return (
                  <div key={table} className="bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/15 p-5 flex flex-col items-center justify-between text-center space-y-4 shadow-sm hover:shadow-md transition-all">
                    <div>
                      <h4 className="font-serif text-lg font-bold text-cafe-espresso dark:text-white">Table {table}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">L'Arôme Fine Dining</p>
                    </div>

                    <div className="p-3 bg-white border border-cafe-gold/25 rounded-xl">
                      <QRCodeSVG 
                        value={targetUrl} 
                        size={120}
                        bgColor="#ffffff"
                        fgColor="#2C1F16"
                        level="M"
                      />
                    </div>

                    <div className="space-y-1.5 w-full">
                      <button
                        onClick={() => window.open(targetUrl, '_blank')}
                        className="w-full py-2 bg-cafe-beige hover:bg-cafe-gold hover:text-cafe-espresso text-cafe-espresso dark:bg-cafe-dark dark:text-white font-bold rounded-xl text-xs transition-colors duration-200 border border-cafe-gold/25"
                      >
                        Simulate Scan
                      </button>
                      <button
                        onClick={() => {
                          const w = window.open();
                          w.document.write(`
                            <div style="text-align:center;font-family:sans-serif;margin-top:50px;">
                              <h1>L'ARÔME TABLE ${table} QR CODE</h1>
                              <div style="margin:40px auto;border:1px solid #ccc;padding:20px;display:inline-block;border-radius:10px;">
                                <svg width="250" height="250">${w.opener.document.querySelector('svg').outerHTML}</svg>
                              </div>
                              <p>Scan to view digital menu, customize options & place order directly from mobile.</p>
                              <button onclick="window.print()">Print Code</button>
                            </div>
                          `);
                          w.document.close();
                        }}
                        className="w-full py-1.5 bg-cafe-espresso hover:bg-cafe-espresso-dark text-white font-bold rounded-xl text-[10px] transition-colors duration-200"
                      >
                        Print layout
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PANEL 5: ANALYTICS */}
        {activePanel === 'analytics' && analytics && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-3xl font-bold text-cafe-espresso dark:text-white">Business Sales Analytics</h2>
              <p className="text-xs text-gray-500 mt-1">Overall performance, daily revenues, popular options</p>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { title: 'Total Sales Revenue', value: `$${analytics.totalSales.toFixed(2)}` },
                { title: 'Total Orders Placed', value: analytics.totalOrders },
                { title: 'Pending Orders queue', value: analytics.pendingOrders },
                { title: 'Table Reservations count', value: analytics.totalReservations }
              ].map((card, idx) => (
                <div key={idx} className="bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/15 p-5 shadow-sm">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block tracking-wider">{card.title}</span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-cafe-espresso dark:text-white mt-1">{card.value}</h3>
                </div>
              ))}
            </div>

            {/* Graphs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Daily Sales Trend Area Chart */}
              <div className="bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/15 p-5 shadow-sm space-y-4">
                <h3 className="font-serif font-bold text-base text-cafe-espresso dark:text-white">Daily Revenue Trend (Last 7 Days)</h3>
                <div className="h-64">
                  {analytics.salesTrends.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-gray-400">Not enough sales history data.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.salesTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C5A880" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#C5A880" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="total" stroke="#C5A880" fillOpacity={1} fill="url(#colorSales)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Category popularity Pie Chart */}
              <div className="bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/15 p-5 shadow-sm space-y-4">
                <h3 className="font-serif font-bold text-base text-cafe-espresso dark:text-white">Category Sales Popularity</h3>
                <div className="h-64 flex items-center justify-center">
                  {analytics.salesByCategory.length === 0 ? (
                    <div className="text-xs text-gray-400">No categories ordered yet.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.salesByCategory}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {analytics.salesByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>

            {/* Popular items list */}
            <div className="bg-white dark:bg-cafe-card rounded-2xl border border-cafe-gold/15 p-5 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-base text-cafe-espresso dark:text-white">Top 5 Best Selling Items</h3>
              <div className="divide-y divide-cafe-gold/10">
                {analytics.topItems.length === 0 ? (
                  <p className="text-xs text-gray-400 py-3">No dishes sold yet.</p>
                ) : (
                  analytics.topItems.map((item, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-cafe-gold/20 flex items-center justify-center font-bold text-xs text-cafe-gold">
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-cafe-espresso dark:text-white">{item.name}</span>
                      </div>
                      <span className="font-bold text-cafe-gold">{item.count} Sold</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* MODAL FOR ADD/EDIT MENU ITEM */}
      {menuModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-cafe-cream dark:bg-cafe-card border border-cafe-gold/30 rounded-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            
            <button
              onClick={() => setMenuModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-cafe-espresso dark:hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="font-serif text-2xl font-bold mb-6 text-cafe-espresso dark:text-white border-b border-cafe-gold/15 pb-2">
              {editingItem ? 'Edit Food Details' : 'Add New Food Offering'}
            </h3>

            <form onSubmit={handleSaveMenuItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Vanilla Latte"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1">Category</label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white appearance-none"
                  >
                    {['Coffee', 'Tea', 'Cold Beverages', 'Breakfast', 'Snacks', 'Desserts', 'Combos'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="E.g., 4.50"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1 font-sans">Image Reference URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1">Description</label>
                <textarea
                  placeholder="Describe item flavors, ingredients..."
                  rows={2}
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/20 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">Is Vegetarian</span>
                <button
                  type="button"
                  onClick={() => setItemIsVeg(!itemIsVeg)}
                  className={`w-12 h-6.5 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
                    itemIsVeg ? 'bg-green-600' : 'bg-gray-300 dark:bg-neutral-700'
                  }`}
                >
                  <div
                    className={`w-4.5 h-4.5 bg-white rounded-full transition-transform duration-200 transform ${
                      itemIsVeg ? 'translate-x-5.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-cafe-espresso text-cafe-cream hover:bg-cafe-gold hover:text-cafe-espresso font-bold rounded-xl text-sm transition-colors duration-200 mt-2"
              >
                {editingItem ? 'Save Modifications' : 'Create Food Item'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
