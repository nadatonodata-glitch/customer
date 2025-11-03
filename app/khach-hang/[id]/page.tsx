'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getCustomerById, Customer } from '@/lib/supabase';

export default function CompanyPage() {
  const params = useParams();
  const customerId = params.id as string;
  
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState<string | null>(null);

  useEffect(() => {
    loadCustomer();
  }, [customerId]);

  const loadCustomer = async () => {
    const data = await getCustomerById(customerId);
    setCustomer(data);
    setLoading(false);
  };

  const toggleSection = (section: string) => {
    if (currentSection === section) {
      setCurrentSection(null);
    } else {
      setCurrentSection(section);
      // Tự động scroll xuống phần links sau khi click
      setTimeout(() => {
        const linksSection = document.querySelector('.links-section');
        if (linksSection) {
          linksSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  };

  const handleDownload = (url: string, fileName: string) => {
    window.open(url, '_blank');
    
    // Hiển thị thông báo
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 1rem 2rem;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
      font-weight: 500;
    `;
    notification.textContent = `Đang mở: ${fileName}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  };

  const renderLinks = (links: string[], sectionName: string) => {
    if (!links || links.length === 0) {
      return (
        <div className="text-center text-gray-500 py-8">
          Chưa có tài liệu nào trong mục này
        </div>
      );
    }

    return links.map((link, index) => {
      const fileName = `Tài liệu ${index + 1}`;
      return (
        <div key={index} className="link-item">
          <span className="link-icon">📎</span>
          <div className="link-info">
            <div className="link-name">{fileName}</div>
            <div className="link-description">{link}</div>
          </div>
          <button 
            className="link-button"
            onClick={() => handleDownload(link, fileName)}
          >
            Mở
          </button>
        </div>
      );
    });
  };

  const getSectionTitle = (section: string) => {
    const titles: Record<string, string> = {
      catalog: 'Catalog - Danh mục sản phẩm',
      brochures: 'Brochures - Tài liệu giới thiệu',
      service: 'Service - Tài liệu dịch vụ',
      parts: 'Parts - Phụ tùng & linh kiện'
    };
    return titles[section] || section;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
        <div className="text-white text-2xl">Đang tải...</div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
        <div className="text-white text-2xl">Không tìm thấy thông tin công ty</div>
      </div>
    );
  }

  return (
    <div>
      <style dangerouslySetInnerHTML={{__html: `
        body {
          margin: 0;
          padding: 0;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          min-height: 100vh;
        }

        .header {
          text-align: center;
          margin-bottom: 3rem;
          background: white;
          padding: 3rem 2rem;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }

        .logo {
          width: 120px;
          height: 120px;
          margin: 0 auto 1.5rem;
          background: linear-gradient(135deg, #2196F3, #1976D2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          color: white;
          box-shadow: 0 8px 25px rgba(33, 150, 243, 0.3);
          overflow: hidden;
        }

        .logo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .company-name {
          font-size: 2.5rem;
          font-weight: 700;
          color: #1976D2;
          margin: 0;
          letter-spacing: -0.5px;
        }

        .menu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .menu-item {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          border: 2px solid transparent;
          position: relative;
          overflow: hidden;
        }

        .menu-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
          transition: left 0.5s;
        }

        .menu-item:hover::before {
          left: 100%;
        }

        .menu-item:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          border-color: #2196F3;
        }

        .menu-item.active {
          border-color: #2196F3;
          background: linear-gradient(135deg, #E3F2FD, #BBDEFB);
        }

        .menu-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          display: block;
        }

        .menu-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1976D2;
          margin: 0;
        }

        .links-section {
          background: white;
          border-radius: 16px;
          padding: 0;
          margin-top: 2rem;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          max-height: 0;
          opacity: 0;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .links-section.active {
          max-height: 800px;
          opacity: 1;
          padding: 2rem;
        }

        .links-header {
          font-size: 1.5rem;
          font-weight: 600;
          color: #1976D2;
          margin-bottom: 1.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #E3F2FD;
        }

        .links-grid {
          display: grid;
          gap: 1rem;
        }

        .link-item {
          display: flex;
          align-items: center;
          padding: 1rem;
          background: #F8F9FA;
          border-radius: 12px;
          transition: all 0.3s ease;
          border: 1px solid transparent;
        }

        .link-item:hover {
          background: #E3F2FD;
          border-color: #2196F3;
          transform: translateX(8px);
        }

        .link-icon {
          font-size: 1.5rem;
          margin-right: 1rem;
          color: #2196F3;
        }

        .link-info {
          flex: 1;
        }

        .link-name {
          font-weight: 600;
          color: #333;
          margin-bottom: 0.25rem;
        }

        .link-description {
          font-size: 0.875rem;
          color: #666;
          word-break: break-all;
        }

        .link-button {
          background: #2196F3;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .link-button:hover {
          background: #1976D2;
          transform: scale(1.05);
        }

        @media (max-width: 768px) {
          .container {
            padding: 1rem;
          }

          .header {
            padding: 2rem 1rem;
            margin-bottom: 2rem;
          }

          .company-name {
            font-size: 2rem;
          }

          .logo {
            width: 100px;
            height: 100px;
            font-size: 2.5rem;
          }

          .menu-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .menu-item {
            padding: 1.5rem;
          }

          .links-section.active {
            padding: 1.5rem;
          }
        }
      `}} />

      <main className="container">
        {/* Header Section */}
        <header className="header">
          <div className="logo">
            {customer.logo ? (
              <img src={customer.logo} alt={customer.ten} />
            ) : (
              '🏢'
            )}
          </div>
          <h1 className="company-name">{customer.ten}</h1>
        </header>

        {/* Menu Grid */}
        <section className="menu-grid">
          <div 
            className={`menu-item ${currentSection === 'catalog' ? 'active' : ''}`}
            onClick={() => toggleSection('catalog')}
          >
            <span className="menu-icon">📚</span>
            <h2 className="menu-title">Catalog</h2>
          </div>

          <div 
            className={`menu-item ${currentSection === 'brochures' ? 'active' : ''}`}
            onClick={() => toggleSection('brochures')}
          >
            <span className="menu-icon">📄</span>
            <h2 className="menu-title">Brochures</h2>
          </div>

          <div 
            className={`menu-item ${currentSection === 'service' ? 'active' : ''}`}
            onClick={() => toggleSection('service')}
          >
            <span className="menu-icon">🔧</span>
            <h2 className="menu-title">Service</h2>
          </div>

          <div 
            className={`menu-item ${currentSection === 'parts' ? 'active' : ''}`}
            onClick={() => toggleSection('parts')}
          >
            <span className="menu-icon">⚙️</span>
            <h2 className="menu-title">Parts</h2>
          </div>
        </section>

        {/* Links Section */}
        <section className={`links-section ${currentSection ? 'active' : ''}`}>
          {currentSection && (
            <>
              <div className="links-header">
                {getSectionTitle(currentSection)}
              </div>
              <div className="links-grid">
                {currentSection === 'catalog' && renderLinks(customer.catalog, 'Catalog')}
                {currentSection === 'brochures' && renderLinks(customer.brochures, 'Brochures')}
                {currentSection === 'service' && renderLinks(customer.service, 'Service')}
                {currentSection === 'parts' && renderLinks(customer.parts, 'Parts')}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}