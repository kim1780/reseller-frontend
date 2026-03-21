'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API = 'http://localhost:8080/api'

function getAuthHeaders(initHeaders?: HeadersInit): Headers {
  const headers = new Headers(initHeaders)
  if (typeof window !== 'undefined') {
    try {
      const userStr = localStorage.getItem('currentUser')
      if (userStr) {
        const user = JSON.parse(userStr)
        if (user.token) {
          headers.set('Authorization', `Bearer ${user.token}`)
        }
      }
    } catch (e) {
      console.error('Error reading token from localStorage', e)
    }
  }
  return headers
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = getAuthHeaders(init?.headers)

  const res = await fetch(url, { ...init, headers })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return res.json()
}

export const queryKeys = {
  // Reseller
  resellerDashboardData: (shopId: number) => ['reseller-dashboard-data', shopId] as const,
  resellerProductsData: (shopId: number) => ['reseller-products-data', shopId] as const,
  dashboard: (shopId: number) => ['dashboard', shopId] as const,
  shopOrders: (shopId: number) => ['shopOrders', shopId] as const,
  wallet: (shopId: number) => ['wallet', shopId] as const,
  shopProducts: (shopId: number) => ['shopProducts', shopId] as const,
  centralProducts: () => ['centralProducts'] as const,
  orderItems: (orderId: number, shopId?: number) => ['orderItems', orderId, shopId] as const,
  // Admin
  adminDashboard: () => ['adminDashboard'] as const,
  adminOrdersData: () => ['adminOrdersData'] as const,
  adminProducts: () => ['adminProducts'] as const,
  adminReports: () => ['adminReports'] as const,
}

// ============================================
// Reseller Queries
// ============================================

export function useResellerDashboardData(shopId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.resellerDashboardData(shopId!),
    queryFn: () => fetchJson<{ dashboard: any; orders: any[]; wallet: any }>(`/api/reseller/dashboard-data?shopId=${shopId}`),
    enabled: !!shopId,
    refetchInterval: 30000,
  })
}

export function useResellerProductsData(shopId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.resellerProductsData(shopId!),
    queryFn: () => fetchJson<{ centralProducts: any[]; shopProducts: any[] }>(`/api/reseller/products-data?shopId=${shopId ?? ''}`),
    enabled: true, // we fetch central products even without shopId sometimes, though reseller usually has shopId
    refetchInterval: 30000,
  })
}

export function useDashboard(shopId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.dashboard(shopId!),
    queryFn: () => fetchJson<any>(`${API}/reseller/shops/${shopId}/dashboard`),
    enabled: !!shopId,
    refetchInterval: 30000,
  })
}

export function useShopOrders(shopId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.shopOrders(shopId!),
    queryFn: async () => {
      const data = await fetchJson<any[]>(`${API}/reseller/shops/${shopId}/orders`)
      return Array.isArray(data)
        ? [...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        : []
    },
    enabled: !!shopId,
    refetchInterval: 30000,
  })
}

export function useWallet(shopId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.wallet(shopId!),
    queryFn: () => fetchJson<{ totalBalance: number; history: any[] }>(`${API}/reseller/shops/${shopId}/wallet`),
    enabled: !!shopId,
  })
}

export function useShopProducts(shopId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.shopProducts(shopId!),
    queryFn: async () => {
      const data = await fetchJson<any[]>(`${API}/reseller/shops/${shopId}/products`)
      return Array.isArray(data) ? data : []
    },
    enabled: !!shopId,
  })
}

export function useCentralProducts() {
  return useQuery({
    queryKey: queryKeys.centralProducts(),
    queryFn: async () => {
      const data = await fetchJson<any[]>(`${API}/reseller/products`)
      return Array.isArray(data) ? data : []
    },
  })
}

export function useOrderItems(orderId: number | null, shopId?: number) {
  return useQuery({
    queryKey: queryKeys.orderItems(orderId!, shopId),
    queryFn: () => {
      const url = shopId
        ? `${API}/reseller/shops/${shopId}/orders/${orderId}/items`
        : `${API}/admin/orders/${orderId}/items`
      return fetchJson<any[]>(url)
    },
    enabled: !!orderId,
  })
}

// ============================================
// Admin Queries
// ============================================

export function useAdminDashboard() {
  return useQuery({
    queryKey: queryKeys.adminDashboard(),
    queryFn: () => fetchJson<{
      stats: {
        totalSales: number
        totalProfit: number
        totalOrders: number
        pendingOrders: number
        totalResellers: number
        pendingResellers: number
      }
      orders: any[]
      resellers: any[]
    }>(`${API}/admin/dashboard`),
    staleTime: 60000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  })
}

