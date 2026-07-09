import React from 'react';
import { Coffee, Instagram, Facebook, Twitter, MapPin, Phone, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer id="contact" className="bg-cafe-espresso text-cafe-cream/80 pt-16 pb-8 border-t border-cafe-gold/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand Information */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-cafe-gold rounded-lg">
              <Coffee className="w-5 h-5 text-cafe-espresso" />
            </div>
            <span className="font-serif text-xl font-bold tracking-wide text-white">
              L'Arôme
            </span>
          </div>
          <p className="text-sm leading-relaxed">
            Crafting premium dining experiences, organic custom roasts, and exquisite pastries. Savor the art of coffee.
          </p>
          <div className="flex space-x-4 pt-2">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors duration-200">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors duration-200">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors duration-200">
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/menu" className="hover:text-white transition-colors duration-200">Our Digital Menu</Link>
            </li>
            <li>
              <a href="#reserve" className="hover:text-white transition-colors duration-200">Reserve a Table</a>
            </li>
            <li>
              <a href="#about" className="hover:text-white transition-colors duration-200">Our Story</a>
            </li>
            <li>
              <Link to="/admin/login" className="hover:text-white transition-colors duration-200">Staff Portal</Link>
            </li>
          </ul>
        </div>

        {/* Operating Hours */}
        <div>
          <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Store Hours</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span>Monday - Friday</span>
              <span className="text-white font-semibold">7:00 AM - 10:00 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Saturday</span>
              <span className="text-white font-semibold">8:00 AM - 11:00 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Sunday</span>
              <span className="text-white font-semibold">8:00 AM - 11:00 PM</span>
            </li>
            <li className="pt-2 text-xs text-cafe-gold font-semibold">
              *Kitchen closes 30 mins before closing
            </li>
          </ul>
        </div>

        {/* Contact info */}
        <div className="space-y-3 text-sm">
          <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4">Get in Touch</h4>
          <div className="flex items-start space-x-2">
            <MapPin className="w-4 h-4 text-cafe-gold mt-0.5 shrink-0" />
            <span>452 Luxury Boulevard, Cafe District, NY 10012</span>
          </div>
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-cafe-gold shrink-0" />
            <span>+1 (212) 555-8833</span>
          </div>
          <div className="flex items-center space-x-2">
            <Mail className="w-4 h-4 text-cafe-gold shrink-0" />
            <span>reservations@larome.com</span>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-cafe-gold/10 text-center text-xs">
        <p>© {new Date().getFullYear()} L'Arôme Coffee House. All Rights Reserved. Crafted with love & premium code.</p>
      </div>
    </footer>
  );
}
