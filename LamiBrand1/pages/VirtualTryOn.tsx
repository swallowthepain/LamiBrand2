import React, { useState, useRef, useEffect } from 'react';
import Button from '../components/Button';
import { Upload, Shirt, ArrowRight, RefreshCw, Download, Share2, Info, ChevronLeft } from 'lucide-react';
import { Product } from '../types';
import { generateVirtualTryOn } from '../services/geminiService';

interface VirtualTryOnProps {
  selectedProduct: Product | null;
  onNavigate: (page: string) => void;
}

const VirtualTryOn: React.FC<VirtualTryOnProps> = ({ selectedProduct, onNavigate }) => {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedProduct) {
        // Logica de redirecionamento se necessário
    }
  }, [selectedProduct]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setUserImage(base64String);
        setResultImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTryOn = async () => {
    if (!userImage || !selectedProduct) return;

    setIsProcessing(true);
    try {
        const productResponse = await fetch(selectedProduct.images[0]);
        const productBlob = await productResponse.blob();
        
        const reader = new FileReader();
        reader.onloadend = async () => {
            const productBase64 = reader.result as string;
            
            const generatedImage = await generateVirtualTryOn(
                userImage, 
                productBase64, 
                selectedProduct.name, 
                selectedProduct.category
            );
            
            setResultImage(generatedImage);
            setIsProcessing(false);
        };
        reader.readAsDataURL(productBlob);
        
    } catch (error) {
        console.error("Erro no provador virtual", error);
        alert("Falha ao processar a imagem. Por favor, tente novamente.");
        setIsProcessing(false);
    }
  };

  if (!selectedProduct) {
    return (
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
            <Shirt className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Nenhum Artigo Selecionado</h2>
            <p className="text-gray-500 mb-6">Por favor, selecione um artigo na loja para iniciar o Provador Virtual.</p>
            <Button onClick={() => onNavigate('shop')}>Ir para a Loja</Button>
        </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
       <button 
        onClick={() => onNavigate('shop')} 
        className="flex items-center text-gray-500 hover:text-black mb-6 transition-colors font-medium text-sm"
       >
        <ChevronLeft className="w-4 h-4 mr-1" /> Voltar à Loja
       </button>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Provador Virtual</h1>
        <p className="text-gray-600">Veja como o artigo "{selectedProduct.name}" lhe fica em segundos.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Step 1: User Photo */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col">
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900 uppercase text-xs tracking-widest">1. A Sua Foto</h3>
                    {userImage && (
                        <button onClick={() => fileInputRef.current?.click()} className="text-xs text-fashion-500 font-bold hover:underline">
                            Alterar
                        </button>
                    )}
                 </div>

                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex-1 border-2 border-dashed rounded-xl min-h-[300px] flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative ${userImage ? 'border-fashion-200 bg-fashion-50' : 'border-gray-200 hover:border-fashion-300 hover:bg-fashion-50/30'}`}
                >
                    {userImage ? (
                        <img src={userImage} alt="Utilizador" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center p-6">
                            <Upload className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                            <p className="font-bold text-fashion-900 text-sm">Carregar Foto de Corpo Inteiro</p>
                            <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-wide">Dica: Utilize boa iluminação e pose neutra</p>
                        </div>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </div>
            </div>
        </div>

        {/* Step 2: Product & Action */}
        <div className="lg:col-span-1 space-y-6 flex flex-col">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1 flex flex-col">
                <h3 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">2. Artigo Selecionado</h3>
                
                <div className="bg-fashion-50 rounded-xl p-4 flex-1 flex items-center justify-center mb-6">
                    <img src={selectedProduct.images[0]} alt={selectedProduct.name} className="max-h-64 object-contain shadow-md rounded-lg" />
                </div>
                
                <div className="text-center mb-6">
                    <h4 className="font-serif font-bold text-fashion-900">{selectedProduct.name}</h4>
                    <p className="text-fashion-500 text-xs font-bold mt-1 uppercase tracking-widest">Mulher • €{selectedProduct.price}</p>
                </div>

                <Button 
                    size="lg" 
                    className="w-full py-4 text-sm font-bold uppercase tracking-widest rounded-none"
                    onClick={handleTryOn}
                    disabled={!userImage || isProcessing}
                    isLoading={isProcessing}
                >
                    {isProcessing ? 'A Processar...' : 'Experimentar Agora'} 
                    {!isProcessing && <ArrowRight className="ml-2 w-4 h-4" />}
                </Button>
             </div>
        </div>

        {/* Step 3: Result */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col">
                <h3 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">3. Resultado</h3>
                
                <div className="flex-1 bg-fashion-900 rounded-xl overflow-hidden relative flex items-center justify-center min-h-[400px]">
                    {resultImage ? (
                        <img src={resultImage} alt="Resultado" className="w-full h-full object-cover" />
                    ) : isProcessing ? (
                        <div className="text-center text-white/80">
                            <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="font-serif italic">A analisar silhueta...</p>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500">
                            <Shirt className="w-12 h-12 mx-auto mb-3 opacity-20 text-white" />
                            <p className="text-fashion-400 text-xs font-bold uppercase tracking-widest">O resultado aparecerá aqui</p>
                        </div>
                    )}
                </div>

                {resultImage && (
                    <div className="mt-4 flex gap-3">
                         <Button variant="secondary" className="flex-1 rounded-none text-xs font-bold uppercase tracking-widest" onClick={() => window.open(resultImage, '_blank')}>
                            <Download className="w-4 h-4 mr-2" /> Guardar
                        </Button>
                    </div>
                )}
            </div>
        </div>

      </div>
      
      <div className="mt-12 bg-fashion-50 border border-fashion-100 rounded-xl p-6 flex flex-col md:flex-row gap-4 items-start shadow-sm">
        <div className="bg-white p-2 rounded-full shadow-sm text-fashion-500">
            <Info size={24} />
        </div>
        <div>
            <h4 className="font-serif font-bold text-fashion-900 mb-1">Garantia de Privacidade</h4>
            <p className="text-fashion-700 text-sm leading-relaxed">
                As suas fotos são processadas em tempo real pela nossa IA e não são armazenadas nos nossos servidores. 
                A análise da forma do corpo acontece instantaneamente para gerar a sobreposição, garantindo que a sua privacidade está protegida.
            </p>
        </div>
      </div>
    </div>
  );
};

export default VirtualTryOn;