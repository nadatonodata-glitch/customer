import { createClient } from '@supabase/supabase-js';

// Lấy thông tin từ biến môi trường
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Tạo Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Định nghĩa kiểu dữ liệu cho bảng customers
export interface Customer {
  id: string;                    // ID khách hàng (UUID hoặc text)
  ten: string;                   // Tên khách hàng
  logo: string;                  // Đường link đến logo
  catalog: string[];             // Mảng các link catalog (JSON)
  brochures: string[];           // Mảng các link brochures (JSON)
  service: string[];             // Mảng các link service (JSON)
  parts: string[];               // Mảng các link parts (JSON)
  created_at?: string;           // Thời gian tạo
  updated_at?: string;           // Thời gian cập nhật
}

// Hàm helper để lấy tất cả khách hàng
export async function getAllCustomers() {
  const { data, error } = await supabase
    .from('mycustomers')
    .select('*')
    .order('ten', { ascending: true });
  
  if (error) {
    console.error('Lỗi khi lấy danh sách khách hàng:', error);
    return [];
  }
  
  return data as Customer[];
}

// Hàm helper để lấy một khách hàng theo ID
export async function getCustomerById(id: string) {
  const { data, error } = await supabase
    .from('mycustomers')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Lỗi khi lấy thông tin khách hàng:', error);
    return null;
  }
  
  return data as Customer;
}

// Hàm helper để tìm kiếm khách hàng theo tên
export async function searchCustomers(keyword: string) {
  const { data, error } = await supabase
    .from('mycustomers')
    .select('*')
    .ilike('ten', `%${keyword}%`)
    .order('ten', { ascending: true });
  
  if (error) {
    console.error('Lỗi khi tìm kiếm khách hàng:', error);
    return [];
  }
  
  return data as Customer[];
}