export function useAdminOrdersData(page = 0, size = 10) {
  return useQuery({
    queryKey: [...queryKeys.adminOrdersData(), page, size],
    queryFn: async () => {
      // ✅ ยิงไปที่ Next.js API Route แค่เส้นเดียว (Browser เห็นเส้นเดียว)
      const res = await fetchJson<any>(`/api/admin/orders-data?page=${page}&size=${size}`)
      return {
        orders: res.orders ?? [],
        resellers: res.resellers ?? [],
        totalOrders: res.totalOrders ?? 0,
        totalPages: res.totalPages ?? 1,
        currentPage: res.currentPage ?? page,
        statusCounts: res.statusCounts,
      }
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    placeholderData: (prev: any) => prev,
  })
}

export function useAdminResellersData() {
  return useQuery({
    queryKey: ['admin', 'resellers-data'],
    queryFn: () => fetchJson<any[]>(`/api/admin/resellers-data`),
    staleTime: 60000,
  })
}

export function useAdminProducts() {
  return useQuery({
    queryKey: queryKeys.adminProducts(),
    queryFn: () => fetchJson<any[]>(`/api/admin/products-data`),
    staleTime: 60000,
  })
}

export function useAdminReports() {
  return useQuery({
    queryKey: queryKeys.adminReports(),
    queryFn: () => fetchJson<any>(`${API}/admin/reports/summary`),
    staleTime: 30000,
    refetchInterval: 30000,
  })
}


// ============================================
// Reseller Mutations
// ============================================

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ shopId, orderId, status }: { shopId: number; orderId: number; status: string }) =>
      fetchJson<any>(`${API}/reseller/shops/${shopId}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_data, { shopId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.shopOrders(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.wallet(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.resellerDashboardData(shopId) })
    },
  })
}

export function useAddProductToShop() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ shopId, productId, sellingPrice }: { shopId: number; productId: number; sellingPrice: number }) =>
      fetchJson<any>(`${API}/reseller/shops/${shopId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, sellingPrice }),
      }),
    onSuccess: (_data, { shopId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.shopProducts(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.centralProducts() })
      qc.invalidateQueries({ queryKey: queryKeys.resellerProductsData(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.resellerDashboardData(shopId) })
    },
  })
}

export function useUpdateProductPrice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ shopId, shopProductId, sellingPrice }: { shopId: number; shopProductId: number; sellingPrice: number }) =>
      fetchJson<any>(`${API}/reseller/shops/${shopId}/products/${shopProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellingPrice }),
      }),
    onSuccess: (_data, { shopId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.shopProducts(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.resellerProductsData(shopId) })
    },
  })
}

export function useDeleteShopProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ shopId, shopProductId }: { shopId: number; shopProductId: number }) =>
      fetchJson<any>(`${API}/reseller/shops/${shopId}/products/${shopProductId}`, { method: 'DELETE' }),
    onSuccess: (_data, { shopId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.shopProducts(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.resellerProductsData(shopId) })
      qc.invalidateQueries({ queryKey: queryKeys.resellerDashboardData(shopId) })
    },
  })
}

// ============================================
// Admin Mutations
// ============================================

export function useShipOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (orderId: number) =>
      fetchJson<any>(`${API}/admin/orders/${orderId}/ship`, { method: 'PUT' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminDashboard() })
      qc.invalidateQueries({ queryKey: queryKeys.adminOrdersData() })
    },
  })
}

export function useCompleteOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (orderId: number) =>
      fetchJson<any>(`${API}/admin/orders/${orderId}/complete`, { method: 'PUT' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminDashboard() })
      qc.invalidateQueries({ queryKey: queryKeys.adminOrdersData() })
    },
  })
}

export function useApproveReseller() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      fetchJson<any>(`${API}/admin/resellers/${id}/approve`, { method: 'PUT' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminDashboard() })
    },
  })
}

export function useRejectReseller() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      fetchJson<any>(`${API}/admin/resellers/${id}/reject`, { method: 'PUT' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminDashboard() })
    },
  })
}

export function useAddProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { name: string; costPrice: number; minPrice: number; stock: number; imageUrl: string }) =>
      fetchJson<any>(`${API}/admin/products/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminProducts() })
    },
  })
}

export function useEditProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: number; name: string; costPrice: number; minPrice: number; stock: number; imageUrl: string }) =>
      fetchJson<any>(`${API}/admin/products/edit/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminProducts() })
    },
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) =>
      fetchJson<any>(`${API}/admin/products/delete/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.adminProducts() })
    },
  })
}