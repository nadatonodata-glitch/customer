'use client';

import { useState, useEffect } from 'react';
import { getAllCustomers, searchCustomers, Customer } from '@/lib/supabase';

export default function HomePage() {
  const [id, setId] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  // State cho trang chủ
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const customersPerPage = 15; // 3 cột x 5 hàng

  // Kiểm tra xem đã đăng nhập chưa khi tải trang
  useEffect(() => {
    const authStatus = sessionStorage.getItem('isAuthenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
      loadCustomers();
    }
    setIsLoading(false);
  }, []);

  // Hàm load danh sách khách hàng
  const loadCustomers = async () => {
    const data = await getAllCustomers();
    setCustomers(data);
  };

  // Hàm tìm kiếm khách hàng
  const handleSearch = async (keyword: string) => {
    setSearchKeyword(keyword);
    setCurrentPage(1); // Reset về trang 1 khi tìm kiếm
    
    if (keyword.trim() === '') {
      loadCustomers();
    } else {
      const data = await searchCustomers(keyword);
      setCustomers(data);
    }
  };

  // Hàm xử lý đăng nhập
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const correctPassword = process.env.NEXT_PUBLIC_ACCESS_PASSWORD;
    
    if (id.trim() === correctPassword) {
      sessionStorage.setItem('isAuthenticated', 'true');
      setIsAuthenticated(true);
      setError('');
      loadCustomers();
    } else {
      setError('ID không đúng, vui lòng thử lại!');
      setId('');
    }
  };

  // Tính toán phân trang
  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;
  const currentCustomers = customers.slice(indexOfFirstCustomer, indexOfLastCustomer);
  const totalPages = Math.ceil(customers.length / customersPerPage);

  // Đang tải
  if (isLoading) {
    return null;
  }

  // Nếu chưa đăng nhập → Hiển thị trang bảo vệ
  if (!isAuthenticated) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: 'url(/background/hinhnen.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
            Hãy nhập id của bạn vào đây
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="Nhập ID của bạn"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-lg text-gray-800"
              />
              {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
              )}
            </div>
            
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
            >
              Xác nhận
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Nếu đã đăng nhập → Hiển thị trang chủ
  return (
    <div className="min-h-screen bg-white">
      {/* Header với nền màu be/kem giống Claude */}
      <header className="bg-[#F5F5F0] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <h1 className="text-gray-800 text-4xl md:text-5xl font-bold mb-8">
              Bạn cần tìm kiếm khách hàng nào?
            </h1>
            
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Nhập tên khách hàng hoặc từ khóa..."
                className="w-full px-6 py-4 text-lg rounded-full border-2 border-gray-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-30 focus:border-blue-500 transition-all duration-300 text-gray-800"
              />
              <button className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition-colors duration-200">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Customer List Section */}
      <main className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-12">
            Danh Sách Khách Hàng
          </h2>

          {/* Customer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {currentCustomers.map((customer) => (
              <div
                key={customer.id}
                onClick={() => window.location.href = `/khach-hang/${customer.id}`}
                className="bg-white rounded-xl p-6 text-center border border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden bg-gray-100">
                  {customer.logo ? (
                    <img src={customer.logo} alt={customer.ten} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">🏢</span>
                  )}
                </div>
                <h3 className="font-semibold text-gray-800 text-lg">{customer.ten}</h3>
              </div>
            ))}
          </div>

          {/* Hiển thị thông báo nếu không có kết quả */}
          {customers.length === 0 && (
            <div className="text-center text-gray-500 py-12">
              Không tìm thấy khách hàng nào
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-white border border-gray-300 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                ‹ Trước
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="bg-white border border-gray-300 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Sau ›
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}