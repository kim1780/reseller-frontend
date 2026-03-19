'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from '@/components/ui/dialog'
import { Search, ShoppingCart, Truck, CheckCircle, Store, Eye, Package } from 'lucide-react'

interface Order {
  id: number
  orderNumber: string
  customerName: string
  customerPhone: string
  customerAddress: string
  quantity: number
  totalAmount: number
  resellerProfit: number
  status: string
  createdAt: any
  shopId: number
}

interface OrderItem {
  id: number
  orderId: number
  productId: number
  quantity: number
  costPrice: number
  sellingPrice: number
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [shops, setShops] = useState<Record<string, string>>({})
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  // ✅ state สำหรับ dialog รายการสินค้า
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [loadingItems, setLoadingItems] = useState(false)

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      const [ordersRes, resellersRes] = await Promise.all([
        fetch('http://localhost:8080/api/admin/orders/all'),
        fetch('http://localhost:8080/api/admin/resellers/all'),
      ])

      if (ordersRes.ok) {
        const data = await ordersRes.json()
        const sorted = data.sort((a: Order, b: Order) => b.id - a.id)
        setOrders(sorted)
      }

      if (resellersRes.ok) {
        const resellers = await resellersRes.json()
        const shopMap: Record<string, string> = {}
        resellers.forEach((r: any) => {
          if (r.shopId != null) shopMap[String(r.shopId)] = r.shopName || '-'
        })
        setShops(shopMap)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // ✅ ดึงรายการสินค้าในออเดอร์
  const fetchOrderItems = async (orderId: number) => {
    setLoadingItems(true)
    try {
      const res = await fetch(`http://localhost:8080/api/admin/orders/${orderId}/items`)
      if (res.ok) setOrderItems(await res.json())
      else setOrderItems([])
    } catch {
      setOrderItems([])
    } finally {
      setLoadingItems(false)
    }
  }

  const openOrderDetail = (order: Order) => {
    setSelectedOrder(order)
    fetchOrderItems(order.id)
  }

  useEffect(() => { fetchOrders() }, [])
  useEffect(() => {
    const interval = setInterval(fetchOrders, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleShip = async (id: number) => {
    if (!confirm('ยืนยันการจัดส่งออเดอร์นี้? (ระบบจะโอนกำไรเข้ากระเป๋าตัวแทนทันที)')) return
    try {
      const res = await fetch(`http://localhost:8080/api/admin/orders/${id}/ship`, { method: 'PUT' })
      if (res.ok) { alert('อัปเดตสถานะเป็น "จัดส่งแล้ว" สำเร็จ!'); fetchOrders() }
      else alert(await res.text())
    } catch { alert('เกิดข้อผิดพลาดในการเชื่อมต่อ') }
  }

  const handleComplete = async (id: number) => {
    if (!confirm('ยืนยันว่าลูกค้ารับสินค้าและออเดอร์นี้เสร็จสิ้นแล้ว?')) return
    try {
      const res = await fetch(`http://localhost:8080/api/admin/orders/${id}/complete`, { method: 'PUT' })
      if (res.ok) { alert('ออเดอร์เสร็จสิ้นสมบูรณ์!'); fetchOrders() }
      else alert(await res.text())
    } catch { alert('เกิดข้อผิดพลาดในการเชื่อมต่อ') }
  }

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount || 0)

  const formatDate = (dt: any) => {
    if (!dt) return '-'
    let date: Date
    if (Array.isArray(dt)) {
      const [year, month, day, hour = 0, min = 0] = dt
      date = new Date(year, month - 1, day, hour, min)
    } else {
      date = new Date(dt)
    }
    return date.toLocaleString('th-TH', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const filteredOrders = orders.filter(o =>
    (o.orderNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (o.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (shops[String(o.shopId)]?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500 mt-1">จัดการคำสั่งซื้อและสถานะการจัดส่ง</p>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="ค้นหาจาก เลขออเดอร์, ชื่อลูกค้า หรือชื่อร้าน..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 rounded-xl border-gray-200"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm border-gray-100 overflow-hidden rounded-2xl">
        <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-sky-600" />
            </div>
            ออเดอร์ทั้งหมด ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600">เลขที่ออเดอร์</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600">ร้านค้า</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600">ลูกค้า</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">จำนวน</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">ยอดรวม</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-right">กำไรตัวแทน</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">สถานะ</th>
                  <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4" />
                        กำลังโหลดข้อมูล...
                      </div>
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-500">
                      ไม่พบข้อมูลคำสั่งซื้อ
                    </td>
                  </tr>
                ) : filteredOrders.map((order, index) => (
                  <tr
                    key={order.id}
                    className={`border-b border-gray-50 hover:bg-sky-50/30 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}
                  >
                    {/* ✅ คอลัมน์ เลขที่ออเดอร์ + ปุ่มดูสินค้า */}
                    <td className="py-4 px-6">
                      <p className="font-medium text-sky-700">{order.orderNumber || `#${order.id}`}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
                      <button
                        onClick={() => openOrderDetail(order)}
                        className="text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1 mt-1"
                      >
                        <Eye className="w-3 h-3" /> ดูสินค้า
                      </button>
                    </td>

                    {/* ✅ แก้แล้ว: ลบคอลัมน์ซ้ำออก เหลือแค่อันเดียว */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5">
                        <Store className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span className="text-sm font-medium text-gray-700">
                          {shops[String(order.shopId)] || `ร้าน #${order.shopId}`}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <p className="font-medium text-gray-900">{order.customerName || '-'}</p>
                      {order.customerPhone && (
                        <p className="text-xs text-gray-400">{order.customerPhone}</p>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center text-gray-700 font-medium">
                      {order.quantity ?? '-'} ชิ้น
                    </td>
                    <td className="py-4 px-6 text-right font-semibold text-gray-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-4 px-6 text-right font-semibold text-emerald-600">
                      {formatCurrency(order.resellerProfit)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {(order.status === 'pending' || order.status === 'รอดำเนินการ' || order.status === 'รอชำระเงิน') && (
                        <Badge className="bg-amber-100 text-amber-700 border-amber-200 px-3 py-1">รอจัดส่ง</Badge>
                      )}
                      {(order.status === 'shipped' || order.status === 'กำลังจัดส่ง') && (
                        <Badge className="bg-sky-100 text-sky-700 border-sky-200 px-3 py-1">จัดส่งแล้ว</Badge>
                      )}
                      {(order.status === 'completed' || order.status === 'จัดส่งแล้ว') && (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 px-3 py-1">เสร็จสิ้น</Badge>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {(order.status === 'pending' || order.status === 'รอดำเนินการ' || order.status === 'รอชำระเงิน') && (
                          <Button
                            size="sm"
                            onClick={() => handleShip(order.id)}
                            className="bg-sky-500 hover:bg-sky-600 text-white shadow-sm"
                          >
                            <Truck className="w-4 h-4 mr-1.5" /> จัดส่ง
                          </Button>
                        )}
                        {(order.status === 'shipped' || order.status === 'กำลังจัดส่ง') && (
                          <Button
                            size="sm"
                            onClick={() => handleComplete(order.id)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
                          >
                            <CheckCircle className="w-4 h-4 mr-1.5" /> เสร็จสิ้น
                          </Button>
                        )}
                        {(order.status === 'completed' || order.status === 'จัดส่งแล้ว') && (
                          <span className="text-sm font-medium text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">
                            จบรอบบิล
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ✅ Dialog แสดงรายการสินค้าในออเดอร์ */}
      <Dialog open={!!selectedOrder} onOpenChange={() => { setSelectedOrder(null); setOrderItems([]) }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-sky-600" />
              รายการสินค้า — {selectedOrder?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              {selectedOrder?.customerName} · {shops[String(selectedOrder?.shopId)] || `ร้าน #${selectedOrder?.shopId}`}
            </DialogDescription>
          </DialogHeader>

          {loadingItems ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : orderItems.length === 0 ? (
            <p className="text-center text-gray-400 py-8">ไม่พบรายการสินค้า</p>
          ) : (
            <div className="space-y-2">
              {orderItems.map((item, i) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <p className="font-medium text-gray-800">สินค้า #{item.productId}</p>
                    <p className="text-xs text-gray-400">จำนวน {item.quantity} ชิ้น · ราคาต่อชิ้น {formatCurrency(item.sellingPrice)}</p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(item.sellingPrice * item.quantity)}
                  </p>
                </div>
              ))}
              <div className="border-t pt-3 flex justify-between font-bold text-gray-900">
                <span>รวมทั้งหมด</span>
                <span>{formatCurrency(selectedOrder?.totalAmount ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm text-emerald-600 font-medium">
                <span>กำไรตัวแทน</span>
                <span>+{formatCurrency(selectedOrder?.resellerProfit ?? 0)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}