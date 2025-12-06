import React, { useState } from 'react';
import { Product } from './types'; // PERBAIKAN: Diubah dari ../types menjadi ./types karena file ada di folder yang sama
import { Package, Edit2, TrendingUp, AlertCircle, Filter, Upload, X, Image as ImageIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  products: Product[];
  onUpdateStock: (id: string, newStock: number) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ products, onUpdateStock }) => {
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'Bolu' | 'Kue Lebaran'>('all');
  
  // Upload State
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const chartData = products.map(p => ({
    name: p.name.split(' ').slice(0, 2).join(' '), // Shorten name
    stock: p.stock,
    sales: Math.floor(Math.random() * 50) + 10 // Mock sales data
  }));

  const filteredProducts = products.filter(product => {
    // Filter by Category
    if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
    }

    // Filter by Stock
    if (stockFilter === 'low') return product.stock < 5;
    if (stockFilter === 'out') return product.stock === 0;
    
    return true;
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
        const file = event.target.files[0];
        setUploadFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = () => {
    if(!uploadFile) return;
    setIsUploading(true);
    // Simulate API call
    setTimeout(() => {
        setIsUploading(false);
        setUploadFile(null);
        setPreviewUrl(null);
        alert("Gambar berhasil diunggah ke server! (Simulasi)");
    }, 2000);
  };

  const clearFile = () => {
    setUploadFile(null);
    setPreviewUrl(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-brand-purple rounded-xl shadow-sm">
           <Package className="text-brand-dark" size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-display font-bold text-brand-dark">Dashboard Dapur</h2>
          <p className="text-gray-500">Kelola stok, pantau penjualan, dan update produk</p>
        </div>
      </div>

      {/* Analytics & Actions Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="text-green-500" /> Tren Stok
          </h3>
          <div className="h-64 lg:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} />
                <YAxis />
                <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                />
                <Bar dataKey="stock" fill="#A9DEF9" radius={[4, 4, 0, 0]} name="Stok Tersedia" />
                <Bar dataKey="sales" fill="#FF99C8" radius={[4, 4, 0, 0]} name="Terjual (Minggu ini)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side Panel: Low Stock & Upload */}
        <div className="flex flex-col gap-6">
            {/* Low Stock Alert */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center items-center text-center flex-1">
                <div className="w-full bg-red-50 p-4 rounded-xl mb-4">
                    <AlertCircle className="mx-auto text-red-500 mb-2" size={32} />
                    <h4 className="font-bold text-red-700">Stok Menipis</h4>
                    <ul className="text-sm text-red-600 mt-2 space-y-1">
                        {products.filter(p => p.stock < 5).map(p => (
                            <li key={p.id}>{p.name} (Sisa: {p.stock})</li>
                        ))}
                        {products.filter(p => p.stock < 5).length === 0 && <li>Aman! Semua stok cukup.</li>}
                    </ul>
                </div>
                <p className="text-gray-400 text-sm">Pastikan untuk restock sebelum kehabisan!</p>
            </div>

            {/* Upload Image Section */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex-1">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-brand-dark">
                    <Upload size={20} className="text-brand-pink" /> Upload Gambar Produk
                </h4>
                
                {!previewUrl ? (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors relative h-40 flex flex-col items-center justify-center group">
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="p-3 bg-gray-100 rounded-full mb-3 group-hover:scale-110 transition-transform">
                            <ImageIcon className="text-gray-400" size={24} />
                        </div>
                        <p className="text-xs text-gray-500 font-medium">Klik atau geser gambar ke sini</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="relative rounded-xl overflow-hidden border border-gray-100 group">
                            <img src={previewUrl} alt="Preview" className="w-full h-40 object-cover" />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button 
                                    onClick={clearFile}
                                    className="bg-white p-2 rounded-full text-red-500 hover:bg-red-50 transition-colors shadow-lg"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                        <button 
                            onClick={handleUpload}
                            disabled={isUploading}
                            className="w-full bg-brand-dark text-white py-3 rounded-xl text-sm font-bold hover:bg-gray-800 disabled:bg-gray-400 flex justify-center items-center gap-2 transition-all shadow-md active:scale-95"
                        >
                            {isUploading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                  Mengupload...
                                </>
                            ) : (
                                <>
                                  <Upload size={16} /> Upload Gambar
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Stock Management Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
           <h3 className="text-xl font-bold">Manajemen Produk</h3>
           
           <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
               {/* Category Filter */}
               <div className="flex flex-wrap gap-2 items-center">
                 <span className="text-xs text-gray-400 font-bold uppercase mr-1">Kategori:</span>
                 <button 
                   onClick={() => setCategoryFilter('all')}
                   className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${categoryFilter === 'all' ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                 >
                   Semua
                 </button>
                 <button 
                   onClick={() => setCategoryFilter('Bolu')}
                   className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${categoryFilter === 'Bolu' ? 'bg-orange-100 text-orange-600 ring-1 ring-orange-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                 >
                   Bolu
                 </button>
                 <button 
                   onClick={() => setCategoryFilter('Kue Lebaran')}
                   className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${categoryFilter === 'Kue Lebaran' ? 'bg-green-100 text-green-600 ring-1 ring-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                 >
                   Lebaran
                 </button>
               </div>

               <div className="hidden sm:block w-px h-6 bg-gray-200 self-center"></div>

               {/* Stock Filter */}
               <div className="flex flex-wrap gap-2 items-center">
                 <span className="text-xs text-gray-400 font-bold uppercase mr-1">Stok:</span>
                 <button 
                   onClick={() => setStockFilter('all')}
                   className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-2 ${stockFilter === 'all' ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                 >
                   Semua
                 </button>
                 <button 
                   onClick={() => setStockFilter('low')}
                   className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-2 ${stockFilter === 'low' ? 'bg-orange-100 text-orange-600 ring-1 ring-orange-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                 >
                   <Filter size={14} /> Menipis
                 </button>
                 <button 
                   onClick={() => setStockFilter('out')}
                   className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-2 ${stockFilter === 'out' ? 'bg-red-100 text-red-600 ring-1 ring-red-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                 >
                   <Filter size={14} /> Habis
                 </button>
               </div>
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="p-4">Produk</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Harga</th>
                <th className="p-4 text-center">Sisa Stok</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-brand-yellow/10 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                      <span className="font-semibold text-brand-dark">{product.name}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.category === 'Bolu' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                        {product.category}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">
                      Rp {product.price.toLocaleString('id-ID')}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`font-bold ${product.stock === 0 ? 'text-red-500' : 'text-gray-700'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                          <button 
                              onClick={() => onUpdateStock(product.id, Math.max(0, product.stock - 1))}
                              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-600 flex items-center justify-center transition"
                          >
                              -
                          </button>
                          <button 
                              onClick={() => {
                                  const newStock = parseInt(window.prompt(`Update stok untuk ${product.name}:`, product.stock.toString()) || product.stock.toString());
                                  if (!isNaN(newStock)) onUpdateStock(product.id, newStock);
                              }}
                              className="p-2 text-brand-blue hover:text-blue-600 transition"
                              title="Edit manual"
                          >
                             <Edit2 size={16} />
                          </button>
                           <button 
                              onClick={() => onUpdateStock(product.id, product.stock + 1)}
                              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-green-100 text-gray-600 hover:text-green-600 flex items-center justify-center transition"
                          >
                              +
                          </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                   <td colSpan={5} className="p-8 text-center text-gray-400 font-medium">
                      Tidak ada produk dengan kriteria filter ini.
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