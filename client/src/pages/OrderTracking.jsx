import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { io } from 'socket.io-client';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, ChefHat, Bell, UtensilsCrossed, ArrowLeft, Star, Send } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function OrderTracking() {
  const { orderId } = useParams();
  const { t } = useApp();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Status mapping
  const statuses = [
    { name: 'Order Received', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', desc: 'Your order has been sent to the kitchen.' },
    { name: 'Preparing', icon: ChefHat, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30', desc: 'Our chefs are crafting your culinary items.' },
    { name: 'Ready', icon: Bell, color: 'text-indigo-500', bg: 'bg-indigo-100 dark:bg-indigo-900/30', desc: 'Order is prepared! Staff is bringing it out.' },
    { name: 'Served', icon: UtensilsCrossed, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30', desc: 'Order served. Enjoy your meal!' }
  ];

  // Fetch initial order details
  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then(res => {
        if (!res.ok) throw new Error("Order not found");
        return res.json();
      })
      .then(data => {
        setOrder(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [orderId]);

  // Connect to WebSockets for real-time status updates
  useEffect(() => {
    const socketUrl = window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin;
    const socket = io(socketUrl);

    socket.on('connect', () => {
      console.log('Connected to socket for tracking order:', orderId);
      socket.emit('join_order_room', orderId);
    });

    socket.on('order_status_updated', (updatedOrder) => {
      console.log('Order status updated via WS:', updatedOrder.status);
      setOrder(updatedOrder);
      
      // If order is served, fire a small congratulatory confetti!
      if (updatedOrder.status === 'Served') {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  const getCurrentStatusIndex = () => {
    if (!order) return 0;
    return statuses.findIndex(s => s.name === order.status);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    // Simulate feedback submission
    setFeedbackSent(true);
    confetti({
      particleCount: 30,
      angle: 60,
      spread: 55,
      origin: { x: 0 }
    });
    confetti({
      particleCount: 30,
      angle: 120,
      spread: 55,
      origin: { x: 1 }
    });
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-gray-500">
        <div className="w-10 h-10 border-4 border-cafe-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        Locating Order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h3 className="font-serif text-3xl font-bold text-red-500">Order Not Found</h3>
        <p className="text-gray-500">We couldn't locate this order ID. Verify the link or place a new order.</p>
        <Link to="/menu" className="inline-block px-6 py-2.5 bg-cafe-gold text-cafe-espresso font-bold rounded-xl">
          Back to Menu
        </Link>
      </div>
    );
  }

  const currentIdx = getCurrentStatusIndex();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      
      {/* Back to Menu */}
      <Link to="/menu" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:text-cafe-gold transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Digital Menu</span>
      </Link>

      {/* Header card */}
      <div className="bg-cafe-espresso text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-cafe-gold/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-cafe-gold/10 rounded-full filter blur-xl"></div>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 relative z-10">
          <div>
            <span className="text-cafe-gold text-xs font-bold uppercase tracking-wider">
              {order.tableNumber === 'Takeaway' ? 'Pick-up Order' : `Dining at Table ${order.tableNumber}`}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">Live Order Status</h2>
            <p className="text-[10px] text-cafe-cream/60 mt-1">Order ID: {order.id}</p>
          </div>
          <div className="bg-white/10 border border-white/20 px-4 py-2 rounded-xl text-center shrink-0">
            <span className="block text-[10px] text-cafe-cream/80">Est. Arrival</span>
            <span className="text-lg font-bold text-cafe-gold">
              {order.status === 'Served' ? 'Served' : '15-20 Mins'}
            </span>
          </div>
        </div>
      </div>

      {/* Timeline tracker */}
      <div className="bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/15 p-6 sm:p-8 shadow-sm space-y-8">
        <h3 className="font-serif text-xl font-bold text-cafe-espresso dark:text-white">
          {t('liveTracking')}
        </h3>

        {/* Steps */}
        <div className="space-y-6">
          {statuses.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx < currentIdx;
            const isActive = idx === currentIdx;
            const isPending = idx > currentIdx;

            return (
              <div key={idx} className="flex gap-4 items-start relative">
                {/* Connector line */}
                {idx < statuses.length - 1 && (
                  <div className={`absolute left-6.5 top-11 bottom-0 w-0.5 -mb-6 ${
                    idx < currentIdx ? 'bg-cafe-gold' : 'bg-gray-200 dark:bg-neutral-800'
                  }`} />
                )}

                {/* Step Icon */}
                <div className={`w-13 h-13 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 relative z-10 ${
                  isCompleted 
                    ? 'bg-cafe-gold border-cafe-gold text-cafe-espresso'
                    : isActive
                    ? 'bg-white dark:bg-cafe-card border-cafe-gold text-cafe-gold animate-pulse-gold'
                    : 'bg-white dark:bg-cafe-card border-gray-250 dark:border-neutral-800 text-gray-400'
                }`}>
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                </div>

                {/* Step Details */}
                <div className="pt-1.5">
                  <h4 className={`font-bold text-base ${
                    isActive ? 'text-cafe-gold font-bold' : isCompleted ? 'text-cafe-espresso dark:text-white' : 'text-gray-400'
                  }`}>
                    {step.name}
                  </h4>
                  <p className={`text-xs mt-0.5 leading-relaxed font-light ${
                    isActive ? 'text-gray-700 dark:text-gray-300 font-normal' : isCompleted ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary & Bill details */}
      <div className="bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/15 p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="font-serif text-lg font-bold text-cafe-espresso dark:text-white border-b border-cafe-gold/10 pb-3">
          Order Summary
        </h3>

        <div className="divide-y divide-cafe-gold/10 text-sm">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 flex justify-between items-center gap-4">
              <div>
                <span className="font-bold text-cafe-espresso dark:text-white">{item.quantity}x</span>
                <span className="ml-2 font-medium">{item.name}</span>
                {item.customizations && Object.keys(item.customizations).length > 0 && (
                  <div className="flex gap-1.5 flex-wrap mt-0.5">
                    {Object.entries(item.customizations).map(([k, v]) => (
                      <span key={k} className="text-[10px] text-gray-500 bg-cafe-beige dark:bg-cafe-dark px-1.5 py-0.5 rounded border border-cafe-gold/10">
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="font-bold shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Pricing breakdown */}
        <div className="bg-cafe-beige dark:bg-cafe-dark/40 rounded-2xl p-4 text-xs space-y-2 border border-cafe-gold/10">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-bold">${order.subtotal.toFixed(2)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600 font-semibold">
              <span>Coupon Discount</span>
              <span>-${order.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold pt-2 border-t border-cafe-gold/10 text-cafe-espresso dark:text-white">
            <span>Total Paid ({order.paymentMethod})</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

        {order.specialInstructions && (
          <div className="text-xs bg-amber-50 dark:bg-amber-950/20 border border-amber-250 p-4 rounded-xl text-amber-800 dark:text-amber-300">
            <span className="font-bold block mb-1">Chef Notes / Instructions:</span>
            "{order.specialInstructions}"
          </div>
        )}
      </div>

      {/* Guest Feedback (Appears only when order is Served) */}
      {order.status === 'Served' && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/25 p-6 sm:p-8 shadow-xl space-y-5"
        >
          {feedbackSent ? (
            <div className="text-center py-6 space-y-2">
              <h4 className="font-serif text-xl font-bold text-cafe-gold">Thank you for sharing!</h4>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">Your feedback helps L'Arôme maintain culinary excellence.</p>
            </div>
          ) : (
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <h4 className="font-serif text-lg font-bold text-cafe-espresso dark:text-white">How was your experience?</h4>
                <p className="text-xs text-gray-500">Rate your food, service, and wait time.</p>
              </div>

              {/* Stars selection */}
              <div className="flex gap-2">
                {[1,2,3,4,5].map(stars => (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => setFeedbackRating(stars)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star className={`w-8 h-8 ${
                      stars <= feedbackRating ? 'fill-cafe-accent text-cafe-accent' : 'text-gray-300 dark:text-neutral-700'
                    }`} />
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Comments (Optional)</label>
                <textarea
                  placeholder="Tell us what you liked, or how we can improve..."
                  rows={2}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/25 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-6 bg-cafe-espresso text-cafe-cream hover:bg-cafe-gold hover:text-cafe-espresso font-bold rounded-xl text-xs transition-colors duration-200 flex items-center gap-1.5"
              >
                <span>Submit Feedback</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </motion.div>
      )}

    </div>
  );
}
