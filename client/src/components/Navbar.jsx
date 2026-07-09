import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { ShoppingBag, Moon, Sun, Globe, User, LogOut, Menu, X, Coffee } from 'lucide-react';

export default function Navbar() {
  const { cart, tableNumber, user, logoutUser, theme, toggleTheme, lang, toggleLang, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);
  const [loyaltyPhone, setLoyaltyPhone] = useState('');
  const [loyaltyName, setLoyaltyName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      // Wait for navigation and scroll
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLoyaltySubmit = async (e) => {
    e.preventDefault();
    if (!loyaltyPhone) return;
    const { registerOrGetCustomer } = useApp();
    await registerOrGetCustomer(loyaltyName, loyaltyPhone);
    setShowLoyaltyModal(false);
    setLoyaltyName('');
    setLoyaltyPhone('');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full transition-colors duration-300 bg-white/80 dark:bg-cafe-dark/80 backdrop-blur-md border-b border-cafe-gold/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="p-2 bg-cafe-espresso rounded-xl group-hover:bg-cafe-gold transition-colors duration-300">
                <Coffee className="w-6 h-6 text-cafe-cream" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-wide text-cafe-espresso dark:text-cafe-cream">
                L'Arôme
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="font-medium hover:text-cafe-gold transition-colors duration-200">
                Home
              </Link>
              <Link to="/menu" className="font-medium hover:text-cafe-gold transition-colors duration-200">
                {t('viewMenu')}
              </Link>
              <button 
                onClick={() => handleNavClick('reserve')}
                className="font-medium hover:text-cafe-gold transition-colors duration-200 bg-transparent border-0 cursor-pointer"
              >
                {t('reservation')}
              </button>
              <button 
                onClick={() => handleNavClick('contact')}
                className="font-medium hover:text-cafe-gold transition-colors duration-200 bg-transparent border-0 cursor-pointer"
              >
                Contact
              </button>
              {location.pathname !== '/admin/dashboard' && (
                <Link to="/admin/login" className="text-sm font-semibold text-gray-500 hover:text-cafe-gold transition-colors duration-200">
                  Staff
                </Link>
              )}
            </nav>

            {/* Utility Actions */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Table Indicator */}
              {tableNumber && (
                <div className="px-3 py-1 bg-cafe-gold/10 border border-cafe-gold text-cafe-gold rounded-full text-xs font-semibold animate-pulse-gold">
                  {t('tableDetected')}: {tableNumber}
                </div>
              )}

              {/* Language Selector */}
              <button
                onClick={toggleLang}
                className="p-2 hover:bg-cafe-beige dark:hover:bg-cafe-card rounded-lg transition-colors duration-200"
                title="Change Language"
              >
                <Globe className="w-5 h-5 text-cafe-espresso dark:text-cafe-cream" />
              </button>

              {/* Dark Mode */}
              <button
                onClick={toggleTheme}
                className="p-2 hover:bg-cafe-beige dark:hover:bg-cafe-card rounded-lg transition-colors duration-200"
                title="Toggle Theme"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-amber-400" />
                ) : (
                  <Moon className="w-5 h-5 text-cafe-espresso" />
                )}
              </button>

              {/* Loyalty User Profile */}
              {user ? (
                <div className="flex items-center space-x-2 bg-cafe-beige dark:bg-cafe-card px-3 py-1.5 rounded-xl border border-cafe-gold/20">
                  <div className="w-8 h-8 rounded-full bg-cafe-espresso text-cafe-cream flex items-center justify-center font-bold text-xs uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left leading-none pr-1">
                    <p className="text-xs text-gray-500 font-semibold">{t('welcome')}</p>
                    <p className="text-sm font-bold text-cafe-espresso dark:text-cafe-cream max-w-[90px] truncate">{user.name}</p>
                  </div>
                  <button
                    onClick={logoutUser}
                    className="p-1 hover:text-red-500 text-gray-400 transition-colors duration-200"
                    title={t('logout')}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLoyaltyModal(true)}
                  className="p-2 hover:bg-cafe-beige dark:hover:bg-cafe-card rounded-lg transition-colors duration-200 flex items-center gap-1.5 text-sm font-medium"
                >
                  <User className="w-5 h-5 text-cafe-espresso dark:text-cafe-cream" />
                  <span>Join Club</span>
                </button>
              )}

              {/* Cart Bag */}
              <Link
                to="/menu?tab=cart"
                className="relative p-2.5 bg-cafe-espresso dark:bg-cafe-gold text-cafe-cream dark:text-cafe-espresso hover:scale-105 transition-transform duration-200 rounded-xl flex items-center"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center border border-white">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile Menu Icon */}
            <div className="flex md:hidden items-center space-x-3">
              {tableNumber && (
                <span className="px-2 py-0.5 bg-cafe-gold/10 border border-cafe-gold text-cafe-gold rounded-full text-[10px] font-bold">
                  T-{tableNumber}
                </span>
              )}

              {/* Mobile Cart */}
              <Link to="/menu?tab=cart" className="relative p-2 text-cafe-espresso dark:text-cafe-cream">
                <ShoppingBag className="w-6 h-6" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white font-bold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="p-1.5 text-cafe-espresso dark:text-cafe-cream hover:bg-cafe-beige dark:hover:bg-cafe-card rounded-lg"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-cafe-gold/10 bg-white dark:bg-cafe-dark px-4 pt-2 pb-6 space-y-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-base font-semibold hover:text-cafe-gold"
            >
              Home
            </Link>
            <Link
              to="/menu"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-base font-semibold hover:text-cafe-gold"
            >
              {t('viewMenu')}
            </Link>
            <button
              onClick={() => handleNavClick('reserve')}
              className="block w-full text-left py-2 text-base font-semibold hover:text-cafe-gold bg-transparent border-0"
            >
              {t('reservation')}
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className="block w-full text-left py-2 text-base font-semibold hover:text-cafe-gold bg-transparent border-0"
            >
              Contact
            </button>
            <Link
              to="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-base font-semibold text-gray-500 hover:text-cafe-gold"
            >
              Staff Dashboard
            </Link>

            <div className="border-t border-cafe-gold/10 pt-4 flex items-center justify-between">
              <span className="text-sm font-semibold">Preferences</span>
              <div className="flex items-center space-x-3">
                <button
                  onClick={toggleLang}
                  className="p-2 bg-cafe-beige dark:bg-cafe-card rounded-lg"
                >
                  <Globe className="w-5 h-5" />
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-2 bg-cafe-beige dark:bg-cafe-card rounded-lg"
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {user ? (
              <div className="border-t border-cafe-gold/10 pt-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">{t('welcome')}</p>
                  <p className="font-bold text-cafe-espresso dark:text-cafe-cream">{user.name}</p>
                  <p className="text-xs text-cafe-gold font-semibold">{user.points} pts</p>
                </div>
                <button
                  onClick={() => {
                    logoutUser();
                    setMobileOpen(false);
                  }}
                  className="p-2 text-red-500 flex items-center space-x-1"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-semibold">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setShowLoyaltyModal(true);
                }}
                className="w-full mt-4 py-2.5 bg-cafe-espresso dark:bg-cafe-gold text-cafe-cream dark:text-cafe-espresso rounded-xl font-bold"
              >
                Join Loyalty Club
              </button>
            )}
          </div>
        )}
      </header>

      {/* Loyalty Modal */}
      {showLoyaltyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-cafe-cream dark:bg-cafe-card border border-cafe-gold/30 rounded-2xl p-6 shadow-2xl">
            <button
              onClick={() => setShowLoyaltyModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-cafe-espresso dark:hover:text-cafe-cream"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-cafe-gold/10 text-cafe-gold rounded-full flex items-center justify-center mx-auto mb-3">
                <User className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-cafe-espresso dark:text-cafe-cream">
                {t('loginRegister')}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Earn 1 point per $1 spent! Redeem points for free coffee.
              </p>
            </div>

            <form onSubmit={handleLoyaltySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 dark:text-gray-400 mb-1">
                  {t('name')}
                </label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Emily Smith"
                  value={loyaltyName}
                  onChange={(e) => setLoyaltyName(e.target.value)}
                  className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 dark:text-gray-400 mb-1">
                  {t('phone')}
                </label>
                <input
                  type="tel"
                  required
                  placeholder="E.g. +1 555-0199"
                  value={loyaltyPhone}
                  onChange={(e) => setLoyaltyPhone(e.target.value)}
                  className="w-full bg-white dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-cafe-espresso text-cafe-cream hover:bg-cafe-espresso-dark font-bold rounded-xl transition-all duration-300"
              >
                Join & Continue
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
