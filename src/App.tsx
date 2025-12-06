
import React, { useState, useEffect } from 'react';
import { ShoppingBag, User as UserIcon, LogOut, Menu, X, Cake, Star, CreditCard, ChevronRight, Smile, Lock, ArrowLeft, MapPin, Phone, Truck, Receipt, Calendar, Search, CheckCircle, AlertCircle, XCircle, Mail, Key } from 'lucide-react';
import { MOCK_PRODUCTS, ADMIN_USER, APP_NAME, GALLERY_IMAGES } from './constants';
import type { Product, CartItem, User, Order, ShippingDetails, Category } from './types';

import AdminDashboard from './components/AdminDashboard';
import WhatsAppBtn from './components/WhatsAppBtn';
import FloatingEffects from './components/FloatingEffects';

// Data Rekening Bank
const BANK_DETAILS: Record<string, { number: string; name: string }> = {
  'BCA': { number: '123 456 7890', name: 'KueKini Official' },
  'Mandiri': { number: '109 00 12345 678', name: 'KueKini Official' },
  'BNI': { number: '098 765 4321', name: 'KueKini Official' },
  'BRI': { number: '3322 01 001234 50 5', name: 'KueKini Official' }
};

function App() {
  // --- State ---
  const [activeView, setActiveView] = useState<'home' | 'products' | 'cart' | 'history' | 'admin' | 'login'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; visible: boolean }>({
    message: '', type: 'info', visible: false
  });

  // Cart Animation State
  const [isCartAnimating, setIsCartAnimating] = useState(false);
  
  // Checkout States
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details' | 'payment' | 'success'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<string>('BCA');
  const [shippingDetails, setShippingDetails] = useState<ShippingDetails>({
    name: '',
    phone: '',
    address: '',
    notes: ''
  });

  // --- Effects ---
  // Load user from session if available (Simulasi persistance)
  useEffect(() => {
    const savedUser = localStorage.getItem('kuekini_active_user');
    if (savedUser) {
        setUser(JSON.parse(savedUser));
    }
  }, []);

  // --- Actions ---

  // Helper Toast
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000);
  };

  const handleUserLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('kuekini_active_user', JSON.stringify(userData));
    
    // Autofill shipping name if customer
    if(userData.role === 'customer') {
        setShippingDetails(prev => ({ ...prev, name: userData.name }));
        setActiveView('home');
        showToast(`Halo, ${userData.name}! Selamat berbelanja.`, 'success');
    } else {
        setActiveView('admin');
        showToast('Login Admin Berhasil', 'info');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('kuekini_active_user');
    setActiveView('home');
    showToast('Berhasil Logout', 'info');
  };

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
        showToast('Maaf, stok produk ini habis.', 'error');
        return;
    }
    
    // Trigger Animation
    setIsCartAnimating(true);
    setTimeout(() => setIsCartAnimating(false), 300);

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    
    showToast(`${product.name} masuk keranjang!`, 'success');
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast('Produk dihapus dari keranjang', 'info');
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckoutStart = () => {
    if (!user) {
      showToast("Silakan login atau daftar untuk memesan.", 'error');
      setActiveView('login');
      return;
    }
    // Pre-fill name if empty
    if (!shippingDetails.name) {
        setShippingDetails(prev => ({...prev, name: user.name}));
    }
    setCheckoutStep('details');
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingDetails.name || !shippingDetails.phone || !shippingDetails.address) {
      showToast("Mohon lengkapi data pengiriman.", 'error');
      return;
    }
    setCheckoutStep('payment');
  };

  const confirmPayment = () => {
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      items: [...cart],
      total: cartTotal,
      status: 'Pending',
      paymentMethod: paymentMethod,
      shippingDetails: shippingDetails
    };

    setOrders([newOrder, ...orders]);
    setCart([]);
    
    // Reduce stock
    const newProducts = products.map(p => {
      const cartItem = cart.find(c => c.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity), sold: (p.sold || 0) + cartItem.quantity };
      }
      return p;
    });
    setProducts(newProducts);

    setCheckoutStep('success');
    showToast('Pesanan berhasil dibuat!', 'success');
  };

  // ADMIN ACTIONS
  const updateStock = (id: string, newStock: number) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: newStock } : p));
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
    showToast('Menu baru berhasil ditambahkan', 'success');
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Menu dihapus', 'info');
  };
  
  const handleUpdateOrderStatus = (orderId: string, newStatus: 'Pending' | 'Paid' | 'Shipped') => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      showToast(`Status pesanan ${orderId} diubah ke ${newStatus}`, 'success');
  };

  // --- Render Functions ---

  const renderToast = () => (
    <div className={`fixed top-4 right-4 z-[60] transition-all duration-300 transform ${toast.visible ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0 pointer-events-none'}`}>
        <div className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border-l-4 ${
            toast.type === 'success' ? 'bg-white border-green-500 text-green-700' :
            toast.type === 'error' ? 'bg-white border-red-500 text-red-700' :
            'bg-white border-brand-blue text-brand-dark'
        }`}>
            {toast.type === 'success' && <CheckCircle size={20} />}
            {toast.type === 'error' && <XCircle size={20} />}
            {toast.type === 'info' && <AlertCircle size={20} />}
            <span className="font-bold text-sm">{toast.message}</span>
        </div>
    </div>
  );

  const renderNavbar = () => (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm border-b border-brand-pink/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => setActiveView('home')}>
             <div className="w-10 h-10 bg-brand-pink rounded-full flex items-center justify-center mr-2">
                <Cake className="text-white" size={24} />
             </div>
             {/* Dynamic Name */}
             <span className="font-display font-bold text-2xl text-brand-dark tracking-wide">
                {APP_NAME}
             </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8 items-center">
            <button onClick={() => setActiveView('home')} className={`text-sm font-medium transition-colors hover:text-brand-pink ${activeView === 'home' ? 'text-brand-pink' : 'text-gray-600'}`}>Beranda</button>
            <button onClick={() => { setActiveView('products'); setSelectedCategory('Bolu'); }} className="text-sm font-medium text-gray-600 hover:text-brand-pink">Bolu</button>
            <button onClick={() => { setActiveView('products'); setSelectedCategory('Kue Lebaran'); }} className="text-sm font-medium text-gray-600 hover:text-brand-pink">Kue Lebaran</button>
            {user && <button onClick={() => setActiveView('history')} className={`text-sm font-medium transition-colors hover:text-brand-pink ${activeView === 'history' ? 'text-brand-pink' : 'text-gray-600'}`}>Pesanan Saya</button>}
            {user?.role === 'admin' && <button onClick={() => setActiveView('admin')} className="text-sm font-medium text-purple-600 bg-purple-100 px-3 py-1 rounded-full">Dashboard</button>}
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4">
             {/* Cart Trigger with Animation */}
             <div 
                className={`relative cursor-pointer group transition-transform duration-300 ${isCartAnimating ? 'scale-125' : ''}`}
                onClick={() => { setActiveView('cart'); setCheckoutStep('cart'); }}
             >
               <div className={`p-2 rounded-full transition-colors ${isCartAnimating ? 'bg-brand-yellow' : 'bg-brand-yellow/50 group-hover:bg-brand-yellow'}`}>
                  <ShoppingBag size={20} className="text-brand-purple" />
               </div>
               {cart.length > 0 && (
                 <span className="absolute -top-1 -right-1 bg-brand-pink text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                   {cart.reduce((a, b) => a + b.quantity, 0)}
                 </span>
               )}
             </div>

             {/* User Auth */}
             {user ? (
               <div className="flex items-center gap-2">
                  <div className="hidden sm:flex flex-col items-end mr-1">
                      <span className="text-xs font-bold text-gray-600">{user.name}</span>
                      <span className="text-[10px] text-gray-400 capitalize">{user.role}</span>
                  </div>
                  <img src={user.avatar} alt="User" className="w-9 h-9 rounded-full border-2 border-brand-pink" />
                  <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors" title="Logout">
                    <LogOut size={20} />
                  </button>
               </div>
             ) : (
               <button onClick={() => setActiveView('login')} className="flex items-center gap-1 bg-brand-pink text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-rose-500 transition-all hover:shadow-lg">
                 <UserIcon size={16} /> Login
               </button>
             )}

             {/* Mobile Menu Button */}
             <button className="md:hidden p-2 text-brand-purple" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
             </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 absolute w-full left-0 animate-fade-in shadow-xl z-50">
           <div className="px-4 pt-2 pb-6 space-y-2">
              <button onClick={() => {setActiveView('home'); setIsMobileMenuOpen(false)}} className="block w-full text-left py-3 px-4 rounded-lg hover:bg-brand-yellow/30 font-medium text-gray-700">Beranda</button>
              <button onClick={() => {setActiveView('products'); setSelectedCategory('Bolu'); setIsMobileMenuOpen(false)}} className="block w-full text-left py-3 px-4 rounded-lg hover:bg-brand-yellow/30 font-medium text-gray-700">Bolu</button>
              <button onClick={() => {setActiveView('products'); setSelectedCategory('Kue Lebaran'); setIsMobileMenuOpen(false)}} className="block w-full text-left py-3 px-4 rounded-lg hover:bg-brand-yellow/30 font-medium text-gray-700">Kue Lebaran</button>
              {user && <button onClick={() => {setActiveView('history'); setIsMobileMenuOpen(false)}} className="block w-full text-left py-3 px-4 rounded-lg hover:bg-brand-yellow/30 font-medium text-gray-700">Riwayat</button>}
              {user?.role === 'admin' && <button onClick={() => {setActiveView('admin'); setIsMobileMenuOpen(false)}} className="block w-full text-left py-3 px-4 rounded-lg hover:bg-purple-50 text-purple-600 font-medium">Admin Dashboard</button>}
           </div>
        </div>
      )}
    </nav>
  );

  const renderHero = () => (
    <div className="relative overflow-hidden bg-brand-yellow/20 py-16 sm:py-24">
       <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-brand-pink/20 rounded-full blur-3xl"></div>
       <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-brand-blue/20 rounded-full blur-3xl"></div>
       
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-brand-pink/10 text-brand-pink font-bold text-xs tracking-wider mb-4 uppercase">Fresh from the oven</span>
          <h1 className="text-5xl md:text-7xl font-display font-bold text-brand-dark mb-6 leading-tight">
            Maniskan Harimu<br/>dengan <span className="text-brand-pink">{APP_NAME}</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-600 mb-10 leading-relaxed">
            Menyediakan aneka Bolu lembut, Dessert Box kekinian, dan Kue Lebaran premium dengan cita rasa otentik.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
             <button onClick={() => { setActiveView('products'); setSelectedCategory('All'); }} className="bg-brand-pink text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-brand-pink/30 hover:shadow-xl hover:-translate-y-1 transition-all">
                Belanja Sekarang
             </button>
             <button onClick={() => setActiveView('products')} className="bg-white text-brand-purple px-8 py-4 rounded-full font-bold shadow-md hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                Lihat Katalog <ChevronRight size={18} />
             </button>
          </div>
       </div>
    </div>
  );

  const renderProductList = () => {
    // Filter Logic: Category AND Search
    const filtered = products.filter(p => {
        const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCategory && matchSearch;
    });

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section: Search & Filters */}
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
          <div className="w-full md:w-auto">
              <h2 className="text-3xl font-display font-bold text-brand-dark mb-2">
                 {selectedCategory === 'All' ? 'Semua Menu' : selectedCategory}
              </h2>
              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input 
                      type="text" 
                      placeholder="Cari kue favoritmu..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none text-sm transition-all shadow-sm"
                  />
              </div>
          </div>
          
          {/* Scrollable Category Filter */}
          <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <div className="flex bg-white p-1 rounded-full shadow-sm border border-gray-100 min-w-max">
                {['All', 'Bolu', 'Kue Lebaran', 'Dessert Box', 'Birthday Cake'].map((cat) => (
                    <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat as any)}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${selectedCategory === cat ? 'bg-brand-pink text-white shadow-md' : 'text-gray-500 hover:text-brand-pink hover:bg-gray-50'}`}
                    >
                    {cat}
                    </button>
                ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
            <div className="text-center py-20">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                    <Search size={40} />
                </div>
                <h3 className="text-lg font-bold text-gray-600">Produk tidak ditemukan</h3>
                <p className="text-gray-500">Coba kata kunci lain atau kategori berbeda.</p>
                <button onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }} className="mt-4 text-brand-pink font-bold hover:underline">Lihat Semua Menu</button>
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(product => (
                <div key={product.id} className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300">
                <div className="relative h-64 overflow-hidden">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    {product.stock === 0 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold transform -rotate-12">HABIS</span>
                        </div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-lg flex items-center gap-1 text-xs font-bold shadow-sm">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" /> {product.rating}
                    </div>
                </div>
                <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-brand-dark font-display leading-tight">{product.name}</h3>
                        <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded text-gray-500">{product.category}</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between mt-auto">
                        <span className="text-lg font-bold text-brand-pink">Rp {product.price.toLocaleString('id-ID')}</span>
                        <button 
                            onClick={() => addToCart(product)}
                            disabled={product.stock === 0}
                            className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${product.stock > 0 ? 'bg-brand-pink text-white hover:bg-rose-500' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                        >
                            {product.stock > 0 ? <><ShoppingBag size={16} /> Beli</> : 'Habis'}
                        </button>
                    </div>
                </div>
                </div>
            ))}
            </div>
        )}
      </div>
    );
  };

  const renderCartView = () => (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h2 className="text-3xl font-display font-bold mb-8 text-center text-brand-dark">Keranjang Belanja</h2>
      {cart.length === 0 && checkoutStep !== 'success' ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
           <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="text-gray-300" size={40} />
           </div>
           <p className="text-gray-500 mb-6">Keranjang kamu masih kosong nih.</p>
           <button onClick={() => setActiveView('products')} className="bg-brand-pink text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-rose-600 transition">Mulai Belanja</button>
        </div>
      ) : (
        <>
          {checkoutStep === 'cart' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="bg-white p-4 rounded-2xl flex gap-4 items-center shadow-sm border border-gray-100">
                       <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" />
                       <div className="flex-1">
                          <h4 className="font-bold text-brand-dark">{item.name}</h4>
                          <p className="text-brand-pink font-semibold">Rp {item.price.toLocaleString('id-ID')}</p>
                       </div>
                       <div className="flex items-center gap-3 bg-gray-50 px-3 py-1 rounded-full">
                          <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 rounded-full hover:bg-gray-200 flex items-center justify-center font-bold text-gray-500">-</button>
                          <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 rounded-full hover:bg-gray-200 flex items-center justify-center font-bold text-gray-500">+</button>
                       </div>
                       <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 p-2"><X size={20}/></button>
                    </div>
                  ))}
               </div>
               <div className="lg:col-span-1">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
                     <h3 className="font-bold text-lg mb-4 text-brand-purple">Ringkasan</h3>
                     <div className="flex justify-between mb-2 text-gray-500">
                        <span>Subtotal</span>
                        <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
                     </div>
                     <div className="flex justify-between mb-6 text-xl font-bold text-brand-dark">
                        <span>Total</span>
                        <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
                     </div>
                     <button onClick={handleCheckoutStart} className="w-full bg-brand-pink text-white py-4 rounded-xl font-bold hover:bg-rose-500 transition-all shadow-lg">Lanjut Pembayaran</button>
                  </div>
               </div>
             </div>
          )}

          {checkoutStep === 'details' && (
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
                <div className="order-2 md:order-1">
                    <button onClick={() => setCheckoutStep('cart')} className="text-sm text-gray-500 mb-6 hover:underline flex items-center gap-1">
                        <ArrowLeft size={16} /> Kembali ke Keranjang
                    </button>
                    <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-brand-yellow/30 p-3 rounded-full text-brand-dark"><Truck size={24} className="text-brand-purple" /></div>
                            <h3 className="text-2xl font-bold text-brand-dark">Data Pengiriman</h3>
                        </div>

                        <form onSubmit={handleDetailsSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-600 mb-1">Nama Penerima</label>
                                <div className="relative">
                                    <UserIcon size={18} className="absolute left-3 top-3 text-brand-pink" />
                                    <input 
                                        type="text" 
                                        required
                                        value={shippingDetails.name}
                                        onChange={e => setShippingDetails({...shippingDetails, name: e.target.value})}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none transition-all"
                                        placeholder="Nama Lengkap"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-600 mb-1">Nomor WhatsApp</label>
                                <div className="relative">
                                    <Phone size={18} className="absolute left-3 top-3 text-brand-pink" />
                                    <input 
                                        type="tel" 
                                        required
                                        value={shippingDetails.phone}
                                        onChange={e => setShippingDetails({...shippingDetails, phone: e.target.value})}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none transition-all"
                                        placeholder="0812..."
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-600 mb-1">Alamat Lengkap</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-3 top-3 text-brand-pink" />
                                    <textarea 
                                        required
                                        value={shippingDetails.address}
                                        onChange={e => setShippingDetails({...shippingDetails, address: e.target.value})}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none resize-none"
                                        rows={3}
                                        placeholder="Jalan, Nomor Rumah, RT/RW, Kelurahan, Kecamatan"
                                    ></textarea>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-600 mb-1">Catatan (Opsional)</label>
                                <input 
                                        type="text" 
                                        value={shippingDetails.notes}
                                        onChange={e => setShippingDetails({...shippingDetails, notes: e.target.value})}
                                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none transition-all"
                                        placeholder="Pesan ucapan ultah, dll"
                                    />
                            </div>

                            <button type="submit" className="w-full bg-brand-dark text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg mt-6">
                                Lanjut ke Pembayaran
                            </button>
                        </form>
                    </div>
                </div>
                
                {/* Order Summary on the side */}
                <div className="order-1 md:order-2">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
                         <h4 className="font-bold text-lg mb-4 text-brand-pink flex items-center gap-2">
                             <ShoppingBag size={20} /> Pesanan Kamu
                         </h4>
                         <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                            {cart.map((item) => (
                                <div key={item.id} className="flex gap-3 items-center p-2 rounded-xl hover:bg-gray-50 transition-colors">
                                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-sm text-gray-800 truncate">{item.name}</p>
                                        <p className="text-xs text-gray-500">{item.quantity} x Rp {item.price.toLocaleString('id-ID')}</p>
                                    </div>
                                    <p className="font-bold text-sm">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</p>
                                </div>
                            ))}
                         </div>
                         <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between items-center">
                             <span className="text-gray-500 font-medium">Total</span>
                             <span className="text-xl font-bold text-brand-dark">Rp {cartTotal.toLocaleString('id-ID')}</span>
                         </div>
                    </div>
                </div>
            </div>
          )}

          {checkoutStep === 'payment' && (
            <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
               <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 h-fit">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-brand-dark">
                        <Receipt className="text-brand-pink" /> Ringkasan Akhir
                    </h3>
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-2 mb-6 scrollbar-hide">
                        {cart.map(item => (
                            <div key={item.id} className="flex gap-4 items-center">
                                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                                <div className="flex-1">
                                    <h4 className="font-bold text-sm text-gray-800">{item.name}</h4>
                                    <p className="text-xs text-gray-500">{item.quantity} x Rp {item.price.toLocaleString('id-ID')}</p>
                                </div>
                                <span className="font-bold text-brand-pink text-sm">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-gray-100 pt-4">
                        <div className="flex justify-between mb-2 text-sm text-gray-500">
                            <span>Kirim ke:</span>
                            <span className="font-bold text-gray-800 text-right">{shippingDetails.name}</span>
                        </div>
                        <div className="text-xs text-gray-400 text-right mb-4 max-w-full break-words">{shippingDetails.address}</div>
                        <div className="flex justify-between text-xl font-bold text-brand-dark">
                            <span>Total Bayar</span>
                            <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
                        </div>
                    </div>
               </div>

               <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100">
                    <button onClick={() => setCheckoutStep('details')} className="text-sm text-gray-500 mb-4 hover:underline">&larr; Ubah Data Pengiriman</button>
                    <h3 className="text-2xl font-bold mb-6 text-brand-dark">Metode Pembayaran</h3>
                    
                    <div className="space-y-3 mb-8">
                        {['BCA', 'Mandiri', 'BNI', 'BRI', 'QRIS'].map((method) => (
                            <div 
                                key={method}
                                onClick={() => setPaymentMethod(method)} 
                                className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-4 transition-all ${paymentMethod === method ? 'border-brand-pink bg-pink-50' : 'border-gray-100 hover:border-gray-300'}`}
                            >
                                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-100 shadow-sm">
                                    {method === 'QRIS' ? <span className="font-bold text-[10px] text-brand-purple">QRIS</span> : <CreditCard size={20} className="text-brand-purple"/>}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-700">{method === 'QRIS' ? 'QRIS (E-Wallet)' : `Transfer Bank ${method}`}</h4>
                                </div>
                                {paymentMethod === method && <div className="ml-auto w-4 h-4 bg-brand-pink rounded-full"></div>}
                            </div>
                        ))}
                    </div>

                    <div className="bg-gray-50 p-6 rounded-xl mb-6 text-sm text-gray-600 text-center border border-gray-200">
                        {paymentMethod === 'QRIS' ? (
                            <div className="py-2">
                                <div className="w-40 h-40 bg-white border border-gray-200 mx-auto mb-2 flex items-center justify-center text-gray-400 rounded-lg">QR CODE</div>
                                <p>Scan menggunakan Gopay, OVO, Dana</p>
                            </div>
                        ) : (
                            // Menampilkan detail rekening sesuai bank yang dipilih
                            <div className="animate-fade-in">
                                <p className="font-bold mb-2 text-brand-purple uppercase tracking-wider">Bank {paymentMethod}</p>
                                <p className="font-mono text-2xl mb-2 tracking-wider font-bold text-gray-800">
                                  {BANK_DETAILS[paymentMethod]?.number}
                                </p>
                                <p className="text-gray-500 text-xs uppercase font-bold">a.n {BANK_DETAILS[paymentMethod]?.name}</p>
                            </div>
                        )}
                    </div>

                    <button onClick={confirmPayment} className="w-full bg-brand-pink text-white py-4 rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-rose-500 transition-all">Konfirmasi Pembayaran</button>
               </div>
            </div>
          )}

          {checkoutStep === 'success' && (
             <div className="text-center py-16 bg-white rounded-3xl shadow-sm border border-gray-100 animate-fade-in max-w-2xl mx-auto">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                   <Smile className="text-green-500" size={48} />
                </div>
                <h3 className="text-3xl font-display font-bold text-brand-dark mb-4">Terima Kasih, {shippingDetails.name}!</h3>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                    Pesanan akan segera diproses. Silakan cek status pesanan di menu Riwayat.
                </p>
                <div className="bg-gray-50 p-4 rounded-xl max-w-sm mx-auto mb-8 text-sm text-gray-600 text-left">
                    <p><strong>Penerima:</strong> {shippingDetails.name} ({shippingDetails.phone})</p>
                    <p className="mt-1"><strong>Alamat:</strong> {shippingDetails.address}</p>
                </div>
                <div className="flex gap-4 justify-center">
                   <button onClick={() => setActiveView('history')} className="px-6 py-3 rounded-full border-2 border-brand-dark font-bold hover:bg-gray-50 text-brand-dark">Lihat Pesanan</button>
                   <button onClick={() => { setActiveView('products'); setCheckoutStep('cart'); }} className="px-6 py-3 rounded-full bg-brand-pink text-white font-bold hover:bg-rose-500">Belanja Lagi</button>
                </div>
             </div>
          )}
        </>
      )}
    </div>
  );

  const renderHistoryView = () => (
    <div className="max-w-4xl mx-auto px-4 py-12">
       <h2 className="text-3xl font-display font-bold mb-8 text-brand-dark">Riwayat Pesanan</h2>
       {orders.length === 0 ? (
          <p className="text-gray-500">Belum ada pesanan.</p>
       ) : (
          <div className="space-y-6">
             {orders.map(order => (
                <div key={order.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition">
                   <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-50">
                      <div>
                         <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Order ID: {order.id}</span>
                         <p className="font-bold text-lg text-brand-dark">{order.date}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : order.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                         {order.status === 'Pending' ? 'Menunggu Konfirmasi' : order.status === 'Paid' ? 'Sudah Dibayar' : 'Dikirim'}
                      </span>
                   </div>
                   <div className="space-y-2 mb-4">
                      {order.items.map(item => (
                         <div key={item.id} className="flex justify-between text-sm text-gray-600">
                            <div className="flex gap-2">
                                <img src={item.image} className="w-10 h-10 rounded object-cover" alt="" />
                                <span>{item.quantity}x {item.name}</span>
                            </div>
                            <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                         </div>
                      ))}
                   </div>
                   <div className="flex justify-between items-center pt-2 border-t border-gray-50 mt-4">
                      <div className="text-sm text-gray-500">
                          <p>Metode: {order.paymentMethod}</p>
                          <p className="text-xs mt-1 max-w-[200px] truncate">Kirim ke: {order.shippingDetails?.address}</p>
                      </div>
                      <span className="text-xl font-bold text-brand-pink">Total: Rp {order.total.toLocaleString('id-ID')}</span>
                   </div>
                </div>
             ))}
          </div>
       )}
    </div>
  );

  const renderGallery = () => (
     <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
           <span className="text-brand-pink font-bold tracking-widest uppercase text-sm">#KueKiniLovers</span>
           <h2 className="text-4xl font-display font-bold text-brand-dark mt-2 mb-12">Galeri Kebahagiaan</h2>
           <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {GALLERY_IMAGES.map((src, index) => (
                 <div key={index} className="break-inside-avoid rounded-2xl overflow-hidden group relative">
                    <img src={src} alt="Customer" className="w-full object-cover transform group-hover:scale-110 transition duration-700" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
                 </div>
              ))}
           </div>
        </div>
     </div>
  );

  const renderLoginView = () => {
    return <LoginComponent onLogin={handleUserLogin} />;
  };

  const renderFooter = () => (
    <footer className="bg-brand-dark text-white py-12 mt-auto">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
             <div className="flex items-center gap-2 mb-4">
                <Cake className="text-brand-pink" />
                <span className="font-display font-bold text-2xl">Kue<span className="text-brand-pink">Kini</span></span>
             </div>
             <p className="text-gray-400 text-sm leading-relaxed">
                Toko kue modern dengan cita rasa klasik. Menghadirkan kebahagiaan di setiap gigitan.
             </p>
          </div>
          <div>
             <h4 className="font-bold text-lg mb-4 text-brand-yellow">Kategori</h4>
             <ul className="space-y-2 text-gray-400 text-sm">
                <li className="hover:text-white cursor-pointer" onClick={() => { setActiveView('products'); setSelectedCategory('Bolu'); }}>Bolu Lembut</li>
                <li className="hover:text-white cursor-pointer" onClick={() => { setActiveView('products'); setSelectedCategory('Kue Lebaran'); }}>Kue Kering</li>
                <li className="hover:text-white cursor-pointer" onClick={() => { setActiveView('products'); setSelectedCategory('Dessert Box'); }}>Dessert Box</li>
             </ul>
          </div>
          <div>
             <h4 className="font-bold text-lg mb-4 text-brand-yellow">Hubungi Kami</h4>
             <p className="text-gray-400 text-sm mb-2">Jl. Kenangan Manis No. 24, Jakarta Selatan</p>
             <p className="text-gray-400 text-sm">halo@kuekini.com</p>
             <p className="text-gray-400 text-sm">+62 812 3456 7890</p>
          </div>
       </div>
       <div className="border-t border-gray-700 mt-12 pt-8 text-center text-xs text-gray-500">
          &copy; 2024 KueKini. All rights reserved.
       </div>
    </footer>
  );

  // --- Main Render Logic ---

  return (
    <div className="min-h-screen flex flex-col font-sans text-brand-dark bg-[#FFFAF0]">
      {/* Background Sparkles & Icons */}
      <FloatingEffects />

      {renderToast()}
      {renderNavbar()}
      
      <main className="flex-grow z-10 relative">
        {activeView === 'home' && (
           <>
             {renderHero()}
             <div className="py-8">
               {renderProductList()}
             </div>
             {renderGallery()}
           </>
        )}
        
        {activeView === 'products' && renderProductList()}
        
        {activeView === 'cart' && renderCartView()}
        
        {activeView === 'history' && (user ? renderHistoryView() : renderLoginView())}
        
        {activeView === 'admin' && (
           user?.role === 'admin' ? 
           <AdminDashboard 
              products={products} 
              onUpdateStock={updateStock} 
              onAddProduct={handleAddProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              orders={orders}
           /> : 
           <div className="text-center py-20 text-red-500 font-bold">Akses Ditolak</div>
        )}

        {activeView === 'login' && renderLoginView()}
      </main>

      <WhatsAppBtn />
      {renderFooter()}
    </div>
  );
}

// --- Helper Components ---

const LoginComponent = ({ onLogin }: { onLogin: (user: User) => void }) => {
    // Mode: 'login' (customer), 'register' (customer), 'admin'
    const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin'>('login');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');

    const handleAuth = () => {
        setError('');
        
        // 1. ADMIN LOGIN
        if (authMode === 'admin') {
            if (formData.email === ADMIN_USER.email && formData.password === '1234') {
                onLogin(ADMIN_USER);
            } else {
                setError('Email atau password admin salah!');
            }
            return;
        }

        // 2. CUSTOMER REGISTER
        if (authMode === 'register') {
            if (!formData.name || !formData.email || !formData.password) {
                setError('Mohon isi semua data.');
                return;
            }
            // Get existing users
            const existingUsersStr = localStorage.getItem('kuekini_users');
            const existingUsers: User[] = existingUsersStr ? JSON.parse(existingUsersStr) : [];
            
            // Check duplicate
            if (existingUsers.some(u => u.email === formData.email)) {
                setError('Email sudah terdaftar.');
                return;
            }

            const newUser: User = {
                id: `u-${Date.now()}`,
                name: formData.name,
                email: formData.email,
                role: 'customer',
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`
            };

            // Save & Login
            localStorage.setItem('kuekini_users', JSON.stringify([...existingUsers, newUser]));
            onLogin(newUser);
            return;
        }

        // 3. CUSTOMER LOGIN
        if (authMode === 'login') {
            const existingUsersStr = localStorage.getItem('kuekini_users');
            const existingUsers: User[] = existingUsersStr ? JSON.parse(existingUsersStr) : [];
            
            // Note: In real app, we check password hash. Here we simulate checks.
            const foundUser = existingUsers.find(u => u.email === formData.email);
            
            if (foundUser) {
                // Simulate password check (any non-empty password works for demo unless stored)
                onLogin(foundUser);
            } else {
                setError('Akun tidak ditemukan. Silakan daftar dulu.');
            }
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4 bg-[#FFFAF0] py-12">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 w-full max-w-md text-center transition-all duration-300 relative overflow-hidden">
                
                {/* Header Icon */}
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg transition-colors ${authMode === 'admin' ? 'bg-brand-purple' : 'bg-brand-pink'}`}>
                    {authMode === 'admin' ? <Lock size={32} /> : <UserIcon size={32} />}
                </div>

                <h2 className="text-2xl font-bold mb-2 text-brand-dark">
                    {authMode === 'login' ? 'Selamat Datang!' : authMode === 'register' ? 'Buat Akun Baru' : 'Admin Area'}
                </h2>
                <p className="text-gray-500 mb-8 text-sm">
                    {authMode === 'login' ? 'Masuk untuk melanjutkan pesananmu.' : authMode === 'register' ? 'Daftar agar kami bisa mengenalmu lebih dekat.' : 'Hanya untuk staf berwenang.'}
                </p>

                {/* Form Inputs */}
                <div className="space-y-4 text-left">
                    {authMode === 'register' && (
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1 ml-1">Nama Lengkap</label>
                            <div className="relative">
                                <UserIcon size={18} className="absolute left-3 top-3 text-gray-400" />
                                <input 
                                    type="text" 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none transition-all text-sm"
                                    placeholder="Nama panggilanmu"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1 ml-1">Email</label>
                        <div className="relative">
                            <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none transition-all text-sm"
                                placeholder="nama@email.com"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1 ml-1">Password</label>
                        <div className="relative">
                            <Key size={18} className="absolute left-3 top-3 text-gray-400" />
                            <input 
                                type="password" 
                                value={formData.password}
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/20 outline-none transition-all text-sm"
                                placeholder="******"
                            />
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 py-2 rounded-lg">{error}</p>}

                    <button 
                        onClick={handleAuth} 
                        className={`w-full py-4 text-white rounded-xl font-bold transition-all shadow-md mt-4 hover:shadow-xl active:scale-95 ${authMode === 'admin' ? 'bg-brand-purple hover:bg-purple-600' : 'bg-brand-pink hover:bg-rose-500'}`}
                    >
                        {authMode === 'login' ? 'Masuk Sekarang' : authMode === 'register' ? 'Daftar Akun' : 'Login Admin'}
                    </button>
                </div>

                {/* Footer Switchers */}
                <div className="mt-8 pt-6 border-t border-gray-50">
                    {authMode === 'admin' ? (
                        <button onClick={() => { setAuthMode('login'); setError(''); }} className="text-sm text-gray-500 hover:text-brand-pink font-medium flex items-center justify-center gap-1 w-full">
                            <ArrowLeft size={14} /> Kembali ke Login Pembeli
                        </button>
                    ) : (
                        <div className="space-y-3">
                            {authMode === 'login' ? (
                                <p className="text-sm text-gray-500">
                                    Belum punya akun? <button onClick={() => { setAuthMode('register'); setError(''); }} className="text-brand-pink font-bold hover:underline">Daftar disini</button>
                                </p>
                            ) : (
                                <p className="text-sm text-gray-500">
                                    Sudah punya akun? <button onClick={() => { setAuthMode('login'); setError(''); }} className="text-brand-pink font-bold hover:underline">Login disini</button>
                                </p>
                            )}
                            
                            <button onClick={() => { setAuthMode('admin'); setError(''); }} className="text-xs text-gray-400 hover:text-brand-purple mt-4 block mx-auto">
                                Masuk sebagai Admin
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default App;
