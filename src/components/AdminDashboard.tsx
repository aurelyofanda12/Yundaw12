
import React, { useState } from 'react';
import type { Product, Category, Order } from '../types';
import { Package, TrendingUp, Plus, X, Image as ImageIcon, CheckCircle, Trash2, ShoppingCart, Calendar, User, Clock, CreditCard, Truck, Filter, Circle } from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  orders?: Order[];
  onUpdateStock: (id: string, newStock: number) => void;
  onAddProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: 'Pending' | 'Paid' | 'Shipped') => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ products, orders = [], onUpdateStock, onAddProduct, onDeleteProduct, onUpdateOrderStatus }) => {
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');
  
  // Order Filters
  const [filterOrderStatus, setFilterOrderStatus] = useState<'all' | 'Pending' | 'Paid' | 'Shipped'>('all');
  const [filterOrderPayment, setFilterOrderPayment] = useState<'all' | 'Transfer' | 'QRIS'>('all');

  // New Product Form State
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
      name: '', category: 'Bolu', price: 0, stock: 10, description: ''
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // --- CHART LOGIC (CSS ONLY) ---
  const chartData = products.slice(0, 7).map(p => ({
      name: p.name,
      stock: p.stock,
      sales: p.sold || Math.floor(Math.random() * 40) + 5 
  }));
  
  const maxVal = Math.max(...chartData.map(d => Math.max(d.stock, d.sales)), 10);

  // Filter Logic
  const filteredProducts = products.filter(product => {
    if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
    if (stockFilter === 'low') return product.stock < 5;
    if (stockFilter === 'out') return product.stock === 0;
    return true;
  });

  const filteredOrders = orders.filter(order => {
      if (filterOrderStatus !== 'all' && order.status !== filterOrderStatus) return false;
      // Simple payment check: if filter is QRIS, check string; else check if not QRIS for Transfer
      if (filterOrderPayment === 'QRIS' && order.paymentMethod !== 'QRIS') return false;
      if (filterOrderPayment === 'Transfer' && order.paymentMethod === 'QRIS') return false;
      return true;
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
        const file = event.target.files[0];
        setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      const productToAdd: Product = {
          id: `PROD-${Date.now()}`,
          name: newProduct.name || 'Produk Baru',
          description: newProduct.description || 'Deskripsi produk...',
          price: newProduct.price || 0,
          category: newProduct.category as Category,
          stock: newProduct.stock || 0,
          image: previewUrl || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=400', 
          rating: 0,
          reviews: []
      };

      onAddProduct(productToAdd);
      
      // Reset Form
      setNewProduct({ name: '', category: 'Bolu', price: 0, stock: 10, description: '' });
      setPreviewUrl(null);
  };

  // Helper for filter pills
  const FilterPill = ({ label, active, onClick, icon: Icon, colorClass }: any) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 border ${
            active 
            ? `${colorClass} text-white border-transparent shadow-md transform scale-105` 
            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
        }`}
    >
        {Icon && <Icon size={14} />}
        {label}
    </button>
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b border-gray-100 pb-6">
        <div className="p-3 bg-brand-purple rounded-2xl shadow-lg shadow-purple-100">
           <Package className="text-white" size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-display font-bold text-gray-800">Dashboard Dapur</h2>
          <p className="text-gray-500 text-sm">Kelola stok, pantau grafik penjualan, dan update menu terbaru.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column: Stats & Table */}
        <div className="xl:col-span-2 space-y-8">
            
            {/* Custom Chart Section (CSS Murni) */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-gray-800">
                    <TrendingUp className="text-brand-pink" /> Tren Stok & Penjualan
                  </h3>
                  <div className="flex gap-4 text-xs font-medium text-gray-500">
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-blue"></div> Stok</div>
                      <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-pink"></div> Terjual</div>
                  </div>
              </div>
              
              <div className="flex items-end justify-between gap-2 h-64 w-full pb-2">
                 {chartData.map((data, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-2 flex-1 group relative cursor-pointer">
                        {/* Bars Container */}
                        <div className="w-full flex items-end justify-center gap-1 h-full rounded-b-lg overflow-hidden relative">
                             {/* Bar Stock (Biru) */}
                            <div 
                               className="w-2 sm:w-4 bg-brand-blue rounded-t-sm transition-all duration-500 hover:opacity-80 relative group-hover:scale-y-105 origin-bottom"
                               style={{ height: `${Math.max(5, (data.stock / maxVal) * 100)}%` }}
                            ></div>
                             {/* Bar Sales (Pink) */}
                            <div 
                               className="w-2 sm:w-4 bg-brand-pink rounded-t-sm transition-all duration-500 hover:opacity-80 relative group-hover:scale-y-105 origin-bottom"
                               style={{ height: `${Math.max(5, (data.sales / maxVal) * 100)}%` }}
                            ></div>
                        </div>
                        
                        {/* Label Nama Kue */}
                        <div className="text-[10px] text-gray-400 font-medium truncate w-16 text-center transform -rotate-45 sm:rotate-0 mt-2 sm:mt-0 origin-top-left sm:origin-center">
                            {data.name.split(' ')[0]}
                        </div>
                    </div>
                 ))}
              </div>
            </div>

            {/* Product List Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex flex-col gap-4">
                   <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-800">Daftar Menu Aktif</h3>
                        <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">{filteredProducts.length} Produk</span>
                   </div>
                   
                   {/* Modern Filters */}
                   <div className="flex flex-wrap gap-2 items-center">
                        <FilterPill label="Semua" active={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')} colorClass="bg-gray-800" />
                        <FilterPill label="Bolu" active={categoryFilter === 'Bolu'} onClick={() => setCategoryFilter('Bolu')} colorClass="bg-orange-400" />
                        <FilterPill label="Lebaran" active={categoryFilter === 'Kue Lebaran'} onClick={() => setCategoryFilter('Kue Lebaran')} colorClass="bg-green-500" />
                        <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>
                        <FilterPill label="Stok Menipis" icon={CheckCircle} active={stockFilter === 'low'} onClick={() => setStockFilter(stockFilter === 'low' ? 'all' : 'low')} colorClass="bg-red-400" />
                        <FilterPill label="Habis" icon={X} active={stockFilter === 'out'} onClick={() => setStockFilter(stockFilter === 'out' ? 'all' : 'out')} colorClass="bg-gray-600" />
                   </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-400 text-xs font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="p-4 pl-6">Produk</th>
                        <th className="p-4">Kategori</th>
                        <th className="p-4 text-center">Stok</th>
                        <th className="p-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filteredProducts.map((product) => (
                          <tr key={product.id} className="hover:bg-brand-yellow/5 transition-colors group">
                            <td className="p-4 pl-6 flex items-center gap-3">
                              <img src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-cover shadow-sm" />
                              <div className="max-w-[150px]">
                                  <span className="font-bold text-gray-700 block truncate text-sm">{product.name}</span>
                                  <span className="text-xs text-brand-pink font-medium">Rp {product.price.toLocaleString('id-ID')}</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
                                {product.category}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                  <button onClick={() => onUpdateStock(product.id, Math.max(0, product.stock - 1))} className="w-6 h-6 rounded bg-gray-100 hover:bg-red-100 text-gray-500 hover:text-red-500 flex items-center justify-center transition text-xs font-bold">-</button>
                                  <span className={`text-sm font-bold w-6 ${product.stock < 5 ? 'text-red-500' : 'text-gray-700'}`}>{product.stock}</span>
                                  <button onClick={() => onUpdateStock(product.id, product.stock + 1)} className="w-6 h-6 rounded bg-gray-100 hover:bg-green-100 text-gray-500 hover:text-green-500 flex items-center justify-center transition text-xs font-bold">+</button>
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <button 
                                onClick={() => { if(window.confirm('Hapus produk ini?')) onDeleteProduct(product.id); }}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                                title="Hapus Produk"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {filteredProducts.length === 0 && (
                      <div className="p-8 text-center text-gray-400 text-sm">Tidak ada produk yang sesuai filter.</div>
                  )}
                </div>
            </div>
        </div>

        {/* Right Column: Add Product Form */}
        <div className="xl:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
                <h4 className="font-bold mb-6 flex items-center gap-2 text-gray-800 text-lg">
                    <div className="p-1.5 bg-brand-pink rounded-lg text-white"><Plus size={18} /></div>
                    Tambah Menu Baru
                </h4>
                
                <form onSubmit={handleAddProductSubmit} className="space-y-4">
                    {/* Image Upload */}
                    <div className="w-full h-32 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 hover:border-brand-purple transition-all relative overflow-hidden group">
                        {!previewUrl ? (
                            <>
                                <ImageIcon className="text-gray-300 mb-2 group-hover:scale-110 transition-transform" size={24} />
                                <span className="text-xs text-gray-400 font-medium">Klik untuk upload foto kue</span>
                            </>
                        ) : (
                            <>
                                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => setPreviewUrl(null)} className="absolute top-2 right-2 bg-white/80 p-1 rounded-full text-red-500 hover:bg-white shadow-sm"><X size={14}/></button>
                            </>
                        )}
                        <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>

                    <div className="space-y-3">
                        <div>
                            <label className="text-xs font-bold text-gray-500 ml-1">Nama Kue</label>
                            <input 
                                type="text" 
                                required
                                value={newProduct.name}
                                onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-brand-purple/20 text-sm font-medium"
                                placeholder="Cth: Brownies Keju Lumer"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-bold text-gray-500 ml-1">Kategori</label>
                                <select 
                                    value={newProduct.category}
                                    onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-brand-purple/20 text-sm font-medium"
                                >
                                    <option value="Bolu">Bolu</option>
                                    <option value="Kue Lebaran">Lebaran</option>
                                    <option value="Dessert Box">Dessert</option>
                                    <option value="Birthday Cake">Ultah</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 ml-1">Harga (Rp)</label>
                                <input 
                                    type="number" 
                                    required
                                    value={newProduct.price || ''}
                                    onChange={e => setNewProduct({...newProduct, price: parseInt(e.target.value)})}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-brand-purple/20 text-sm font-medium"
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 ml-1">Stok Awal</label>
                            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl">
                                <button type="button" onClick={() => setNewProduct(p => ({...p, stock: Math.max(0, (p.stock||0) - 1)}))} className="w-6 h-6 rounded-full bg-white shadow text-gray-600 font-bold hover:bg-gray-100">-</button>
                                <span className="flex-1 text-center font-bold text-gray-700">{newProduct.stock}</span>
                                <button type="button" onClick={() => setNewProduct(p => ({...p, stock: (p.stock||0) + 1}))} className="w-6 h-6 rounded-full bg-white shadow text-gray-600 font-bold hover:bg-gray-100">+</button>
                            </div>
                        </div>
                        
                        <div>
                            <label className="text-xs font-bold text-gray-500 ml-1">Deskripsi Singkat</label>
                            <textarea 
                                rows={2}
                                value={newProduct.description}
                                onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-brand-purple/20 text-sm font-medium resize-none"
                                placeholder="Jelaskan rasa dan teksturnya..."
                            />
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2">
                        <CheckCircle size={18} /> Simpan Menu
                    </button>
                </form>
            </div>
        </div>
      </div>

      {/* NEW SECTION: ORDER LIST WITH FILTERS */}
      <div className="mt-8 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
             <div className="flex items-center gap-3">
                 <div className="p-2 bg-brand-blue/20 rounded-lg text-brand-blue">
                    <ShoppingCart size={24} />
                 </div>
                 <h3 className="text-xl font-bold text-gray-800">Pesanan Masuk</h3>
             </div>
             
             {/* Order Filters */}
             <div className="flex flex-wrap gap-2">
                 <FilterPill 
                    label="Semua" 
                    active={filterOrderStatus === 'all'} 
                    onClick={() => setFilterOrderStatus('all')} 
                    colorClass="bg-gray-800" 
                 />
                 <FilterPill 
                    label="Tertunda" 
                    icon={Clock}
                    active={filterOrderStatus === 'Pending'} 
                    onClick={() => setFilterOrderStatus('Pending')} 
                    colorClass="bg-yellow-500" 
                 />
                 <FilterPill 
                    label="Dibayar" 
                    icon={CheckCircle}
                    active={filterOrderStatus === 'Paid'} 
                    onClick={() => setFilterOrderStatus('Paid')} 
                    colorClass="bg-green-500" 
                 />
                 <div className="w-px h-6 bg-gray-200 mx-2 hidden sm:block"></div>
                 <select 
                    value={filterOrderPayment}
                    onChange={(e) => setFilterOrderPayment(e.target.value as any)}
                    className="px-3 py-2 rounded-full text-xs font-bold border border-gray-200 bg-gray-50 focus:outline-none focus:border-brand-purple"
                 >
                     <option value="all">Semua Metode</option>
                     <option value="Transfer">Transfer Bank</option>
                     <option value="QRIS">QRIS</option>
                 </select>
             </div>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider">
                    <tr>
                        <th className="p-4 pl-6">ID & Tanggal</th>
                        <th className="p-4">Pelanggan</th>
                        <th className="p-4">Item Pesanan</th>
                        <th className="p-4">Total & Info</th>
                        <th className="p-4 text-center">Status</th>
                        <th className="p-4 text-center">Update</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map((order) => (
                            <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4 pl-6">
                                    <div className="font-bold text-gray-700 text-sm">{order.id}</div>
                                    <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                                        <Calendar size={10} /> {order.date}
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="font-bold text-gray-700 text-sm flex items-center gap-2">
                                        <User size={14} className="text-brand-purple" />
                                        {order.shippingDetails?.name || "Guest"}
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1 max-w-[150px] truncate">
                                        {order.shippingDetails?.address}
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="space-y-1">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="text-xs text-gray-600">
                                                <span className="font-bold text-brand-pink">{item.quantity}x</span> {item.name}
                                            </div>
                                        ))}
                                    </div>
                                </td>
                                <td className="p-4">
                                    <div className="font-bold text-brand-dark text-sm">
                                        Rp {order.total.toLocaleString('id-ID')}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                       <CreditCard size={10} /> {order.paymentMethod}
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1
                                        ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-600' : 
                                          order.status === 'Paid' ? 'bg-green-100 text-green-600' : 
                                          'bg-blue-100 text-blue-600'}`}>
                                        {order.status === 'Pending' && <Clock size={10} />}
                                        {order.status === 'Paid' && <CheckCircle size={10} />}
                                        {order.status === 'Shipped' && <Truck size={10} />}
                                        {order.status}
                                    </span>
                                </td>
                                <td className="p-4 text-center">
                                    <div className="flex justify-center gap-1">
                                        <button 
                                            onClick={() => onUpdateOrderStatus(order.id, 'Pending')}
                                            title="Set Pending"
                                            className={`p-1.5 rounded-lg hover:bg-gray-100 transition-colors ${order.status === 'Pending' ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400'}`}
                                        >
                                            <Clock size={16} />
                                        </button>
                                        <button 
                                            onClick={() => onUpdateOrderStatus(order.id, 'Paid')}
                                            title="Set Paid"
                                            className={`p-1.5 rounded-lg hover:bg-gray-100 transition-colors ${order.status === 'Paid' ? 'text-green-500 bg-green-50' : 'text-gray-400'}`}
                                        >
                                            <CheckCircle size={16} />
                                        </button>
                                        <button 
                                            onClick={() => onUpdateOrderStatus(order.id, 'Shipped')}
                                            title="Set Shipped"
                                            className={`p-1.5 rounded-lg hover:bg-gray-100 transition-colors ${order.status === 'Shipped' ? 'text-blue-500 bg-blue-50' : 'text-gray-400'}`}
                                        >
                                            <Truck size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={6} className="p-8 text-center text-gray-400 text-sm">
                                Tidak ada pesanan yang sesuai filter.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
