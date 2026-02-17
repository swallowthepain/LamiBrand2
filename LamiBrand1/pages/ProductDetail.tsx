
import React, { useState, useMemo } from 'react';
import { Product, CartItem } from '../types';
import { ShoppingBag, Shirt, Heart, ChevronLeft, ShieldCheck, Truck, RefreshCw, Star, ArrowRight, Sparkles } from 'lucide-react';
import Button from '../components/Button';

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
  onAddToCart: (product: Product, size: string) => void;
  onTryOn: (product: Product) => void;
  onNavigate: (page: string, productId?: string) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, relatedProducts, onAddToCart, onTryOn, onNavigate }) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [mainImage, setMainImage] = useState(product.images[0]);
  const [isAdding, setIsAdding] = useState(false);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const isOutOfStock = product.stock.every(s => s.quantity === 0);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Por favor, selecione um tamanho antes de adicionar ao cesto.");
      return;
    }
    setIsAdding(true);
    setTimeout(() => {
      onAddToCart(product, selectedSize);
      setIsAdding(false);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      {/* Breadcrumbs / Back */}
      <button 
        onClick={() => onNavigate('shop')}
        className="flex items-center text-fashion-400 hover:text-fashion-900 mb-8 transition-colors text-xs font-bold uppercase tracking-widest"
      >
        <ChevronLeft size={16} className="mr-1" /> Voltar à Coleção
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        
        {/* Left: Gallery */}
        <div className="lg:col-span-7 flex flex-col md:flex-row-reverse gap-4">
          <div className="flex-1 aspect-[3/4] bg-fashion-50 rounded-2xl overflow-hidden shadow-inner">
            <img src={mainImage} alt={product.name} className="w-full h-full object-cover animate-fadeIn" />
          </div>
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
            {product.images.map((img, idx) => (
              <button 
                key={idx}
                onClick={() => setMainImage(img)}
                className={`w-20 h-28 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${mainImage === img ? 'border-fashion-500 shadow-md scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={img} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Info */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[10px] font-bold text-fashion-400 uppercase tracking-[0.2em]">{product.subCategory}</span>
              {product.isNew && (
                <span className="flex items-center gap-1 bg-fashion-500 text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest">
                  <Sparkles size={10} /> Novo
                </span>
              )}
            </div>
            <h1 className="text-4xl font-serif font-bold text-fashion-900 leading-tight mb-4">{product.name}</h1>
            
            <div className="flex items-baseline gap-4">
              <span className="text-3xl font-serif font-bold text-fashion-900">€{product.price.toFixed(2)}</span>
              {hasDiscount && (
                <span className="text-lg text-red-400 line-through font-medium">€{product.originalPrice?.toFixed(2)}</span>
              )}
            </div>
          </div>

          <div className="prose prose-sm text-fashion-600">
            <p className="leading-relaxed font-light text-base">
              {product.description || "Esta peça exclusiva da LAMI Brand reflete o compromisso com a elegância contemporânea. Desenhada em Portugal com tecidos premium para um conforto e estilo inigualáveis."}
            </p>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-xs font-bold text-fashion-900 uppercase tracking-widest">Tamanho</label>
              <button className="text-[10px] font-bold text-fashion-400 underline uppercase tracking-widest">Guia de Tamanhos</button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {product.stock.map((s) => (
                <button
                  key={s.size}
                  disabled={s.quantity === 0}
                  onClick={() => setSelectedSize(s.size)}
                  className={`py-3 text-xs font-bold uppercase tracking-widest transition-all border ${
                    selectedSize === s.size 
                      ? 'bg-fashion-900 text-white border-fashion-900 shadow-lg' 
                      : s.quantity === 0 
                        ? 'opacity-20 bg-gray-50 border-gray-200 cursor-not-allowed'
                        : 'bg-white text-fashion-600 border-fashion-100 hover:border-fashion-500'
                  }`}
                >
                  {s.size}
                </button>
              ))}
            </div>
            {isOutOfStock && <p className="mt-3 text-[10px] font-bold text-red-500 uppercase">Esgotado temporariamente</p>}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-4 pt-4">
            <div className="flex gap-4">
              <Button 
                size="lg" 
                className="flex-1 rounded-none py-6 font-bold uppercase tracking-[0.2em] text-sm"
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAdding}
                isLoading={isAdding}
              >
                <ShoppingBag className="w-4 h-4 mr-2" /> Adicionar ao Cesto
              </Button>
              <button className="p-4 border border-fashion-100 hover:bg-fashion-50 transition-colors">
                <Heart size={24} className="text-fashion-400" />
              </button>
            </div>

            <Button 
              variant="outline" 
              size="lg" 
              className="w-full rounded-none py-6 border-fashion-900 text-fashion-900 font-bold uppercase tracking-[0.2em] text-sm hover:bg-fashion-900 hover:text-white"
              onClick={() => onTryOn(product)}
              disabled={isOutOfStock}
            >
              <Shirt className="w-4 h-4 mr-2" /> Experimentar IA
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-fashion-50">
            <div className="flex items-center gap-3">
              <Truck size={20} className="text-fashion-500" />
              <div className="flex flex-col"><span className="text-[10px] font-bold text-fashion-900 uppercase">Envio Grátis</span><span className="text-[9px] text-fashion-400 uppercase">Em compras +€150</span></div>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCw size={20} className="text-fashion-500" />
              <div className="flex flex-col"><span className="text-[10px] font-bold text-fashion-900 uppercase">Devolução</span><span className="text-[9px] text-fashion-400 uppercase">Período de 14 dias</span></div>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-fashion-500" />
              <div className="flex flex-col"><span className="text-[10px] font-bold text-fashion-900 uppercase">Seguro</span><span className="text-[9px] text-fashion-400 uppercase">Pagamentos Protegidos</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-32">
          <div className="flex justify-between items-end mb-12 border-b border-fashion-50 pb-6">
            <h2 className="text-3xl font-serif font-bold text-fashion-900">Poderá também gostar</h2>
            <button onClick={() => onNavigate('shop')} className="text-xs font-bold uppercase tracking-widest text-fashion-500 hover:text-fashion-900">Ver Coleção Completa</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map(rp => (
              <div key={rp.id} onClick={() => onNavigate('product-detail', rp.id)} className="cursor-pointer group">
                <div className="aspect-[3/4] bg-fashion-50 overflow-hidden mb-4 rounded-xl">
                  <img src={rp.images[0]} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
                <h4 className="font-serif font-bold text-fashion-900 truncate">{rp.name}</h4>
                <p className="text-sm text-fashion-600 font-bold mt-1">€{rp.price.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
