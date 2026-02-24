import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase URL and key are required');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Types pour la base de données
export type User = {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: 'customer' | 'farmer' | 'admin';
  created_at: string;
  updated_at: string;
};

export type Farmer = {
  id: string;
  user_id: string;
  business_name: string;
  description: string;
  location: string;
  approved: boolean;
  approved_at: string | null;
  created_at: string;
};

export type Product = {
  id: string;
  product_name: string;
  description: string;
  price: number;
  quantity_available: number;
  unit: string;
  category: string;
  image_url?: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  user_id: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
};

export type Review = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
};
