
import React, { useState, useRef } from 'react';
import { Product, SalesData, Order, StockLevel, ProductSubCategory } from '../types';
import { Plus, Edit, Trash, DollarSign, Package, Users, Landmark, Smartphone, CreditCard, ExternalLink, ShieldCheck, X, Camera, Save, AlertTriangle, Image as ImageIcon, CheckCircle, Sparkles } from 'lucide-react';
import Button from '../components/Button';

interface AdminDashboardProps {
  products: Product[];
  salesData: SalesData[];
  orders: Order[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ products, salesData, orders, onAddProduct, onUpdateProduct, onDeleteProduct }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'payments' | 'inventory'>('products');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Estados do Formulário
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formPromoPrice, setFormPromoPrice] = useState<number | undefined>(undefined);
  const [formImages, setFormImages] = useState<string[]>([]);
  const [formSubCategory, setFormSubCategory] = useState<ProductSubCategory>('Vestido');
  const [formStatus, setFormStatus] = useState<'draft' | 'active'>('draft');
  const [formIsNew, setFormIsNew] = useState(false);
  const [formStock, setFormStock] = useState<StockLevel[]>([]);

  const productTypes: ProductSubCategory[] = ['Casaco', 'Calças', 'Camisola', 'Vestido', 'Saia', 'T-shirt'];
  const sizes: string[] = ['TU', 'XS', 'S', 'M', 'L', 'XL'];

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormName(''); setFormDescription(''); setFormPrice(0); setFormPromoPrice(undefined);
    setFormImages([]); setFormSubCategory('Vestido'); setFormIsNew(true);
    setFormStock(sizes.map(s => ({ size: s, quantity: 0 })));
    setFormStatus('draft');
    setShowProductModal(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name); 
    setFormDescription(product.description || '');
    setFormPrice(product.price); 
    setFormPromoPrice(product.originalPrice);
    setFormImages(product.images); 
    setFormSubCategory(product.subCategory);
    setFormIsNew(product.isNew);
    setFormStock(sizes.map(size => product.stock.find(s => s.size === size) || { size, quantity: 0 }));
    setFormStatus(product.status as 'draft' | 'active');
    setShowProductModal(true);
  };

  const handleSaveProduct = () => {
    if (!formName || formPrice <= 0 || formImages.length === 0) {
      alert("Por favor, preencha o nome, preço e adicione pelo menos uma imagem.");
      return;
    }

    const newProduct: Product = {
      id: editingProduct ? editingProduct.id : `PROD-${Date.now()}`,
      name: formName, 
      description: formDescription,
      price: formPrice, 
      originalPrice: formPromoPrice,
      category: 'Mulher', 
      subCategory: formSubCategory,
      images: formImages, 
      sizes: sizes, 
      colors: ['Vários'],
      rating: 5, 
      reviews: 0, 
      isNew: formIsNew,
      status: formStatus, 
      stock: formStock
    };

    if (editingProduct) onUpdateProduct(newProduct);
    else onAddProduct(newProduct);
    
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setShowProductModal(false);
    }, 1500);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => setFormImages(prev => [...prev, reader.result as string]);
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen bg-gray-50/50">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
            <h1 className="text-3xl font-bold text-fashion-900 font-serif">Gestão de Inventário</h1>
            <p className="text-fashion-500">Controlo de stock e catálogo de produtos.</p>
        </div>
        <div className="flex flex-wrap gap-3">
            <Button variant={activeTab === 'products' ? 'primary' : 'outline'} onClick={() => setActiveTab('products')} size="sm">Catálogo</Button>
            <Button variant={activeTab === 'inventory' ? 'primary' : 'outline'} onClick={() => setActiveTab('inventory')} size="sm">Stock</Button>
            <Button variant={activeTab === 'payments' ? 'primary' : 'outline'} onClick={() => setActiveTab('payments')} size="sm">Vendas</Button>
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl shadow-sm border border-fashion-100 overflow-hidden animate-fadeIn">
            <div className="p-8 border-b border-fashion-50 flex justify-between items-center bg-white">
                <h3 className="font-serif font-bold text-fashion-900 text-xl">Lista de Artigos</h3>
                <Button size="sm" onClick={handleOpenAdd} className="rounded-none"><Plus className="w-4 h-4 mr-2" /> Adicionar Artigo</Button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-fashion-100">
                    <thead className="bg-fashion-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-[10px] font-bold text-fashion-400 uppercase tracking-widest">Artigo</th>
                            <th className="px-6 py-4 text-left text-[10px] font-bold text-fashion-400 uppercase tracking-widest">Estado</th>
                            <th className="px-6 py-4 text-left text-[10px] font-bold text-fashion-400 uppercase tracking-widest">Novidade</th>
                            <th className="px-6 py-4 text-left text-[10px] font-bold text-fashion-400 uppercase tracking-widest">Preço Atual</th>
                            <th className="px-6 py-4 text-right text-[10px] font-bold text-fashion-400 uppercase tracking-widest">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-fashion-50">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-fashion-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <img className="h-12 w-10 object-cover rounded shadow-sm mr-4" src={p.images[0]} />
                                        <div className="text-sm font-bold text-fashion-900">{p.name}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-3 py-1 text-[9px] font-bold rounded-full uppercase tracking-widest ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {p.status === 'active' ? 'Publicado' : 'Rascunho'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {p.isNew ? (
                                        <span className="flex items-center text-[10px] font-bold text-fashion-500 uppercase tracking-widest"><Sparkles size={14} className="mr-1.5" /> Sim</span>
                                    ) : <span className="text-[10px] font-bold text-fashion-300 uppercase">Não</span>}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-fashion-900">
                                  €{p.price.toFixed(2)}
                                  {p.originalPrice && (
                                    <span className="ml-2 text-[10px] text-red-400 line-through">€{p.originalPrice.toFixed(2)}</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleOpenEdit(p)} className="text-fashion-400 hover:text-fashion-900 mx-2 transition-colors"><Edit size={18}/></button>
                                    <button onClick={() => onDeleteProduct(p.id)} className="text-fashion-400 hover:text-red-600 mx-2 transition-colors"><Trash size={18}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {showProductModal && (
          <div className="fixed inset-0 z-[100] bg-fashion-900/60 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl animate-slideUp">
                  <div className="sticky top-0 bg-white border-b border-fashion-50 p-6 flex justify-between items-center z-10">
                      <h3 className="text-2xl font-serif font-bold text-fashion-900">{editingProduct ? 'Editar Artigo' : 'Novo Artigo'}</h3>
                      <button onClick={() => setShowProductModal(false)} className="text-fashion-400 hover:text-fashion-900 transition-colors"><X size={28} /></button>
                  </div>
                  
                  {saveSuccess ? (
                    <div className="p-32 text-center animate-fadeIn">
                        <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6" />
                        <h4 className="text-3xl font-serif font-bold text-fashion-900">Gravado com Sucesso!</h4>
                        <p className="text-fashion-500 mt-2">O artigo foi guardado na base de dados persistente.</p>
                    </div>
                  ) : (
                    <div className="p-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-2">Nome do Artigo</label>
                                <input value={formName} onChange={e => setFormName(e.target.value)} type="text" className="w-full px-5 py-4 border border-fashion-100 rounded-2xl focus:border-fashion-500 outline-none transition-all font-medium" placeholder="Ex: Vestido de Seda Intemporal" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-2">Descrição do Produto</label>
                                <textarea 
                                  value={formDescription} 
                                  onChange={e => setFormDescription(e.target.value)} 
                                  rows={4}
                                  className="w-full px-5 py-4 border border-fashion-100 rounded-2xl focus:border-fashion-500 outline-none transition-all text-sm resize-none" 
                                  placeholder="Descreva os materiais, corte e detalhes da peça..."
                                />
                            </div>

                            <div className="bg-fashion-50 p-6 rounded-2xl border border-fashion-100 flex items-center gap-4">
                                <input 
                                  type="checkbox" 
                                  id="isNew"
                                  checked={formIsNew} 
                                  onChange={e => setFormIsNew(e.target.checked)}
                                  className="w-6 h-6 accent-fashion-500 rounded cursor-pointer"
                                />
                                <label htmlFor="isNew" className="text-sm font-bold text-fashion-900 flex items-center gap-2 cursor-pointer">
                                    <Sparkles size={18} className="text-fashion-500" /> 
                                    Incluir na Secção "Novidades"
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-2">Preço de Venda (€)</label>
                                    <input value={formPrice} onChange={e => setFormPrice(Number(e.target.value))} type="number" className="w-full px-5 py-4 border border-fashion-100 rounded-2xl font-bold text-fashion-900" />
                                    <p className="text-[9px] text-fashion-400 mt-1 uppercase">Valor que o cliente paga</p>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-2">Preço Original (€) - Promo</label>
                                    <input value={formPromoPrice || ''} onChange={e => setFormPromoPrice(e.target.value ? Number(e.target.value) : undefined)} type="number" className="w-full px-5 py-4 border border-fashion-100 rounded-2xl text-red-400" placeholder="Ex: 59.90" />
                                    <p className="text-[9px] text-fashion-400 mt-1 uppercase">Deixa o preço riscado</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-2">Tipo de Roupa</label>
                                    <select 
                                        value={formSubCategory} 
                                        onChange={e => setFormSubCategory(e.target.value as ProductSubCategory)} 
                                        className="w-full px-5 py-4 border border-fashion-100 rounded-2xl bg-white outline-none font-medium"
                                    >
                                        {productTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-2">Estado de Visibilidade</label>
                                    <select value={formStatus} onChange={e => setFormStatus(e.target.value as 'draft' | 'active')} className="w-full px-5 py-4 border border-fashion-100 rounded-2xl bg-white outline-none font-medium">
                                        <option value="draft">Rascunho (Privado)</option>
                                        <option value="active">Ativo (Loja Online)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <label className="block text-xs font-bold text-fashion-400 uppercase tracking-widest mb-3">Imagens do Artigo</label>
                                <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-fashion-100 rounded-3xl p-8 text-center cursor-pointer hover:bg-fashion-50 transition-all group">
                                    <Camera className="mx-auto text-fashion-200 mb-4 group-hover:text-fashion-400 transition-colors" size={40} />
                                    <p className="text-[10px] font-bold text-fashion-400 uppercase tracking-widest">Carregar Ficheiros</p>
                                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} multiple className="hidden" accept="image/*" />
                                </div>
                                
                                {/* Image Preview Box */}
                                {formImages.length > 0 && (
                                  <div className="mt-4 p-4 bg-fashion-50 rounded-2xl border border-fashion-100">
                                    <p className="text-[9px] font-bold text-fashion-400 uppercase mb-3">Ficheiros Carregados ({formImages.length})</p>
                                    <div className="flex flex-wrap gap-2">
                                      {formImages.map((img, idx) => (
                                        <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-fashion-200 shadow-sm group">
                                          <img src={img} className="w-full h-full object-cover" />
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                                            className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                          >
                                            <Trash size={14} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                            </div>

                            <div className="bg-white border border-fashion-100 rounded-3xl p-6">
                                <label className="block text-[10px] font-bold text-fashion-400 uppercase tracking-widest mb-4 text-center">Gestão de Stock por Tamanho</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {formStock.map(s => (
                                        <div key={s.size} className="flex flex-col items-center p-3 bg-fashion-50 rounded-xl border border-fashion-100/50">
                                            <span className="text-[10px] font-bold text-fashion-900 mb-2">{s.size}</span>
                                            <input 
                                                type="number" 
                                                value={s.quantity} 
                                                onChange={e => setFormStock(prev => prev.map(item => item.size === s.size ? { ...item, quantity: Math.max(0, Number(e.target.value)) } : item))} 
                                                className="w-full px-2 py-2 border border-fashion-100 rounded-lg text-xs text-center font-bold outline-none focus:border-fashion-500" 
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                  )}

                  {!saveSuccess && (
                      <div className="p-8 bg-fashion-50 border-t border-fashion-100 flex justify-end gap-4">
                          <Button variant="outline" onClick={() => setShowProductModal(false)} className="rounded-none font-bold uppercase text-[10px] tracking-[0.2em]">Descartar</Button>
                          <Button onClick={handleSaveProduct} className="rounded-none font-bold uppercase text-[10px] tracking-[0.2em] px-12">Gravar</Button>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;
