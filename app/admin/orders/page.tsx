'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, ShoppingCart, Truck, CheckCircle, Package } from 'lucide-react'

interface Order {
  id: number;
  orderNumber: string;      // ✅ เพิ่ม
  customerName: string;     // ✅ เพิ่ม
  customerPhone: string;    // ✅ เพิ่ม
  customerAddress: string;  // ✅ เพิ่ม
  quantity: number;         // ✅ เพิ่ม
  totalAmount: number;
  resellerProfit: number;
  status: string;
  createdAt: string;        // ✅ เพิ่ม
  shopId: number;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      const res = await fetch('http://localhost:8080/api/admin/orders/all')
      if (res.ok) {
        const data = await res.json()
        // ✅ sort ด้วย createdAt ใหม่ก่อน (fallback เป็น id)
        const sorted = data.sort((a: Order, b: Order) => {
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          }
          return b.id - a.id
        })
        setOrders(sorted)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchOrders() }, [])

  // ✅ Auto-refresh ทุก 30 วินาที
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

  const formatDate = (dt: string) => {
    if (!dt) return '-'
    return new Date(dt).toLocaleString('th-TH', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const filteredOrders = orders.filter(o =>
    (o.orderNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (o.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500 mt-1">จัดการคำสั่งซื้อและสถานะการจัดส่ง</p>
      </div>

      {/* Search */}
      <Card className="border border-gray-100 shadow-sm rounded-2xl">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="ค้นหาจาก เลขที่ออเดอร์ หรือ ชื่อลูกค้า..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 rounded-xl border-gray-200"
            />
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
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
                    <td colSpan={7} className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4" />
                        กำลังโหลดข้อมูล...
                      </div>
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-500">ไม่พบข้อมูลคำสั่งซื้อ</td>
                  </tr>
                ) : filteredOrders.map((order, index) => (
                  <tr
                    key={order.id}
                    className={`border-b border-gray-50 hover:bg-sky-50/30 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}
                  >
                    {/* ✅ เลขที่ออเดอร์ — ใช้ orderNumber จริง */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <Package className="w-5 h-5 text-gray-400" />
                        <div>
                          <span className="font-mono font-semibold text-sky-600 block">
                            {order.orderNumber || `ORD-${order.id}`}
                          </span>
                          <span className="text-xs text-gray-400">{formatDate(order.createdAt)}</span>
                        </div>
                      </div>
                    </td>

                    {/* ✅ ชื่อลูกค้า + เบอร์โทร */}
                    <td className="py-4 px-6">
                      <p className="font-medium text-gray-900">{order.customerName || '-'}</p>
                      {order.customerPhone && (
                        <p className="text-xs text-gray-400">{order.customerPhone}</p>
                      )}
                    </td>

                    {/* จำนวน */}
                    <td className="py-4 px-6 text-center text-gray-700 font-medium">
                      {order.quantity ?? '-'} ชิ้น
                    </td>

                    {/* ยอดรวม */}
                    <td className="py-4 px-6 text-right font-semibold text-gray-900">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    {/* กำไรตัวแทน */}
                    <td className="py-4 px-6 text-right font-semibold text-emerald-600">
                      {formatCurrency(order.resellerProfit)}
                    </td>

                    {/* สถานะ */}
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

                    {/* จัดการ */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {(order.status === 'pending' || order.status === 'รอดำเนินการ' || order.status === 'รอชำระเงิน') && (
                          <Button size="sm" onClick={() => handleShip(order.id)} className="bg-sky-500 hover:bg-sky-600 text-white shadow-sm">
                            <Truck className="w-4 h-4 mr-1.5" /> จัดส่ง
                          </Button>
                        )}
                        {(order.status === 'shipped' || order.status === 'กำลังจัดส่ง') && (
                          <Button size="sm" onClick={() => handleComplete(order.id)} className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm">
                            <CheckCircle className="w-4 h-4 mr-1.5" /> เสร็จสิ้น
                          </Button>
                        )}
                        {(order.status === 'completed' || order.status === 'จัดส่งแล้ว') && (
                          <span className="text-sm font-medium text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">จบรอบบิล</span>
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
    </div>
  )
}