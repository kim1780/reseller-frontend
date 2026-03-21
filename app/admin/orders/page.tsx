'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from '@/components/ui/dialog'
import { Search, ShoppingCart, Truck, CheckCircle, Store, Eye, Package, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  useAdminOrdersData, useOrderItems, useShipOrder, useCompleteOrder
} from '@/hooks/use-queries'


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

const PAGE_SIZE = 10

export default function AdminOrders() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useAdminOrdersData(page - 1, PAGE_SIZE)
  const { data: orderItems = [], isLoading: loadingItems } = useOrderItems(selectedOrder?.id ?? null)
  const shipOrder = useShipOrder()
  const completeOrder = useCompleteOrder()

  const orders: Order[] = data?.orders ?? []
  const resellers: any[] = data?.resellers ?? []
  const totalOrders = data?.totalOrders ?? 0
  const totalPages = data?.totalPages ?? 1

  const shops: Record<string, string> = {}
  resellers.forEach((r: any) => {
    if (r.shopId != null) shops[String(r.shopId)] = r.shopName || '-'
  })

  const handleShip = async (id: number) => {
    if (!confirm('ยืนยันการจัดส่งออเดอร์นี้? (ระบบจะโอนกำไรเข้ากระเป๋าตัวแทนทันที)')) return
    try {
      await shipOrder.mutateAsync(id)
      alert('อัปเดตสถานะเป็น "จัดส่งแล้ว" สำเร็จ!')
    } catch { alert('เกิดข้อผิดพลาดในการเชื่อมต่อ') }
  }

  const handleComplete = async (id: number) => {
    if (!confirm('ยืนยันว่าลูกค้ารับสินค้าและออเดอร์นี้เสร็จสิ้นแล้ว?')) return
    try {
      await completeOrder.mutateAsync(id)
      alert('ออเดอร์เสร็จสิ้นสมบูรณ์!')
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

  const isPending = (s: string) => s === 'pending' || s === 'รอดำเนินการ' || s === 'รอชำระเงิน'
  const isShipped = (s: string) => s === 'shipped' || s === 'กำลังจัดส่ง'
  const isCompleted = (s: string) => s === 'completed' || s === 'จัดส่งแล้ว'

  const statusCounts = {
    all: orders.length,
    pending: orders.filter(o => isPending(o.status)).length,
    shipped: orders.filter(o => isShipped(o.status)).length,
    completed: orders.filter(o => isCompleted(o.status)).length,
  }

  const filtered = orders.filter(o => {
    const matchSearch = !searchTerm ||
      (o.orderNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (o.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (shops[String(o.shopId)]?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    const matchStatus =
      statusFilter === 'all' ||
      (statusFilter === 'pending' && isPending(o.status)) ||
      (statusFilter === 'shipped' && isShipped(o.status)) ||
      (statusFilter === 'completed' && isCompleted(o.status))
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Orders</h1>
        <p className="text-muted-foreground mt-1">จัดการคำสั่งซื้อและสถานะการจัดส่ง</p>
      </div>

      <Card className="border border-border shadow-sm rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="ค้นหาจาก เลขออเดอร์, ชื่อลูกค้า หรือชื่อร้าน..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
              className="pl-12 h-12 rounded-xl border-border bg-background"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { key: 'all', label: 'ทั้งหมด', color: 'bg-muted text-muted-foreground border-border hover:bg-accent', active: 'bg-primary text-primary-foreground border-primary' },
              { key: 'pending', label: 'รอจัดส่ง', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20', active: 'bg-amber-500 text-white border-amber-500' },
              { key: 'shipped', label: 'จัดส่งแล้ว', color: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 hover:bg-sky-500/20', active: 'bg-sky-500 text-white border-sky-500' },
              { key: 'completed', label: 'เสร็จสิ้น', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20', active: 'bg-emerald-500 text-white border-emerald-500' },
            ] as const).map(tab => (
              <button
                key={tab.key}
                onClick={() => { setStatusFilter(tab.key); setPage(1) }}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${statusFilter === tab.key ? tab.active : tab.color
                  }`}
              >
                {tab.label}
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${statusFilter === tab.key ? 'bg-primary-foreground/20' : 'bg-foreground/5'
                  }`}>
                  {statusCounts[tab.key]}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm border-border overflow-hidden rounded-2xl">
        <CardHeader className="bg-muted/30 border-b border-border pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-primary" />
            </div>
            ออเดอร์ทั้งหมด ({totalOrders.toLocaleString()})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/20 border-b border-border">
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">เลขที่ออเดอร์</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">ร้านค้า</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">ลูกค้า</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-center">จำนวน</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-right">ยอดรวม</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-right">กำไรตัวแทน</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-center">สถานะ</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                        กำลังโหลดข้อมูล...
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-muted-foreground">ไม่พบข้อมูลคำสั่งซื้อ</td>
                  </tr>
                ) : filtered.map((order, index) => (
                  <tr
                    key={order.id}
                    className={`border-b border-border hover:bg-accent/50 transition-colors ${index % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}
                  >
                    <td className="py-4 px-6">
                      <p className="font-medium text-primary">{order.orderNumber || `#${order.id}`}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDate(order.createdAt)}</p>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1 mt-1"
                      >
                        <Eye className="w-3 h-3" /> ดูสินค้า
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5">
                        <Store className="w-4 h-4 text-primary opacity-60 shrink-0" />
                        <span className="text-sm font-medium text-foreground">
                          {shops[String(order.shopId)] || `ร้าน #${order.shopId}`}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-medium text-foreground">{order.customerName || '-'}</p>
                      {order.customerPhone && (
                        <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center text-muted-foreground font-medium">
                      {order.quantity ?? '-'} ชิ้น
                    </td>
                    <td className="py-4 px-6 text-right font-semibold text-foreground">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-4 px-6 text-right font-semibold text-emerald-500">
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
                          <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">จบรอบบิล</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                หน้า {page} จาก {totalPages.toLocaleString()} ({totalOrders.toLocaleString()} รายการ)
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(1)} disabled={page === 1} className="rounded-lg">
                  «
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} className="rounded-lg">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                {Array.from({ length: 5 }, (_, i) => {
                  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
                  return start + i
                }).filter(p => p >= 1 && p <= totalPages).map(p => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(p)}
                    className={`rounded-lg w-9 ${p === page ? 'bg-primary hover:bg-primary/90 text-primary-foreground border-primary' : ''}`}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="rounded-lg">
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(totalPages)} disabled={page === totalPages} className="rounded-lg">
                  »
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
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
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : orderItems.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">ไม่พบรายการสินค้า</p>
          ) : (
            <div className="space-y-2">
              {orderItems.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                  <div>
                    <p className="font-medium text-foreground">สินค้า #{item.productId}</p>
                    <p className="text-xs text-muted-foreground">จำนวน {item.quantity} ชิ้น · ราคาต่อชิ้น {formatCurrency(item.sellingPrice)}</p>
                  </div>
                  <p className="font-semibold text-foreground">{formatCurrency(item.sellingPrice * item.quantity)}</p>
                </div>
              ))}
              <div className="border-t border-border pt-3 flex justify-between font-bold text-foreground">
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