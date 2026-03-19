// ไฟล์: lib/api.ts
// กำหนด URL ของ Backend (เปลี่ยนเป็น IP จริงหรือ Domain หากนำไปขึ้น Production)
const API_BASE_URL = 'http://localhost:8080/api';

// ==========================================
// ส่วนที่ 1: สินค้าส่วนกลาง (ProductController)
// ==========================================

export async function getAllProducts() {
  const response = await fetch(`${API_BASE_URL}/products`);
  if (!response.ok) throw new Error('ดึงข้อมูลสินค้ากลางไม่สำเร็จ');
  return response.json();
}

// ==========================================
// ส่วนที่ 2: ระบบจัดการของ Reseller (ResellerProductController)
// ==========================================

// 2.1 ดึงสินค้าในร้าน (หน้า ร้านของฉัน)
export async function getShopProducts(shopId: number) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products`);
  if (!response.ok) throw new Error('ดึงข้อมูลสินค้าในร้านไม่สำเร็จ');
  return response.json();
}

// 2.2 ดึงยอดเงินและประวัติกำไร (หน้า Wallet)
export async function getWallet(shopId: number) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/wallet`);
  if (!response.ok) throw new Error('ดึงข้อมูล Wallet ไม่สำเร็จ');
  return response.json();
}

// 2.3 เพิ่มสินค้าเข้าหน้าร้าน
export async function addProductToShop(shopId: number, productData: any) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData), // ต้องมี productId และ sellingPrice
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

// 2.4 แก้ไขราคาขาย
export async function updateShopProductPrice(shopId: number, shopProductId: number, newPrice: number) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products/${shopProductId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sellingPrice: newPrice }),
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

// 2.5 ลบสินค้าออกจากร้าน
export async function deleteShopProduct(shopId: number, shopProductId: number) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/products/${shopProductId}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error(await response.text());
  return response.text();
}

// 2.6 ดึงรายการออเดอร์ทั้งหมดของร้าน (หน้า ออเดอร์)
export async function getShopOrders(shopId: number) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/orders`);
  if (!response.ok) throw new Error('ดึงข้อมูลออเดอร์ไม่สำเร็จ');
  return response.json();
}

// 2.7 สร้างออเดอร์ (แอดมินร้านเป็นคนกดสร้างเอง)
export async function createResellerOrder(shopId: number, orderData: any) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData), // ส่งแค่ id (รหัสสินค้ากลาง) และ quantity
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

// 2.8 อัปเดตสถานะออเดอร์ (เช่น เปลี่ยนเป็น "จัดส่งแล้ว")
export async function updateOrderStatus(shopId: number, orderId: number, status: string) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error(await response.text());
  return response.text();
}

// 2.9 API Dashboard (สรุปยอดต่างๆ)
export async function getDashboardSummary(shopId: number) {
  const response = await fetch(`${API_BASE_URL}/reseller/shops/${shopId}/dashboard`);
  if (!response.ok) throw new Error('ดึงข้อมูล Dashboard ไม่สำเร็จ');
  return response.json();
}


// ==========================================
// ส่วนที่ 3: ระบบหน้าร้านของลูกค้า (CustomerController)
// ==========================================

// 3.1 ดึงข้อมูลร้านค้าและสินค้าด้วย URL Slug
export async function getCustomerShopBySlug(slug: string) {
  const response = await fetch(`${API_BASE_URL}/customer/shops/${slug}`);
  if (!response.ok) throw new Error('ไม่พบร้านค้านี้');
  return response.json();
}

// 3.2 สั่งซื้อสินค้า Checkout
export async function customerCheckout(slug: string, checkoutData: any) {
  const response = await fetch(`${API_BASE_URL}/customer/shops/${slug}/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(checkoutData), // มี shopProductId, customerName, customerPhone, customerAddress, quantity
  });
  if (!response.ok) throw new Error(await response.json().then(res => res.message));
  return response.json();
}

// 3.3 จำลองการจ่ายเงิน
export async function payCustomerOrder(orderNumber: string) {
  const response = await fetch(`${API_BASE_URL}/customer/orders/${orderNumber}/pay`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error(await response.json().then(res => res.message));
  return response.json();
}

// 3.4 ติดตามสถานะออเดอร์ด้วยเลขบิล
export async function trackCustomerOrder(orderNumber: string) {
  const response = await fetch(`${API_BASE_URL}/customer/track-order/${orderNumber}`);
  if (!response.ok) throw new Error(await response.json().then(res => res.message));
  return response.json();
}
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

export const api = {
  getShop: async (slug: string) => {
    const res = await fetch(`${BASE_URL}/api/customer/shops/${slug}`, { cache: 'no-store' })
    if (!res.ok) throw new Error((await res.json()).message || 'ไม่พบร้านค้า')
    return res.json()
  },
  checkout: async (slug: string, body: any) => {
    const res = await fetch(`${BASE_URL}/api/customer/shops/${slug}/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'เกิดข้อผิดพลาด')
    return data
  },
  payOrder: async (orderNumber: string) => {
    const res = await fetch(`${BASE_URL}/api/customer/orders/${orderNumber}/pay`, { method: 'POST' })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'เกิดข้อผิดพลาด')
    return data
  },
  trackOrder: async (orderNumber: string) => {
    const res = await fetch(`${BASE_URL}/api/customer/track-order/${orderNumber}`, { cache: 'no-store' })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'ไม่พบออเดอร์')
    return data
  },
}