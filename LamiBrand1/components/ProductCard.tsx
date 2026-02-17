
import React, { useState } from 'react';
import { Product } from '../types';
import { Heart, ShoppingBag, Shirt, Bell, Sparkles } from 'lucide-react';
import Button from './Button';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onTryOn?: (product: Product) => void;
  onNavigateToDetail?: (id: string) => void;
  onToggleWishlist?: (id: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onTryOn, onNavigateToDetail, onToggleWishlist }) => {
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [email, setEmail] = useState('');
  const [isNotified, setIsNotified] = useState(false);

  const isOutOfStock = product.stock.every(s => s.quantity === 0);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsNotified(true);
      setTimeout(() => {
        setShowNotifyForm(false);
        setIsNotified(false);
      }, 3000);
    }
  };

  return (
    <div className="group relative flex flex-col bg-white animate-fadeIn">
      <div 
        className="aspect-[3/4] w-full overflow-hidden bg-gray-100 relative cursor-pointer"
        onClick={() => onNavigateToDetail && onNavigateToDetail(product.id)}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-110 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
        />
        
        <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
          {product.isNew && !isOutOfStock && (
            <span className="bg-white px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-black shadow-sm flex items-center gap-1">
              <Sparkles size={10} className="text-fashion-500" /> Novo
            </span>
          )}
          {hasDiscount && !isOutOfStock && (
            <span className="bg-red-500 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
              Promoção
            </span>
          )}
        </div>

        {isOutOfStock && (
           <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-fashion-900/10 backdrop-blur-[2px] z-20">
              <span className="bg-fashion-900 text-white px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap mb-4">
                Indisponível
              </span>
           </div>
        )}

        {onTryOn && !isOutOfStock && (
           <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-20 hidden md:block">
              <Button 
                variant="secondary" 
                size="sm" 
                className="w-full bg-white/90 hover:bg-white text-black shadow-lg rounded-none border-none font-bold uppercase text-[9px] tracking-widest py-3"
                onClick={(e) => {
                    e.stopPropagation();
                    onTryOn(product);
                }}
              >
                <Shirt className="w-3 h-3 mr-2" /> Provador Virtual
              </Button>
           </div>
        )}
      </div>

      <div className="flex flex-col flex-1 pt-4">
        <h3 
          className="text-sm font-medium text-fashion-900 font-serif cursor-pointer hover:text-fashion-500 transition-colors"
          onClick={() => onNavigateToDetail && onNavigateToDetail(product.id)}
        >
          <span className="block truncate">{product.name}</span>
        </h3>
        <p className="mt-1 text-[10px] text-fashion-400 uppercase tracking-widest">{product.subCategory}</p>
        
        <div className="mt-3 flex flex-1 flex-col justify-end">
          <div className="flex justify-between items-center">
             <div className="flex flex-col">
                <p className="text-sm font-bold text-fashion-900">
                  €{product.price.toFixed(2)}
                </p>
                {hasDiscount && (
                   <p className="text-[10px] text-red-400 line-through font-medium">
                      €{product.originalPrice?.toFixed(2)}
                   </p>
                )}
             </div>
             <div className="flex gap-2">
                <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(product);
                    }} 
                    className="!p-2 hover:bg-fashion-50 rounded-full" 
                    disabled={isOutOfStock}
                >
                    <ShoppingBag size={18} />
                </Button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
