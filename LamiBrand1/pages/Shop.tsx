
import React, { useState, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import { Product, ProductSubCategory } from '../types';

interface ShopProps {
  title: string;
  products: Product[];
  filter: 'all' | 'new';
  onAddToCart: (product: Product) => void;
  onTryOn: (product: Product) => void;
  onNavigateToDetail?: (id: string) => void;
}

const Shop: React.FC<ShopProps> = ({ title, products, filter, onAddToCart, onTryOn, onNavigateToDetail }) => {
  const [activeSubFilter, setActiveSubFilter] = useState<ProductSubCategory | 'Todos'>('Todos');

  const filteredProducts = useMemo(() => {
    let base = products.filter(p => p.status === 'active');
    if (filter === 'new') base = base.filter(p => p.isNew);
    if (activeSubFilter === 'Todos') return base;
    return base.filter(p => p.subCategory === activeSubFilter);
  }, [products, filter, activeSubFilter]);

  const subCategories: (ProductSubCategory | 'Todos')[] = ['Todos', 'Casaco', 'Calças', 'Camisola', 'Vestido', 'Saia', 'T-shirt'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      <div className="flex flex-col mb-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-fashion-900 mb-2">{title}</h1>
            <p className="text-fashion-500 font-medium italic">Peças exclusivas desenhadas para elevar o seu estilo.</p>
          </div>
          <p className="text-[10px] font-bold text-fashion-400 uppercase tracking-widest mt-4 md:mt-0">
            {filteredProducts.length} Artigos Encontrados
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 hide-scrollbar border-b border-fashion-50">
          {subCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveSubFilter(cat)}
              className={`px-6 py-2 text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border-b-2 ${
                activeSubFilter === cat ? 'border-fashion-500 text-fashion-900 bg-fashion-50/50' : 'border-transparent text-fashion-400 hover:text-fashion-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-40 bg-fashion-50 rounded-3xl border border-fashion-100">
            <p className="text-fashion-400 text-lg font-serif italic mb-4">Ainda não foram encontrados artigos nesta secção.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-16 gap-x-8">
            {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAddToCart={onAddToCart} 
                  onTryOn={onTryOn} 
                  onNavigateToDetail={(id) => onNavigateToDetail && onNavigateToDetail(id)}
                />
            ))}
        </div>
      )}
    </div>
  );
};

export default Shop;
