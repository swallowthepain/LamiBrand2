import React, { useState, useMemo } from 'react';
import { Trash2, Plus, Minus, ChevronRight, CreditCard, Truck, ClipboardList, CheckCircle2, ChevronLeft, ShoppingBag, Smartphone, Landmark, Loader2, Copy, Download, Info, ShieldCheck, Lock } from 'lucide-react';
import { CartItem, ShippingInfo, PaymentMethod, EupagoDetails } from '../types';
import { eupagoService } from '../services/eupagoService';
import Button from '../components/Button';

interface CartPageProps {
  cart: CartItem[];
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onNavigate: (page: string) => void;
  onClearCart: () => void;
  onOrderComplete: (order: any) => void;
}

type CheckoutStep = 'cart' | 'shipping' | 'payment' | 'processing' | 'review' | 'confirmation';

const CartPage: React.FC<CartPageProps> = ({ cart, onUpdateQuantity, onRemoveItem, onNavigate, onClearCart, onOrderComplete }) => {
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('mbway');
  const [mbWayPhone, setMbWayPhone] = useState('');
  
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
  const [isPaying, setIsPaying] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<EupagoDetails | null>(null);
  
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    fullName: '', address: '', postalCode: '', city: '', country: 'Portugal', phone: '', instructions: '', shippingMethod: 'standard',
  });

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const shippingCost = shippingInfo.shippingMethod === 'express' ? 25 : 0;
  const total = subtotal + shippingCost;
  const finalTotal = total - (subtotal > 200 ? 20 : 0);

  const handleNextStep = async () => {
    if (step === 'cart') setStep('shipping');
    else if (step === 'shipping') setStep('payment');
    else if (step === 'payment') {
      if (selectedMethod === 'mbway' && (!mbWayPhone || mbWayPhone.length < 9)) {
        alert("Por favor, introduza um número de telemóvel MB Way válido.");
        return;
      }
      setStep('processing');
      setIsPaying(true);
      try {
        const details = await eupagoService.initiatePayment(selectedMethod, finalTotal, mbWayPhone);
        setPaymentDetails(details);
        if (selectedMethod === 'mbway') {
          const confirmed = await eupagoService.simulateMBWayConfirmation(details.requestId);
          if (confirmed) { setStep('confirmation'); finalizeOrder(details, 'paid'); }
        } else if (selectedMethod === 'card') {
          await new Promise(r => setTimeout(r, 2000));
          setStep('confirmation'); finalizeOrder(details, 'paid');
        } else { setStep('review'); }
      } catch (e) { alert("Erro no gateway de pagamento. Tente novamente."); setStep('payment'); }
      finally { setIsPaying(false); }
    } else if (step === 'review') { setStep('confirmation'); finalizeOrder(paymentDetails!, 'pending'); }
  };

  const finalizeOrder = (details: EupagoDetails, status: 'paid' | 'pending') => {
    const newOrder = { id: `LAMI-${Date.now()}`, items: [...cart], shipping: { ...shippingInfo }, payment: { ...details, status: status }, subtotal, shippingCost, total: finalTotal, date: new Date().toISOString(), status: status === 'paid' ? 'paid' as const : 'pending_payment' as const };
    onOrderComplete(newOrder); onClearCart();
  };

  const handlePrevStep = () => {
    if (step === 'shipping') setStep('cart');
    else if (step === 'payment') setStep('shipping');
    else if (step === 'review') setStep('payment');
  };

  if (cart.length === 0 && step !== 'confirmation') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-40 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-fashion-200 mb-4" />
        <h2 className="text-2xl font-serif font-bold text-fashion-900 mb-2">O seu cesto está vazio</h2>
        <p className="text-fashion-500 mb-8">Parece que ainda não adicionou nenhum artigo exclusivo.</p>
        <Button onClick={() => onNavigate('shop')} className="rounded-none">Ir para a Loja</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      {!['confirmation', 'processing'].includes(step) && (
        <div className="mb-12">
          <div className="flex items-center justify-center max-w-3xl mx-auto">
            {[
              { id: 'cart', label: 'Cesto', icon: ShoppingBag },
              { id: 'shipping', label: 'Envio', icon: Truck },
              { id: 'payment', label: 'Pagamento', icon: CreditCard },
              { id: 'review', label: 'Resumo', icon: ClipboardList },
            ].map((s, idx, arr) => {
              const isActive = step === s.id;
              const isPast = arr.findIndex(x => x.id === step) > idx;
              return (
                <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center relative">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-fashion-500 text-white shadow-lg scale-110' : isPast ? 'bg-fashion-900 text-white' : 'bg-fashion-100 text-fashion-400'}`}>
                      {isPast ? <CheckCircle2 size={20} /> : <s.icon size={20} />}
                    </div>
                    <span className={`absolute -bottom-6 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${isActive ? 'text-fashion-900' : 'text-fashion-400'}`}>{s.label}</span>
                  </div>
                  {idx < arr.length - 1 && <div className={`flex-1 h-0.5 mx-4 ${isPast ? 'bg-fashion-900' : 'bg-fashion-100'}`} />}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-16">
        <div className="lg:col-span-8">
          {step === 'cart' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-serif font-bold text-fashion-900 mb-6">O Seu Pedido</h2>
              {cart.map((item) => (
                <div key={item.cartId} className="flex gap-6 bg-white p-4 rounded-xl border border-fashion-100 shadow-sm animate-fadeIn">
                  <div className="w-24 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-fashion-50"><img src={item.images[0]} className="w-full h-full object-cover" /></div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-fashion-900">{item.name}</h3>
                        <button onClick={() => onRemoveItem(item.cartId)} className="text-fashion-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                      </div>
                      <p className="text-xs text-fashion-500 mt-1 uppercase tracking-wider">Mulher • Tam: {item.selectedSize}</p>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <div className="flex items-center border border-fashion-200 rounded-lg overflow-hidden">
                        <button onClick={() => onUpdateQuantity(item.cartId, -1)} className="p-1.5 hover:bg-fashion-50 text-fashion-600 disabled:opacity-30" disabled={item.quantity <= 1}><Minus size={14} /></button>
                        <span className="px-4 py-1 text-sm font-bold text-fashion-900 border-x border-fashion-200 min-w-[40px] text-center">{item.quantity}</span>
                        <button onClick={() => onUpdateQuantity(item.cartId, 1)} className="p-1.5 hover:bg-fashion-50 text-fashion-600"><Plus size={14} /></button>
                      </div>
                      <p className="font-bold text-fashion-900">€{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 'shipping' && (
            <div className="space-y-8 animate-fadeIn">
              <h2 className="text-2xl font-serif font-bold text-fashion-900">Dados de Envio</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-fashion-500 uppercase mb-1">Nome Completo</label>
                  <input type="text" value={shippingInfo.fullName} onChange={(e) => setShippingInfo({...shippingInfo, fullName: e.target.value})} className="w-full px-4 py-3 border border-fashion-200 focus:border-fashion-500 outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-fashion-500 uppercase mb-1">Morada</label>
                  <input type="text" value={shippingInfo.address} onChange={(e) => setShippingInfo({...shippingInfo, address: e.target.value})} className="w-full px-4 py-3 border border-fashion-200 focus:border-fashion-500 outline-none" />
                </div>
                <div><label className="block text-xs font-bold text-fashion-500 uppercase mb-1">Cidade</label><input type="text" value={shippingInfo.city} onChange={(e) => setShippingInfo({...shippingInfo, city: e.target.value})} className="w-full px-4 py-3 border border-fashion-200 focus:border-fashion-500 outline-none" /></div>
                <div><label className="block text-xs font-bold text-fashion-500 uppercase mb-1">Código Postal</label><input type="text" value={shippingInfo.postalCode} onChange={(e) => setShippingInfo({...shippingInfo, postalCode: e.target.value})} placeholder="0000-000" className="w-full px-4 py-3 border border-fashion-200 focus:border-fashion-500 outline-none" /></div>
                <div><label className="block text-xs font-bold text-fashion-500 uppercase mb-1">Telemóvel</label><input type="tel" value={shippingInfo.phone} onChange={(e) => setShippingInfo({...shippingInfo, phone: e.target.value})} className="w-full px-4 py-3 border border-fashion-200 focus:border-fashion-500 outline-none" /></div>
              </div>
            </div>
          )}

          {step === 'payment' && (
             <div className="space-y-8 animate-fadeIn">
                <div className="flex justify-between items-center"><h2 className="text-2xl font-serif font-bold text-fashion-900">Método de Pagamento</h2><img src="https://www.eupago.pt/img/logotipo-eupago.png" alt="Eupago" className="h-6 grayscale opacity-50" /></div>
                <div className="grid grid-cols-1 gap-4">
                    {[
                      { id: 'mbway', name: 'MB Way', icon: Smartphone, desc: 'Pague instantaneamente no telemóvel' },
                      { id: 'multibanco', name: 'Multibanco', icon: Landmark, desc: 'Referência para Multibanco ou Homebanking' },
                      { id: 'card', name: 'Cartão de Crédito', icon: CreditCard, desc: 'Visa, Mastercard 100% Seguro' }
                    ].map(m => (
                      <div key={m.id} onClick={() => setSelectedMethod(m.id as PaymentMethod)} className={`flex items-center p-5 rounded-2xl border-2 transition-all cursor-pointer ${selectedMethod === m.id ? 'border-fashion-500 bg-fashion-50' : 'border-fashion-100 bg-white'}`}>
                          <div className={`p-3 rounded-xl mr-5 ${selectedMethod === m.id ? 'bg-fashion-500 text-white' : 'bg-fashion-100 text-fashion-400'}`}><m.icon size={24} /></div>
                          <div className="flex-1"><p className="font-bold text-fashion-900">{m.name}</p><p className="text-xs text-fashion-500">{m.desc}</p></div>
                          {selectedMethod === m.id && <div className="w-3 h-3 rounded-full bg-fashion-500" />}
                      </div>
                    ))}
                </div>
                {selectedMethod === 'mbway' && (
                    <div className="bg-white p-6 rounded-2xl border border-fashion-100 animate-slideUp">
                        <label className="block text-xs font-bold text-fashion-500 uppercase mb-2">Número de Telemóvel MB Way</label>
                        <div className="flex gap-3">
                            <div className="bg-fashion-50 px-4 py-3 rounded-lg text-fashion-500 font-bold border border-fashion-100">+351</div>
                            <input type="tel" value={mbWayPhone} onChange={(e) => setMbWayPhone(e.target.value.replace(/\D/g, '').slice(0, 9))} placeholder="912 345 678" className="flex-1 px-4 py-3 border border-fashion-200 outline-none font-medium tracking-widest" />
                        </div>
                    </div>
                )}
             </div>
          )}

          {step === 'confirmation' && (
            <div className="text-center py-12 animate-fadeIn">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle2 size={40} /></div>
                <h2 className="text-4xl font-serif font-bold text-fashion-900 mb-4">Encomenda Confirmada!</h2>
                <p className="text-fashion-600 text-lg mb-8 max-w-md mx-auto">Recebemos o seu pedido. Iremos enviar um e-mail com os detalhes do envio assim que a peça for expedida.</p>
                <Button size="lg" onClick={() => onNavigate('home')} className="rounded-none">Voltar ao Início</Button>
            </div>
          )}
        </div>

        {/* Sidebar: Totals */}
        {!['confirmation', 'processing'].includes(step) && (
          <div className="lg:col-span-4">
            <div className="bg-white p-8 rounded-2xl border border-fashion-100 shadow-sm sticky top-32">
              <h3 className="text-xl font-serif font-bold text-fashion-900 mb-6">Resumo</h3>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-fashion-600"><span>Subtotal</span><span>€{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-fashion-600"><span>Envio</span><span>{shippingCost === 0 ? 'GRÁTIS' : `€${shippingCost.toFixed(2)}`}</span></div>
                <div className="pt-4 border-t border-fashion-100 flex justify-between items-center"><span className="text-lg font-bold text-fashion-900">Total</span><span className="text-2xl font-serif font-bold text-fashion-900">€{finalTotal.toFixed(2)}</span></div>
              </div>
              <div className="space-y-4">
                <Button size="lg" className="w-full py-5 text-base shadow-xl rounded-none" onClick={handleNextStep} isLoading={isPaying}>
                    {step === 'cart' ? 'Finalizar Compra' : step === 'payment' ? 'Confirmar e Pagar' : 'Seguinte'} 
                    <ChevronRight size={18} className="ml-2" />
                </Button>
                {step !== 'cart' && <button onClick={handlePrevStep} className="w-full flex items-center justify-center text-sm font-bold text-fashion-400 hover:text-fashion-600 mt-4"><ChevronLeft size={14} className="mr-1" /> Voltar</button>}
              </div>
              <div className="mt-8 flex flex-col items-center gap-4">
                 <p className="text-[10px] font-bold text-fashion-300 uppercase tracking-widest">Pagamentos Seguros via Eupago</p>
                 <div className="flex items-center gap-4 opacity-40 grayscale group-hover:grayscale-0 transition-all">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
                    <img src="https://www.mbway.pt/wp-content/uploads/2017/04/mbway_logo.png" alt="MB Way" className="h-6" />
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;