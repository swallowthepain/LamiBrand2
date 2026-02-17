

import React, { useState } from 'react';
import { ShoppingBag, Search, Menu, X, User, Sparkles, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onNavigate: (page: string) => void;
  currentPage: string;
  isAdmin: boolean;
  onToggleAdmin: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ cartCount, onNavigate, currentPage, isAdmin, onToggleAdmin }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Novidades', page: 'novidades' },
    { name: 'Mulher', page: 'shop' },
    { name: 'AI Studio', page: 'ai-studio', icon: <Sparkles className="w-4 h-4 mr-1 text-fashion-500" /> },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-fashion-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-fashion-600 hover:text-fashion-900"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          <div className="flex-shrink-0 flex items-center cursor-pointer group" onClick={() => onNavigate('home')}>
             <div className="flex flex-col items-center">
                <span className="font-serif text-4xl leading-none font-normal tracking-tighter text-fashion-700" style={{ transform: 'scaleY(1.2)' }}>
                    LAMI
                </span>
                <span className="font-serif text-base text-fashion-500 italic -mt-1 transform translate-x-4 font-light">
                    Brand
                </span>
             </div>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => onNavigate(link.page)}
                className={`text-sm font-medium transition-colors flex items-center tracking-wide ${
                  currentPage === link.page ? 'text-fashion-900 border-b-2 border-fashion-500' : 'text-fashion-500 hover:text-fashion-700'
                }`}
              >
                {link.icon}
                {link.name}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <button onClick={onToggleAdmin} className={`p-2 transition-colors ${isAdmin ? 'text-fashion-500' : 'text-fashion-300 hover:text-fashion-600'}`} title="Painel de Administração">
                <LayoutDashboard size={20} />
            </button>
            <button className="p-2 text-fashion-600 hover:text-fashion-900 transition-colors">
              <Search size={20} />
            </button>
            <button
                onClick={() => onNavigate('cart')}
                className="p-2 text-fashion-600 hover:text-fashion-900 transition-colors relative"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-fashion-900 rounded-full min-w-[18px]">
                  {cartCount}
                </span>
              )}
            </button>
            <button className="hidden sm:block p-2 text-fashion-600 hover:text-fashion-900 transition-colors">
              <User size={20} />
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-fashion-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => {
                  onNavigate(link.page);
                  setIsMenuOpen(false);
                }}
                className="block px-3 py-2 text-base font-medium text-fashion-600 hover:text-fashion-900 hover:bg-fashion-50 w-full text-left flex items-center"
              >
                 {link.icon}
                {link.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

// Fix: Adding default export for Navbar component to resolve import error in App.tsx
export default Navbar;
