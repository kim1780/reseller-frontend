'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency, formatDateTime } from '@/lib/mock-data'
import { Search, ShoppingCart, Eye, Truck, Package, CheckCircle, Clock, XCircle } from 'lucide-react'

const API = 'http://localhost:8080/api'

interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string
  quantity: number
  costPrice: number
  sellingPrice: number
}

export default function ResellerOrders() {
  const { user, isLoading: authLoading } = useAuth()
  const [orders, setOrders] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const loadOrders = async (shopId: number) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${API}/reseller/shops/${shopId}/orders`)
      const data = await res.json()
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        : []
      setOrders(sorted)
    } catch (e) {
      console.error('❌ loadOrders error:', e)
    } finally {
      setIsLoading(false)
    }
  }

  // ✅ ดึงรายการสินค้าในออเดอร์
  const loadOrderItems = async (orderId: number) => {
    setItemsLoading(true)
    try {
      const res = await fetch(`${API}/admin/orders/${orderId}/items`)
      if (res.ok) setOrderItems(await res.json())
      else setOrderItems([])
    } catch {
      setOrderItems([])
    } finally {
      setItemsLoading(false)
    }
  }

  const openOrderDetail = (order: any) => {
    setSelectedOrder(order)
    loadOrderItems(order.id)
  }

  useEffect(() => {
    if (authLoading) return
    if (!user?.shopId) return
    loadOrders(user.shopId)
  }, [user?.shopId, authLoading])

  useEffect(() => {
    if (!user?.shopId) return
    const interval = setInterval(() => loadOrders(user.shopId), 30000)
    return () => clearInterval(interval)
  }, [user?.shopId])

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    if (!user.shopId) return
    setUpdatingId(orderId)
    try {
      const res = await fetch(`${API}/reseller/shops/${user.shopId}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        await loadOrders(user.shopId)
        setSelectedOrder(null)
        setOrderItems([])
      } else {
        alert(await res.text())
      }
    } catch {
      alert('เชื่อมต่อ Server ไม่ได้')
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredOrders = orders.filter(o => {
    const matchSearch = o.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = statusFilter === 'all' || o.status === statusFilter
    return matchSearch && matchStatus
  })

  const getStatusBadge = (status: string) => {
    const config: Record<string, { style: string; icon: React.ReactNode; label: string }> = {
      'รอชำระเงิน':  { style: 'bg-orange-100 text-orange-700', icon: <Clock className="w-3 h-3" />, label: 'รอชำระเงิน' },
      'รอดำเนินการ': { style: 'bg-yellow-100 text-yellow-700', icon: <Clock className="w-3 h-3" />, label: 'รอดำเนินการ' },
      pending:       { style: 'bg-yellow-100 text-yellow-700', icon: <Clock className="w-3 h-3" />, label: 'รอดำเนินการ' },
      confirmed:     { style: 'bg-blue-100 text-blue-700', icon: <Package className="w-3 h-3" />, label: 'ยืนยันแล้ว' },
      shipped:       { style: 'bg-purple-100 text-purple-700', icon: <Truck className="w-3 h-3" />, label: 'กำลังจัดส่ง' },
      'กำลังจัดส่ง': { style: 'bg-purple-100 text-purple-700', icon: <Truck className="w-3 h-3" />, label: 'กำลังจัดส่ง' },
      'จัดส่งแล้ว':  { style: 'bg-green-100 text-green-700', icon: <CheckCircle className="w-3 h-3" />, label: 'จัดส่งแล้ว' },
      completed:     { style: 'bg-green-100 text-green-700', icon: <CheckCircle className="w-3 h-3" />, label: 'สำเร็จ' },
      cancelled:     { style: 'bg-red-100 text-red-700', icon: <XCircle className="w-3 h-3" />, label: 'ยกเลิก' },
    }
    const c = config[status] || { style: 'bg-gray-100 text-gray-700', icon: null, label: status }
    return <Badge className={`${c.style} flex items-center gap-1`}>{c.icon}{c.label}</Badge>
  }

  const totalOrders = orders.length
  const pendingOrders = orders.filter(o => o.status !== 'จัดส่งแล้ว' && o.status !== 'completed' && o.status !== 'cancelled').length
  const deliveredOrders = orders.filter(o => o.status === 'จัดส่งแล้ว' || o.status === 'completed').length
  const totalProfit = orders
    .filter(o => o.status === 'จัดส่งแล้ว' || o.status === 'completed')
    .reduce((sum, o) => sum + (o.resellerProfit ?? 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500">ออเดอร์ทั้งหมดของร้านคุณ</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'ทั้งหมด', value: totalOrders, color: 'bg-pink-100', icon: <ShoppingCart className="w-5 h-5 text-pink-600" /> },
          { label: 'รอดำเนินการ', value: pendingOrders, color: 'bg-yellow-100', icon: <Clock className="w-5 h-5 text-yellow-600" /> },
          { label: 'จัดส่งแล้ว', value: deliveredOrders, color: 'bg-green-100', icon: <CheckCircle className="w-5 h-5 text-green-600" /> },
        ].map((s, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${s.color} rounded-lg flex items-center justify-center`}>{s.icon}</div>
                <div>
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <p className="text-xl font-bold text-gray-900">{isLoading ? '...' : s.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-pink-500 to-pink-600 text-white">
          <CardContent className="p-4">
            <p className="text-xs text-pink-100">กำไรรวม</p>
            <p className="text-xl font-bold">{isLoading ? '...' : formatCurrency(totalProfit)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="ค้นหาออเดอร์..." value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="สถานะ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                <SelectItem value="รอชำระเงิน">รอชำระเงิน</SelectItem>
                <SelectItem value="รอดำเนินการ">รอดำเนินการ</SelectItem>
                <SelectItem value="pending">รอยืนยัน</SelectItem>
                <SelectItem value="จัดส่งแล้ว">จัดส่งแล้ว</SelectItem>
                <SelectItem value="completed">สำเร็จ</SelectItem>
                <SelectItem value="cancelled">ยกเลิก</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-pink-600" />
            รายการออเดอร์ ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-400">กำลังโหลด...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">ไม่มีออเดอร์</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div key={order.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-pink-600">{order.orderNumber}</span>
                      {getStatusBadge(order.status)}
                    </div>
                    <p className="text-sm text-gray-700">{order.customerName}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-bold text-gray-900">{formatCurrency(order.totalAmount)}</p>
                    <p className="text-sm text-green-600">+{formatCurrency(order.resellerProfit)}</p>
                    <Button variant="ghost" size="sm" onClick={() => openOrderDetail(order)}
                      className="mt-1 text-pink-600 hover:bg-pink-50">
                      <Eye className="w-4 h-4 mr-1" />ดูรายละเอียด
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ✅ Order Detail Dialog — พร้อมรายการสินค้า */}
      <Dialog open={!!selectedOrder} onOpenChange={() => { setSelectedOrder(null); setOrderItems([]) }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>รายละเอียดออเดอร์ {selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>ข้อมูลออเดอร์และสถานะการจัดส่ง</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">สถานะ</span>
                {getStatusBadge(selectedOrder.status)}
              </div>

              {/* ข้อมูลลูกค้า */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-1">
                <p className="text-sm text-gray-500 mb-2">ข้อมูลลูกค้า</p>
                <p className="font-medium">{selectedOrder.customerName}</p>
                <p className="text-sm text-gray-600">{selectedOrder.customerPhone}</p>
                <p className="text-sm text-gray-600">{selectedOrder.customerAddress}</p>
              </div>

              {/* ✅ รายการสินค้า */}
              <div>
                <p className="text-sm text-gray-500 mb-2 flex items-center gap-1">
                  <Package className="w-4 h-4" /> รายการสินค้า
                </p>
                {itemsLoading ? (
                  <div className="py-4 flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-gray-400">กำลังโหลดรายการสินค้า...</span>
                  </div>
                ) : orderItems.length === 0 ? (
                  <p className="text-sm text-gray-400 py-2 text-center">ไม่พบรายการสินค้า</p>
                ) : (
                  <div className="space-y-2">
                    {orderItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName}
                            className="w-10 h-10 rounded-lg object-cover border border-pink-100" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center">
                            <Package className="w-4 h-4 text-pink-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm truncate">{item.productName}</p>
                          <p className="text-xs text-gray-500">{item.quantity} ชิ้น × {formatCurrency(item.sellingPrice)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900 text-sm">
                            {formatCurrency(item.sellingPrice * item.quantity)}
                          </p>
                          <p className="text-xs text-green-600">
                            +{formatCurrency((item.sellingPrice - item.costPrice) * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* สรุปยอด */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">จำนวนรวม</span>
                  <span>{selectedOrder.quantity} ชิ้น</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ยอดรวม</span>
                  <span className="font-bold">{formatCurrency(selectedOrder.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span>กำไรของคุณ</span>
                  <span className="font-bold">+{formatCurrency(selectedOrder.resellerProfit)}</span>
                </div>
              </div>

              <p className="text-xs text-gray-400">สั่งซื้อเมื่อ: {formatDateTime(selectedOrder.createdAt)}</p>

              {selectedOrder.status !== 'จัดส่งแล้ว' && selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
                <div className="flex gap-2 pt-2 border-t">
                  <Button
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'จัดส่งแล้ว')}
                    disabled={updatingId === selectedOrder.id}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    {updatingId === selectedOrder.id ? 'กำลังอัปเดต...' : 'ยืนยันจัดส่งแล้ว (โอนกำไรเข้า Wallet)'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}