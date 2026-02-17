import React from 'react';
import Button from '../components/Button';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HomeProps {
  products: Product[];
  onNavigate: (page: string) => void;
  onAddToCart: (product: Product) => void;
  onTryOn: (product: Product) => void;
}

const Home: React.FC<HomeProps> = ({ products, onNavigate, onAddToCart, onTryOn }) => {
  const activeProducts = products.filter(p => p.status === 'active');
  const featuredProducts = activeProducts.filter(p => p.isNew).slice(0, 3);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full bg-fashion-900 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop"
          alt="LAMI Mulher"
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-fashion-900/90 via-fashion-900/40 to-transparent" />

        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center text-center text-white">
          <span className="text-fashion-300 tracking-[0.2em] text-sm font-bold mb-4 uppercase">Coleção Primavera / Verão 2024</span>
          <h1 className="text-5xl md:text-8xl font-serif font-bold mb-6 tracking-tight leading-none text-fashion-50">
            LAMI <span className="text-fashion-500 italic font-normal">Mulher</span>
          </h1>
          <p className="text-lg md:text-xl text-fashion-100 mb-10 max-w-xl font-light leading-relaxed">
            Descubra uma curadoria exclusiva de essenciais intemporais, definidos por silhuetas elegantes e qualidade premium.
          </p>
          <div className="flex flex-col sm:flex-row gap-5">
            <Button size="lg" className="bg-fashion-500 hover:bg-fashion-400 text-white px-10 border-none rounded-none font-bold uppercase tracking-widest text-xs" onClick={() => onNavigate('shop')}>
              Ver Coleção
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-fashion-900 px-10 rounded-none font-bold uppercase tracking-widest text-xs" onClick={() => onNavigate('ai-studio')}>
              <Sparkles className="mr-2 h-4 w-4 text-fashion-500" />
              AI Studio
            </Button>
          </div>
        </div>
      </section>

      {/* Feature Banner */}
      <section className="bg-fashion-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                <div className="order-2 md:order-1">
                    <span className="text-fashion-500 font-bold tracking-widest text-xs uppercase mb-4 block">Inovação Digital</span>
                    <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-fashion-900 leading-tight">O Seu Estilista AI Pessoal</h2>
                    <p className="text-fashion-700 mb-8 leading-relaxed text-lg font-light">
                        Experimente o futuro da moda com o nosso Estúdio AI potenciado por Gemini.
                        Suba uma foto e diga à nossa IA o que deseja transformar.
                        "Muda o vestido para veludo", "Aplica um cenário de Milão" ou "Adiciona uma mala clássica".
                    </p>
                    <div className="flex items-center text-xs font-bold uppercase tracking-widest text-fashion-900 cursor-pointer hover:text-fashion-500 transition-colors group" onClick={() => onNavigate('ai-studio')}>
                        Experimentar Agora <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                </div>
                <div className="order-1 md:order-2 relative rounded-2xl overflow-hidden h-[400px] md:h-[550px] shadow-2xl">
                    <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1000&auto=format&fit=crop" className="w-full h-full object-cover" alt="Estilista Digital" />
                    <div className="absolute inset-0 bg-fashion-900/10 flex items-center justify-center p-8">
                         <div className="bg-white/95 backdrop-blur-sm px-8 py-5 rounded-full shadow-2xl border border-fashion-100 transform -rotate-1">
                            <span className="font-serif italic text-sm text-fashion-900">"Altera o fundo para uma galeria de arte moderna"</span>
                         </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full bg-white">
        <div className="flex justify-between items-end mb-16">
          <div>
              <h2 className="text-4xl font-serif font-bold text-fashion-900">Novidades</h2>
              <p className="text-fashion-500 mt-2 font-medium">Os últimos looks da estação</p>
          </div>
          <button onClick={() => onNavigate('novidades')} className="text-xs font-bold uppercase tracking-widest border-b-2 border-fashion-100 pb-1 hover:text-fashion-600 hover:border-fashion-600 transition-colors text-fashion-900">
            Ver Todas
          </button>
        </div>

        {featuredProducts.length === 0 ? (
            <div className="py-24 text-center border-2 border-dashed border-fashion-100 rounded-3xl bg-fashion-50/30">
                <p className="text-fashion-400 font-serif italic text-lg">Novas peças exclusivas em preparação...</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-10">
            {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onTryOn={onTryOn} />
            ))}
            </div>
        )}
      </section>
    </div>
  );
};

export default Home;