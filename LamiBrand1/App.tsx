
import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Shop from './pages/Shop';
import AIStudio from './pages/AIStudio';
import VirtualTryOn from './pages/VirtualTryOn';
import AdminDashboard from './pages/AdminDashboard';
import CartPage from './pages/CartPage';
import ProductDetail from './pages/ProductDetail';
import { MOCK_SALES_DATA } from './constants';
import { Product, CartItem, Order } from './types';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);

  useEffect(() => {
    const storedProducts = storageService.getProducts();
    const storedOrders = storageService.getOrders();
    setProducts(storedProducts);
    setOrders(storedOrders);
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      storageService.saveProducts(products);
    }
  }, [products]);

  const handleNavigate = (page: string, productId?: string) => {
    setCurrentPage(page);
    if (productId) setSelectedProductId(productId);
    else setSelectedProductId(null);
    setIsAdminMode(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, size?: string) => {
    setCart(prevCart => {
      const availableStock = product.stock.find(s => s.quantity > 0);
      const defaultSize = size || availableStock?.size || product.sizes[0];
      const defaultColor = product.colors[0];
      const cartId = `${product.id}-${defaultSize}-${defaultColor}`;
      
      const existingItem = prevCart.find(item => item.cartId === cartId);
      if (existingItem) {
        return prevCart.map(item => item.cartId === cartId ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prevCart, { ...product, cartId, selectedSize: defaultSize, selectedColor: defaultColor, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (cartId: string, delta: number) => {
    setCart(prevCart => prevCart.map(item => item.cartId === cartId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const handleRemoveItem = (cartId: string) => setCart(prevCart => prevCart.filter(item => item.cartId !== cartId));
  const handleClearCart = () => setCart([]);

  const handleOrderComplete = (newOrder: Order) => {
    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    storageService.saveOrders(updatedOrders);
    setProducts(currentProducts => {
      const updated = currentProducts.map(p => {
        const itemsBought = newOrder.items.filter(item => item.id === p.id);
        if (itemsBought.length === 0) return p;
        const updatedStock = p.stock.map(s => {
          const buyInstance = itemsBought.find(item => item.selectedSize === s.size);
          if (buyInstance) return { ...s, quantity: Math.max(0, s.quantity - buyInstance.quantity) };
          return s;
        });
        return { ...p, stock: updatedStock };
      });
      storageService.saveProducts(updated);
      return updated;
    });
  };

  const handleAddProduct = (p: Product) => {
    setProducts(prev => [...prev, p]);
  };

  const handleUpdateProduct = (p: Product) => {
    setProducts(prev => prev.map(x => x.id === p.id ? p : x));
  };

  const handleDeleteProduct = (id: string) => {
    if(window.confirm('Eliminar permanentemente?')) {
        setProducts(prev => prev.filter(x => x.id !== id));
    }
  };

  const handleTryOn = (product: Product) => {
    setTryOnProduct(product);
    handleNavigate('virtual-try-on');
  };

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === selectedProductId), 
    [products, selectedProductId]
  );

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter(p => p.id !== selectedProduct.id && p.subCategory === selectedProduct.subCategory && p.status === 'active')
      .slice(0, 4);
  }, [products, selectedProduct]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar 
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)} 
        onNavigate={handleNavigate} 
        currentPage={currentPage} 
        isAdmin={isAdminMode} 
        onToggleAdmin={() => setIsAdminMode(!isAdminMode)} 
      />
      
      <main className="flex-grow">
        {isAdminMode ? (
          <AdminDashboard 
            products={products} 
            salesData={MOCK_SALES_DATA} 
            orders={orders} 
            onAddProduct={handleAddProduct} 
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        ) : (
          <>
            {currentPage === 'home' && <Home products={products} onNavigate={handleNavigate} onAddToCart={handleAddToCart} onTryOn={handleTryOn} />}
            {currentPage === 'shop' && <Shop title="Coleção Mulher" products={products} filter="all" onAddToCart={handleAddToCart} onTryOn={handleTryOn} />}
            {currentPage === 'novidades' && <Shop title="Novidades" products={products} filter="new" onAddToCart={handleAddToCart} onTryOn={handleTryOn} />}
            {currentPage === 'ai-studio' && <AIStudio />}
            {currentPage === 'virtual-try-on' && <VirtualTryOn selectedProduct={tryOnProduct} onNavigate={handleNavigate} />}
            {currentPage === 'product-detail' && selectedProduct && (
              <ProductDetail 
                product={selectedProduct} 
                relatedProducts={relatedProducts}
                onAddToCart={handleAddToCart}
                onTryOn={handleTryOn}
                onNavigate={handleNavigate}
              />
            )}
            {currentPage === 'cart' && (
              <CartPage cart={cart} onUpdateQuantity={handleUpdateQuantity} onRemoveItem={handleRemoveItem} onNavigate={handleNavigate} onClearCart={handleClearCart} onOrderComplete={handleOrderComplete} />
            )}
          </>
        )}
      </main>

      <footer className="bg-fashion-900 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
              <div>
                  <div className="flex flex-col items-center md:items-start mb-4">
                      <span className="font-serif text-3xl leading-none tracking-tighter text-white" style={{ transform: 'scaleY(1.2)' }}>LAMI</span>
                      <span className="font-serif text-sm text-fashion-400 italic font-light ml-8 -mt-1">Brand</span>
                  </div>
                  <p className="text-fashion-200 text-sm leading-relaxed">Redefinindo a moda com elegância intemporal e tecnologia de ponta em Portugal.</p>
              </div>
              <div>
                  <h3 className="font-serif text-lg text-fashion-100 mb-6 font-bold">Loja</h3>
                  <ul className="space-y-3 text-sm text-fashion-300">
                      <li onClick={() => handleNavigate('novidades')} className="hover:text-white cursor-pointer transition-colors uppercase tracking-widest text-[10px] font-bold">Novidades</li>
                      <li onClick={() => handleNavigate('shop')} className="hover:text-white cursor-pointer transition-colors uppercase tracking-widest text-[10px] font-bold">Mulher</li>
                  </ul>
              </div>
              <div>
                  <h3 className="font-serif text-lg text-fashion-100 mb-6 font-bold">Suporte</h3>
                  <ul className="space-y-3 text-sm text-fashion-300">
                      <li className="hover:text-white cursor-pointer transition-colors uppercase tracking-widest text-[10px] font-bold">Contactos</li>
                      <li className="hover:text-white cursor-pointer transition-colors uppercase tracking-widest text-[10px] font-bold">Envios e Devoluções</li>
                  </ul>
              </div>
              <div>
                  <h3 className="font-serif text-lg text-fashion-100 mb-6 font-bold">Newsletter</h3>
                  <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); alert('Subscrito!'); }}>
                      <input type="email" required placeholder="O seu e-mail" className="bg-fashion-800 border border-fashion-700 text-white px-4 py-3 text-sm w-full outline-none focus:border-fashion-500 rounded-none" />
                      <button type="submit" className="bg-fashion-500 text-white px-4 py-3 text-[10px] font-bold tracking-[0.2em] uppercase hover:bg-white hover:text-fashion-900 transition-colors">SUBSCREVER</button>
                  </form>
              </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-fashion-800 text-center text-[10px] font-bold uppercase tracking-widest text-fashion-400">
              &copy; {new Date().getFullYear()} LAMI Brand. Pagamentos seguros via Gateway Eupago.
          </div>
      </footer>
    </div>
  );
};

export default App;
