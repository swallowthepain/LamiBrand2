import React, { useState, useRef } from 'react';
import Button from '../components/Button';
import { Upload, Sparkles, Wand2, Image as ImageIcon, Download, Share2, Info } from 'lucide-react';
import { editImage, generateFashionAdvice } from '../services/geminiService';

const AIStudio: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [stylistAdvice, setStylistAdvice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setSelectedImage(base64String);
        setResultImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage || !prompt.trim()) return;
    setIsProcessing(true);
    setStylistAdvice(null);
    try {
      const editedImageBase64 = await editImage(selectedImage, prompt);
      if (editedImageBase64) setResultImage(editedImageBase64);
      const advice = await generateFashionAdvice(prompt, "O utilizador está a usar um editor de moda IA para modificar um look.");
      setStylistAdvice(advice);
    } catch (error) {
      alert("Ocorreu um erro no processamento. Por favor, verifique a sua ligação.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-fashion-900 mb-4 flex items-center justify-center gap-3">
            <Sparkles className="text-fashion-500" />
            Estúdio de Moda AI
        </h1>
        <p className="text-lg text-fashion-700 max-w-2xl mx-auto font-light">
          Carregue uma foto e deixe a nossa IA Gemini reimaginar o seu look. 
          Experimente "Muda o vestido para cetim vermelho", "Altera o fundo para as ruas de Paris" ou "Aplica um estilo vintage".
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-fashion-100">
                <h3 className="text-sm font-bold uppercase tracking-widest text-fashion-900 mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-fashion-400" />
                    1. Carregar Foto Original
                </h3>
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer transition-all ${selectedImage ? 'border-fashion-200 bg-fashion-50' : 'border-gray-200 hover:border-fashion-300'}`}
                >
                    {selectedImage ? (
                        <div className="relative w-full h-full p-2"><img src={selectedImage} className="w-full h-full object-contain rounded-lg" /></div>
                    ) : (
                        <div className="text-center p-6"><Upload className="mx-auto h-10 w-10 text-gray-300 mb-3" /><p className="text-xs text-fashion-500 font-bold uppercase tracking-widest">Clique para subir ficheiro</p></div>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-fashion-100">
                <h3 className="text-sm font-bold uppercase tracking-widest text-fashion-900 mb-4 flex items-center gap-2"><Wand2 className="w-5 h-5 text-fashion-400" /> 2. Descreva as Alterações</h3>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ex: Muda o casaco para cabedal preto, altera o cenário para um pôr do sol na praia..." className="w-full border border-fashion-100 rounded-lg p-4 focus:ring-1 focus:ring-fashion-500 min-h-[120px] resize-none text-sm outline-none placeholder:text-fashion-200" />
                 <div className="mt-4 flex justify-end">
                    <Button onClick={handleGenerate} disabled={!selectedImage || !prompt || isProcessing} isLoading={isProcessing} className="w-full sm:w-auto rounded-none font-bold uppercase tracking-widest text-xs py-4">Gerar Transformação</Button>
                </div>
            </div>
        </div>

        <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-fashion-900 font-serif">Resultado Final</h3>
            <div className="bg-fashion-50 rounded-2xl border border-fashion-100 h-[600px] flex items-center justify-center overflow-hidden relative shadow-inner">
                {resultImage ? (
                    <img src={resultImage} alt="Gerado" className="w-full h-full object-contain animate-fadeIn" />
                ) : isProcessing ? (
                     <div className="text-center">
                        <div className="w-16 h-16 border-4 border-fashion-100 border-t-fashion-500 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-fashion-500 font-bold uppercase tracking-widest text-[10px]">A aplicar magia IA...</p>
                    </div>
                ) : (
                    <div className="text-center text-fashion-200">
                        <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p className="font-serif italic">A sua criação exclusiva aparecerá aqui</p>
                    </div>
                )}
            </div>
            {resultImage && stylistAdvice && (
                <div className="bg-white border border-fashion-500/20 p-5 rounded-xl shadow-sm">
                    <h4 className="font-serif font-bold text-fashion-900 mb-2 flex items-center text-sm"><Sparkles className="w-4 h-4 mr-2 text-fashion-500" /> Nota do Estilista Digital</h4>
                    <p className="text-sm text-fashion-700 leading-relaxed italic">"{stylistAdvice}"</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AIStudio;