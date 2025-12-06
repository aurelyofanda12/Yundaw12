
export type Category = 'Bolu' | 'Kue Lebaran' | 'Dessert Box' | 'Birthday Cake';

export interface Review {
  id: string;
  user: string;
  comment: string;
  rating: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  stock: number;
  rating: number;
  reviews: Review[];
  sold?: number; // Menambahkan field terjual untuk simulasi grafik
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ShippingDetails {
  name: string;
  phone: string;
  address: string;
  notes?: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'Pending' | 'Paid' | 'Shipped';
  paymentMethod: string;
  shippingDetails: ShippingDetails;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  avatar: string;
}
