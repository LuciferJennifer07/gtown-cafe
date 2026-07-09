import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, Star, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Home() {
  const { t, tableNumber } = useApp();
  const navigate = useNavigate();
  
  // Reservation Form State
  const [resName, setResName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resGuests, setResGuests] = useState(2);
  const [resDate, setResDate] = useState('');
  const [resTime, setResTime] = useState('');
  const [resNotes, setResNotes] = useState('');
  const [resSubmitted, setResSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const featuredItems = [
    {
      name: "Sourdough Avocado Toast",
      price: "$9.50",
      description: "Artisanal toasted sourdough topped with seasoned smashed Haas avocado, heirloom cherry tomatoes and radish.",
      image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=400"
    },
    {
      name: "Velvet Cappuccino",
      price: "$4.50",
      description: "Balanced double shot of espresso, steamed milk, and a luxurious thick layer of microfoam.",
      image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&q=80&w=400"
    },
    {
      name: "Chocolate Lava Cake",
      price: "$7.50",
      description: "Indulgent warm chocolate cake with a rich, molten cocoa center. Served with vanilla bean gelato.",
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=400"
    }
  ];

  const testimonials = [
    {
      name: "Sophia Martinez",
      role: "Coffee Aficionado",
      comment: "L'Arôme represents the pinnacle of modern cafe culture. The roast quality is unmatched, and their mobile QR ordering works like a dream. Highly recommended!",
      stars: 5
    },
    {
      name: "Marcus Vance",
      role: "Local Food Critic",
      comment: "The avocado toast is absolute perfection. Perfectly seasoned, beautiful bread crust. The aesthetic is incredibly upscale yet deeply welcoming.",
      stars: 5
    },
    {
      name: "Elena Rostova",
      role: "Tech Entrepreneur",
      comment: "I love working from here. Order from my table, pay with Apple Pay, and a warm Latte arrives within minutes without me interrupting my flow.",
      stars: 5
    }
  ];

  const handleReservationSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: resName,
          phone: resPhone,
          guests: resGuests,
          date: resDate,
          time: resTime,
          specialRequests: resNotes
        })
      });
      if (res.ok) {
        setResSubmitted(true);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.8 }
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center bg-cafe-espresso text-white">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&q=80&w=1600" 
            alt="Cafe Interior" 
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-cafe-espresso-dark via-cafe-espresso/80 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            {tableNumber && (
              <div className="inline-flex items-center space-x-2 bg-cafe-gold/20 border border-cafe-gold/40 text-cafe-gold px-3.5 py-1.5 rounded-full text-sm font-semibold mb-6 animate-pulse-gold">
                <span>Ordering to Table {tableNumber}</span>
              </div>
            )}
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-none mb-6">
              {t('heroTitle')}
            </h1>
            <p className="text-lg sm:text-xl text-cafe-cream/80 font-light mb-8 max-w-lg leading-relaxed">
              {t('heroSubtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => navigate('/menu')}
                className="px-8 py-4 bg-cafe-gold hover:bg-cafe-gold-dark text-cafe-espresso hover:text-white font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-cafe-gold/25 flex items-center justify-center gap-2"
              >
                <span>{t('viewMenu')}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => {
                  const el = document.getElementById('reserve');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-8 py-4 bg-transparent border-2 border-white hover:border-cafe-gold hover:text-cafe-gold text-white font-bold rounded-xl transition-all duration-300"
              >
                {t('reservation')}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED DISHES */}
      <section className="py-24 bg-cafe-cream dark:bg-cafe-dark transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-cafe-gold font-serif italic text-lg">{t('featuredDishes')}</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-cafe-espresso dark:text-cafe-cream mt-2">
              Curated Masterpieces
            </h2>
            <div className="w-20 h-1 bg-cafe-gold mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredItems.map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8 }}
                className="bg-white dark:bg-cafe-card rounded-2xl overflow-hidden shadow-md border border-cafe-gold/10 flex flex-col h-full"
              >
                <div className="h-64 overflow-hidden relative">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  <div className="absolute top-4 right-4 bg-cafe-espresso text-cafe-cream px-3.5 py-1.5 rounded-full text-sm font-bold border border-cafe-gold/20 shadow-md">
                    {item.price}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <h3 className="font-serif text-xl font-bold text-cafe-espresso dark:text-white mb-2">
                    {item.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-light flex-grow leading-relaxed">
                    {item.description}
                  </p>
                  <button 
                    onClick={() => navigate('/menu')}
                    className="mt-6 w-full py-3 bg-cafe-beige dark:bg-cafe-espresso hover:bg-cafe-gold hover:text-cafe-espresso dark:hover:bg-cafe-gold text-cafe-espresso dark:text-white font-bold rounded-xl transition-all duration-300"
                  >
                    Order Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT SECTION */}
      <section id="about" className="py-24 bg-white dark:bg-cafe-dark/50 border-y border-cafe-gold/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            <span className="text-cafe-gold font-serif italic text-lg">{t('aboutUs')}</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-cafe-espresso dark:text-cafe-cream">
              Roasting Hearts, Brewing Journeys
            </h2>
            <p className="text-gray-600 dark:text-gray-300 font-light leading-relaxed">
              {t('aboutText')}
            </p>
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div>
                <h4 className="font-serif text-3xl font-bold text-cafe-gold">100%</h4>
                <p className="text-xs text-gray-500 font-semibold uppercase">Organic Arabica Beans</p>
              </div>
              <div>
                <h4 className="font-serif text-3xl font-bold text-cafe-gold">20+</h4>
                <p className="text-xs text-gray-500 font-semibold uppercase">Artisanal Pastry Options</p>
              </div>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=800" 
                alt="Coffee prep" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-cafe-gold text-cafe-espresso p-6 rounded-2xl shadow-xl max-w-[200px] hidden sm:block">
              <p className="font-serif text-2xl font-bold leading-none">Freshly Baked</p>
              <p className="text-xs font-semibold mt-1">Sweets & pastries available all day long.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. CHRONICLES / REVIEWS */}
      <section className="py-24 bg-cafe-cream dark:bg-cafe-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-cafe-gold font-serif italic text-lg">{t('reviews')}</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-cafe-espresso dark:text-cafe-cream mt-2">
              Loved by Connoisseurs
            </h2>
            <div className="w-20 h-1 bg-cafe-gold mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white dark:bg-cafe-card p-8 rounded-2xl shadow-sm border border-cafe-gold/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex space-x-1 mb-4">
                    {[...Array(test.stars)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-cafe-accent text-cafe-accent" />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 font-light italic leading-relaxed text-sm">
                    "{test.comment}"
                  </p>
                </div>
                <div className="mt-6 flex items-center space-x-3 border-t border-cafe-gold/10 pt-4">
                  <div className="w-10 h-10 rounded-full bg-cafe-gold/20 flex items-center justify-center font-bold text-cafe-gold">
                    {test.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-cafe-espresso dark:text-white">{test.name}</h4>
                    <p className="text-xs text-gray-500">{test.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. RESERVATION SECTION */}
      <section id="reserve" className="py-24 bg-white dark:bg-cafe-dark/40 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-cafe-espresso text-cafe-cream rounded-3xl overflow-hidden shadow-2xl border border-cafe-gold/20 grid grid-cols-1 md:grid-cols-12">
            
            {/* Image panel */}
            <div className="md:col-span-5 relative min-h-[250px] md:min-h-full">
              <img 
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600" 
                alt="Table setup" 
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-cafe-espresso/45 backdrop-blur-xs flex flex-col justify-end p-6">
                <span className="text-cafe-gold font-serif italic">Fine Dining</span>
                <h3 className="font-serif text-2xl font-bold text-white mt-1">Book Your Escape</h3>
                <p className="text-xs text-cafe-cream/80 mt-2 font-light">Guarantee your table in advance and skip the line.</p>
              </div>
            </div>

            {/* Form panel */}
            <div className="md:col-span-7 p-8 sm:p-10">
              {resSubmitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-cafe-gold/20 text-cafe-gold rounded-full flex items-center justify-center mx-auto mb-4 border border-cafe-gold">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-3xl font-bold text-white">Booking Confirmed!</h3>
                  <p className="text-sm text-cafe-cream/70 max-w-sm mx-auto">
                    Thank you, <span className="font-bold text-white">{resName}</span>. Your reservation for <span className="font-bold text-white">{resGuests} guests</span> on <span className="font-bold text-white">{resDate}</span> at <span className="font-bold text-white">{resTime}</span> is registered.
                  </p>
                  <button 
                    onClick={() => {
                      setResSubmitted(false);
                      setResName('');
                      setResPhone('');
                      setResNotes('');
                    }}
                    className="px-6 py-2.5 bg-cafe-gold text-cafe-espresso font-bold rounded-xl hover:bg-cafe-gold-dark hover:text-white transition-all duration-300 text-sm"
                  >
                    Book Another Table
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReservationSubmit} className="space-y-4">
                  <h3 className="font-serif text-2xl font-bold text-white border-b border-cafe-gold/20 pb-3">
                    {t('reservation')}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-cafe-gold uppercase mb-1">Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-cafe-gold" />
                        <input 
                          type="date" 
                          required
                          value={resDate}
                          onChange={(e) => setResDate(e.target.value)}
                          className="w-full bg-cafe-espresso-dark/50 border border-cafe-gold/30 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cafe-gold uppercase mb-1">Time</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-2.5 w-4 h-4 text-cafe-gold" />
                        <input 
                          type="time" 
                          required
                          value={resTime}
                          onChange={(e) => setResTime(e.target.value)}
                          className="w-full bg-cafe-espresso-dark/50 border border-cafe-gold/30 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-cafe-gold uppercase mb-1">Guests</label>
                      <div className="relative">
                        <Users className="absolute left-3 top-2.5 w-4 h-4 text-cafe-gold" />
                        <select 
                          value={resGuests}
                          onChange={(e) => setResGuests(parseInt(e.target.value))}
                          className="w-full bg-cafe-espresso-dark/50 border border-cafe-gold/30 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold text-white appearance-none"
                        >
                          {[1,2,3,4,5,6,7,8,9,10].map(n => (
                            <option key={n} value={n} className="bg-cafe-espresso-dark text-white">{n} Guests</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cafe-gold uppercase mb-1">Phone Number</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="E.g. +1 555-0199"
                        value={resPhone}
                        onChange={(e) => setResPhone(e.target.value)}
                        className="w-full bg-cafe-espresso-dark/50 border border-cafe-gold/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-cafe-gold uppercase mb-1">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Your Name"
                      value={resName}
                      onChange={(e) => setResName(e.target.value)}
                      className="w-full bg-cafe-espresso-dark/50 border border-cafe-gold/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-cafe-gold uppercase mb-1">Special requests / Notes</label>
                    <textarea 
                      placeholder="E.g., Window seat, vegetarian menu details, celebrating birthday..."
                      value={resNotes}
                      onChange={(e) => setResNotes(e.target.value)}
                      rows={2}
                      className="w-full bg-cafe-espresso-dark/50 border border-cafe-gold/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cafe-gold text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-cafe-gold text-cafe-espresso font-bold rounded-xl hover:bg-cafe-gold-dark hover:text-white transition-all duration-300 mt-2 shadow-lg"
                  >
                    {loading ? "Registering Table..." : "Reserve My Table"}
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* 6. INSTAGRAM GALLERY */}
      <section className="py-24 bg-cafe-cream dark:bg-cafe-dark border-t border-cafe-gold/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-cafe-gold font-serif italic text-lg">Social Gallery</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-cafe-espresso dark:text-cafe-cream mt-2">
              Chronicles in Frames
            </h2>
            <p className="text-xs text-gray-500 mt-2">Tag us @larome_coffeehouse to get featured</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=300",
              "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=300",
              "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=300",
              "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=300",
              "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=300",
              "https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&q=80&w=300"
            ].map((url, i) => (
              <motion.div 
                key={i} 
                whileHover={{ scale: 1.05 }}
                className="aspect-square rounded-xl overflow-hidden shadow-sm relative group cursor-pointer"
              >
                <img src={url} alt={`Insta ${i}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-cafe-espresso/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white text-xs font-semibold">
                  @larome_coffeehouse
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. MAPS INTEGRATION */}
      <section className="h-[450px] relative bg-cafe-beige dark:bg-cafe-dark border-t border-cafe-gold/20">
        {/* Mock Map Background */}
        <div className="absolute inset-0 bg-[#e5e3df] dark:bg-[#242424] overflow-hidden flex items-center justify-center">
          {/* A styled SVG Map grid or Unsplash Map layout for rich premium visual */}
          <div className="absolute inset-0 opacity-40 dark:opacity-20 bg-cafe-pattern bg-cover"></div>
          <div className="w-80 h-80 bg-cafe-gold/15 rounded-full filter blur-3xl animate-pulse"></div>
          
          {/* Animated pin overlay */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-12 h-12 bg-cafe-espresso text-cafe-gold rounded-full flex items-center justify-center shadow-2xl animate-bounce border border-cafe-gold">
              <MapPin className="w-6 h-6" />
            </div>
            <span className="px-3.5 py-1.5 bg-cafe-espresso text-white text-xs font-bold rounded-lg shadow-lg mt-2 tracking-wide border border-cafe-gold/20">
              L'Arôme Cafe
            </span>
          </div>
        </div>

        {/* Location Details Card */}
        <div className="absolute left-4 right-4 sm:left-10 top-1/2 -translate-y-1/2 max-w-sm bg-white/90 dark:bg-cafe-card/90 backdrop-blur-md p-6 rounded-2xl shadow-2xl border border-cafe-gold/30 z-20">
          <h3 className="font-serif text-xl font-bold text-cafe-espresso dark:text-white mb-4">Location Details</h3>
          <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-cafe-gold shrink-0 mt-0.5" />
              <p>452 Luxury Boulevard, Cafe District, New York, NY 10012</p>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-5 h-5 text-cafe-gold shrink-0" />
              <p>+1 (212) 555-8833</p>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-cafe-gold shrink-0" />
              <p>welcome@larome.com</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
