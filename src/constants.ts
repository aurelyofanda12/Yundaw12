
// PERBAIKAN: Menambahkan kata kunci 'type'
import type { Product, User } from './types';

// GANTI NAMA TOKO DI SINI
export const APP_NAME = "KueKini"; 

export const MOCK_PRODUCTS: Product[] = [
  // --- BOLU ---
  {
    id: 'b1',
    name: 'Bolu Gulung Rainbow',
    description: 'Bolu gulung lembut dengan lapisan warna-warni dan selai stroberi premium.',
    price: 85000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&q=80&w=400',
    stock: 20,
    rating: 4.8,
    reviews: []
  },
  {
    id: 'b2',
    name: 'Chiffon Pandan Keju',
    description: 'Chiffon cake super ringan aroma pandan asli dengan topping keju melimpah.',
    price: 90000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1603532648955-039310d9ed75?auto=format&fit=crop&q=80&w=400',
    stock: 10,
    rating: 4.5,
    reviews: []
  },
  {
    id: 'b3',
    name: 'Lapis Legit Prunes',
    description: 'Kue lapis legit premium dengan wisman dan potongan prunes manis.',
    price: 350000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1602351447937-745cb720612f?auto=format&fit=crop&q=80&w=400',
    stock: 5,
    rating: 5.0,
    reviews: []
  },
  {
    id: 'b4',
    name: 'Marmer Cake Jadul',
    description: 'Bolu marmer klasik dengan tekstur padat namun lembut dan aroma butter kuat.',
    price: 120000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1629255263229-8736f874d6d6?auto=format&fit=crop&q=80&w=400',
    stock: 12,
    rating: 4.7,
    reviews: []
  },
  {
    id: 'b5',
    name: 'Brownies Fudgy Shiny',
    description: 'Brownies coklat dengan tekstur chewy, shiny crust, dan topping almond.',
    price: 85000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&q=80&w=400',
    stock: 15,
    rating: 4.9,
    reviews: []
  },
  {
    id: 'b6',
    name: 'Bolu Pisang Keju',
    description: 'Banana cake moist menggunakan pisang raja matang dan taburan keju.',
    price: 65000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1596223575327-99a5be4bab12?auto=format&fit=crop&q=80&w=400',
    stock: 8,
    rating: 4.6,
    reviews: []
  },
  {
    id: 'b7',
    name: 'Sarang Semut (Caramel)',
    description: 'Bolu karamel kenyal dengan tekstur bersarang yang manis dan legit.',
    price: 75000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1614088685112-0a760b7163c8?auto=format&fit=crop&q=80&w=400',
    stock: 10,
    rating: 4.5,
    reviews: []
  },
  {
    id: 'b8',
    name: 'Bolu Ketan Hitam',
    description: 'Bolu kukus dari tepung ketan hitam asli, manis legit khas tradisional.',
    price: 55000,
    category: 'Bolu',
    image: 'https://images.unsplash.com/photo-1623592394073-63d16674a624?auto=format&fit=crop&q=80&w=400',
    stock: 14,
    rating: 4.6,
    reviews: []
  },

  // --- KUE LEBARAN ---
  {
    id: 'l1',
    name: 'Premium Nastar Wisman',
    description: 'Nastar lumer di mulut dengan full butter Wisman dan selai nanas asli.',
    price: 150000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1620921568600-47864a7844eb?auto=format&fit=crop&q=80&w=400',
    stock: 15,
    rating: 5.0,
    reviews: []
  },
  {
    id: 'l2',
    name: 'Kastengel Keju Edam',
    description: 'Kue kering gurih dengan campuran keju Edam tua yang nendang.',
    price: 165000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1621236378699-8597efc12368?auto=format&fit=crop&q=80&w=400',
    stock: 0, 
    rating: 4.9,
    reviews: []
  },
  {
    id: 'l3',
    name: 'Putri Salju Mede',
    description: 'Kue bulan sabit dengan kacang mede cincang dan taburan gula dingin.',
    price: 135000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1647401155940-1e5b8e974959?auto=format&fit=crop&q=80&w=400',
    stock: 20,
    rating: 4.8,
    reviews: []
  },
  {
    id: 'l4',
    name: 'Lidah Kucing Rainbow',
    description: 'Kue lidah kucing tipis renyah dengan warna-warni ceria.',
    price: 95000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1582234032488-b4b98687262c?auto=format&fit=crop&q=80&w=400',
    stock: 25,
    rating: 4.7,
    reviews: []
  },
  {
    id: 'l5',
    name: 'Sagu Keju Lumer',
    description: 'Kue sagu yang lumer di mulut dengan rasa santan dan keju gurih.',
    price: 110000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1616428666327-0c15985012e1?auto=format&fit=crop&q=80&w=400',
    stock: 18,
    rating: 4.8,
    reviews: []
  },
  {
    id: 'l6',
    name: 'Thumbprint Strawberry',
    description: 'Kue kering dengan baluran kacang dan isian selai stroberi di tengah.',
    price: 100000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1594917452656-7878d6b97624?auto=format&fit=crop&q=80&w=400',
    stock: 22,
    rating: 4.6,
    reviews: []
  },
  {
    id: 'l7',
    name: 'Semprit Coklat',
    description: 'Kue semprit mawar dengan rasa coklat yang pekat dan chocochips.',
    price: 90000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1620921568910-40e1596791e8?auto=format&fit=crop&q=80&w=400',
    stock: 30,
    rating: 4.5,
    reviews: []
  },
  {
    id: 'l8',
    name: 'Cornflakes Cookies',
    description: 'Kue kering renyah dari sereal jagung, favorit anak-anak.',
    price: 85000,
    category: 'Kue Lebaran',
    image: 'https://images.unsplash.com/photo-1618931128189-e1376df17336?auto=format&fit=crop&q=80&w=400',
    stock: 28,
    rating: 4.7,
    reviews: []
  },

  // --- DESSERT BOX ---
  {
    id: 'd1',
    name: 'Lotus Biscoff Box',
    description: 'Dessert box kekinian dengan lapisan krim lembut dan remah biskuit Lotus.',
    price: 75000,
    category: 'Dessert Box',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=400',
    stock: 25,
    rating: 4.9,
    reviews: []
  },
  {
    id: 'd2',
    name: 'Red Velvet Dessert',
    description: 'Perpaduan red velvet cake dengan cream cheese frosting yang creamy.',
    price: 70000,
    category: 'Dessert Box',
    image: 'https://images.unsplash.com/photo-1586788224331-947f68671cf1?auto=format&fit=crop&q=80&w=400',
    stock: 18,
    rating: 4.7,
    reviews: []
  },
  {
    id: 'd3',
    name: 'Tiramisu Box',
    description: 'Dessert klasik Italia dengan kopi espresso dan mascarpone cheese.',
    price: 80000,
    category: 'Dessert Box',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=400',
    stock: 12,
    rating: 4.8,
    reviews: []
  }
];

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Kakak Manis',
  email: 'customer@kuekini.com',
  role: 'customer',
  avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100'
};

export const ADMIN_USER: User = {
  id: 'a1',
  name: 'Owner Kece',
  email: 'admin@kuekini.com',
  role: 'admin',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100'
};

export const GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1559563362-c667ba5f5480?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1516919549054-e08258825f80?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1563584316028-2b70b3a3a838?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1616031036573-04b786c55986?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1588195538326-c5f1f23fa438?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1557308536-ee471ef2c39a?auto=format&fit=crop&q=80&w=400',
];
