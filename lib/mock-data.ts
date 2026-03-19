// Types
export interface User {
  id: string
  email: string
  password: string
  name: string
  role: 'admin' | 'reseller'
  shopName?: string
  shopSlug?: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  avatar?: string
}

export interface Product {
  id: string
  name: string
  description: string
  costPrice: number
  suggestedPrice: number
  stock: number
  image: string
  category: string
  sku: string
  createdAt: string
}

export interface ResellerProduct {
  id: string
  resellerId: string
  productId: string
  sellingPrice: number
  isActive: boolean
}

export interface Order {
  id: string
  orderNumber: string
  resellerId: string
  customerName: string
  customerPhone: string
  customerAddress: string
  items: OrderItem[]
  totalAmount: number
  resellerProfit: number
  adminRevenue: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'refunded'
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  costPrice: number
}

export interface WalletTransaction {
  id: string
  resellerId: string
  orderId: string
  amount: number
  type: 'profit' | 'withdrawal'
  description: string
  createdAt: string
}

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@resellerhub.com',
    password: 'admin123',
    name: 'Admin',
    role: 'admin',
    status: 'approved',
    createdAt: '2024-01-01',
  },
  {
    id: 'reseller-1',
    email: 'minnie@shop.com',
    password: 'minnie123',
    name: 'มินนี่',
    role: 'reseller',
    shopName: 'Minnie Shop',
    shopSlug: 'minnie-shop',
    status: 'approved',
    createdAt: '2024-02-15',
  },
  {
    id: 'reseller-2',
    email: 'nan@shop.com',
    password: 'nan123',
    name: 'แนน',
    role: 'reseller',
    shopName: 'Nan Beauty',
    shopSlug: 'nan-beauty',
    status: 'approved',
    createdAt: '2024-03-01',
  },
  {
    id: 'reseller-3',
    email: 'somchai@shop.com',
    password: 'somchai123',
    name: 'สมชาย',
    role: 'reseller',
    shopName: 'Somchai Store',
    shopSlug: 'somchai-store',
    status: 'pending',
    createdAt: '2024-03-15',
  },
]

// Mock Products
export const mockProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'เสื้อยืด Basic Cotton',
    description: 'เสื้อยืดคอตตอน 100% นุ่มสบาย',
    costPrice: 150,
    suggestedPrice: 299,
    stock: 100,
    image: '/placeholder.svg?height=200&width=200',
    category: 'เสื้อผ้า',
    sku: 'TSH-001',
    createdAt: '2024-01-10',
  },
  {
    id: 'prod-2',
    name: 'กางเกงขาสั้น Sport',
    description: 'กางเกงออกกำลังกาย ระบายอากาศดี',
    costPrice: 120,
    suggestedPrice: 249,
    stock: 80,
    image: '/placeholder.svg?height=200&width=200',
    category: 'เสื้อผ้า',
    sku: 'SHT-001',
    createdAt: '2024-01-12',
  },
  {
    id: 'prod-3',
    name: 'หมวกแก๊ป Premium',
    description: 'หมวกแก๊ปคุณภาพสูง ปักโลโก้',
    costPrice: 80,
    suggestedPrice: 199,
    stock: 50,
    image: '/placeholder.svg?height=200&width=200',
    category: 'เครื่องประดับ',
    sku: 'CAP-001',
    createdAt: '2024-01-15',
  },
  {
    id: 'prod-4',
    name: 'กระเป๋าผ้า Canvas',
    description: 'กระเป๋าผ้าแคนวาส ทนทาน',
    costPrice: 100,
    suggestedPrice: 220,
    stock: 5,
    image: '/placeholder.svg?height=200&width=200',
    category: 'กระเป๋า',
    sku: 'BAG-001',
    createdAt: '2024-01-20',
  },
  {
    id: 'prod-5',
    name: 'รองเท้าผ้าใบ Classic',
    description: 'รองเท้าผ้าใบสไตล์คลาสสิค',
    costPrice: 350,
    suggestedPrice: 699,
    stock: 30,
    image: '/placeholder.svg?height=200&width=200',
    category: 'รองเท้า',
    sku: 'SHO-001',
    createdAt: '2024-02-01',
  },
  {
    id: 'prod-6',
    name: 'แว่นกันแดด UV400',
    description: 'แว่นกันแดด ป้องกัน UV400',
    costPrice: 90,
    suggestedPrice: 199,
    stock: 3,
    image: '/placeholder.svg?height=200&width=200',
    category: 'เครื่องประดับ',
    sku: 'SUN-001',
    createdAt: '2024-02-05',
  },
]

// Mock Reseller Products
export const mockResellerProducts: ResellerProduct[] = [
  { id: 'rp-1', resellerId: 'reseller-1', productId: 'prod-1', sellingPrice: 350, isActive: true },
  { id: 'rp-2', resellerId: 'reseller-1', productId: 'prod-2', sellingPrice: 299, isActive: true },
  { id: 'rp-3', resellerId: 'reseller-1', productId: 'prod-3', sellingPrice: 250, isActive: true },
  { id: 'rp-4', resellerId: 'reseller-2', productId: 'prod-1', sellingPrice: 320, isActive: true },
  { id: 'rp-5', resellerId: 'reseller-2', productId: 'prod-4', sellingPrice: 280, isActive: true },
  { id: 'rp-6', resellerId: 'reseller-2', productId: 'prod-5', sellingPrice: 799, isActive: true },
]

// Mock Orders
export const mockOrders: Order[] = []

// Mock Wallet Transactions
export const mockWalletTransactions: WalletTransaction[] = []

// Helper functions
export function getResellerById(id: string): User | undefined {
  return mockUsers.find(u => u.id === id && u.role === 'reseller')
}

// ✅ แก้แล้ว: sync กลับมาแบบเดิม ไม่ async
export function getProductById(id: string): Product | undefined {
  return mockProducts.find(p => p.id === id)
}

export function getOrdersByReseller(resellerId: string): Order[] {
  return mockOrders.filter(o => o.resellerId === resellerId)
}

export function getResellerProductsByReseller(resellerId: string): ResellerProduct[] {
  return mockResellerProducts.filter(rp => rp.resellerId === resellerId)
}

export function getWalletBalance(resellerId: string): number {
  return mockWalletTransactions
    .filter(t => t.resellerId === resellerId && t.type === 'profit')
    .reduce((sum, t) => sum + t.amount, 0)
}

export function getTransactionsByReseller(resellerId: string): WalletTransaction[] {
  return mockWalletTransactions.filter(t => t.resellerId === resellerId)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
  }).format(amount)
}

// ✅ แก้แล้ว: รับได้ทั้ง string และ array [year, month, day, hour, min, sec]
// Spring Boot / Jackson ส่ง LocalDateTime มาเป็น array เช่น [2026, 3, 19, 10, 30, 0]
function parseDate(dateInput: any): Date {
  if (Array.isArray(dateInput)) {
    const [year, month, day, hour = 0, min = 0, sec = 0] = dateInput
    return new Date(year, month - 1, day, hour, min, sec)
  }
  return new Date(dateInput)
}

export function formatDate(dateInput: any): string {
  return parseDate(dateInput).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(dateInput: any): string {
  return parseDate(dateInput).toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}