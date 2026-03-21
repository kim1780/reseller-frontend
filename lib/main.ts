// ไฟล์: lib/main.ts (รวม API ทั้งหมดไว้ใน Object เดียวให้เรียกใช้ง่ายๆ)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const MainApi = {
  // ==========================================
  // 1. สินค้าส่วนกลาง (Product)
  // ==========================================
  product: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (!response.ok) throw new Error('ดึงข้อมูลสินค้ากลางไม่สำเร็จ');
      return response.json();
    },
  },

  // ==========================================
  // 2. ระบบจัดการของ Reseller (Reseller)
  // ==========================================
  reseller: {
    getProductsData: async (shopId?: number) => {
      const response = await fetch(`/api/reseller/products-data?shopId=${shopId ?? ''}`);
      if (!response.ok) throw new Error('ดึงข้อมูลสินค้าไม่สำเร็จ');
      return response.json();
    },
    
    getShopProducts: async (shopId: number) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products`);
      if (!response.ok) throw new Error('ดึงข้อมูลสินค้าในร้านไม่สำเร็จ');
      return response.json();
    },

    getWallet: async (shopId: number) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/wallet`);
      if (!response.ok) throw new Error('ดึงข้อมูล Wallet ไม่สำเร็จ');
      return response.json();
    },

    addProductToShop: async (shopId: number, productData: { productId: number; sellingPrice: number }) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },

    updateProductPrice: async (shopId: number, shopProductId: number, newPrice: number) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products/${shopProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellingPrice: newPrice }),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },

    deleteProduct: async (shopId: number, shopProductId: number) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products/${shopProductId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error(await response.text());
      return response.text();
    },

    getOrders: async (shopId: number) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/orders`);
      if (!response.ok) throw new Error('ดึงข้อมูลออเดอร์ไม่สำเร็จ');
      return response.json();
    },

    createOrder: async (shopId: number, orderData: { productId: number; quantity: number }) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },

    updateOrderStatus: async (shopId: number, orderId: number, status: string) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.text();
    },

    getDashboardData: async (shopId: number) => {
      const response = await fetch(`/api/reseller/dashboard-data?shopId=${shopId}`);
      if (!response.ok) throw new Error('ดึงข้อมูล Dashboard (Combined) ไม่สำเร็จ');
      return response.json();
    },

    getDashboardSummary: async (shopId: number) => {
      const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/dashboard`);
      if (!response.ok) throw new Error('ดึงข้อมูล Dashboard ไม่สำเร็จ');
      return response.json();
    },
  },

  // ==========================================
  // 3. ระบบหน้าร้านของลูกค้า (Customer)
  // ==========================================
  customer: {
    getShopBySlug: async (slug: string) => {
      const response = await fetch(`${API_BASE_URL}/customer/shops/${slug}`, { cache: 'no-store' });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'ไม่พบร้านค้า');
      }
      return response.json();
    },

    checkout: async (slug: string, checkoutData: any) => {
      const response = await fetch(`${API_BASE_URL}/customer/shops/${slug}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checkoutData),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'เกิดข้อผิดพลาดในการสั่งซื้อ');
      }
      return response.json();
    },

    payOrder: async (orderNumber: string) => {
      const response = await fetch(`${API_BASE_URL}/customer/orders/${orderNumber}/pay`, {
        method: 'POST',
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'เกิดข้อผิดพลาดในการชำระเงิน');
      }
      return response.json();
    },

    trackOrder: async (orderNumber: string) => {
      const response = await fetch(`${API_BASE_URL}/customer/track-order/${orderNumber}`, { cache: 'no-store' });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || 'ไม่พบออเดอร์ หรือ หมายเลขบิลผิด');
      }
      return response.json();
    },
  },

  // ==========================================
  // 4. ระบบสำหรับหน้า Admin (รวมหลาย API)
  // ==========================================
  admin: {
    // ดึงข้อมูลหน้า orders
    getOrdersData: async (page = 0, size = 10) => {
      const response = await fetch(`/api/admin/orders-data?page=${page}&size=${size}`);
      if (!response.ok) throw new Error('โหลดข้อมูลออเดอร์ไม่สำเร็จ');
      return response.json();
    },
    // ดึงข้อมูลหน้า products
    getProductsData: async () => {
      const response = await fetch(`/api/admin/products-data`);
      if (!response.ok) throw new Error('โหลดข้อมูลสินค้าไม่สำเร็จ');
      return response.json();
    },
    // ดึงข้อมูลหน้า resellers
    getResellersData: async () => {
      const response = await fetch(`/api/admin/resellers-data`);
      if (!response.ok) throw new Error('โหลดข้อมูลตัวแทนไม่สำเร็จ');
      return response.json();
    }
  }
};
