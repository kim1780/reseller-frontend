'use client'

import { useState } from 'react'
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
import { useShopOrders, useOrderItems, useUpdateOrderStatus } from '@/hooks/use-queries'
import { Search, ShoppingCart, Eye, Truck, Package, CheckCircle, Clock, XCircle } from 'lucide-react'

export default function ResellerOrders() {
  const { user, isLoading: authLoading } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 10

  const { data: orders = [], isLoading } = useShopOrders(user?.shopId)
  const { data: orderItems = [], isLoading: itemsLoading } = useOrderItems(selectedOrder?.id ?? null, user?.shopId)
  const updateStatusMutation = useUpdateOrderStatus()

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
    try {
      await updateStatusMutation.mutateAsync({ shopId: user.shopId, orderId, status: newStatus })
      setSelectedOrder(null)
    } catch {
      alert('เชื่อมต่อ Server ไม่ได้')
    }
  }

  const filteredOrders = orders.filter((o: any) => {
    const matchSearch = o.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = statusFilter === 'all' || o.status === statusFilter
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filteredOrders.length / PAGE_SIZE)
  const paginatedOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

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
  const pendingOrders = orders.filter((o: any) => o.status !== 'จัดส่งแล้ว' && o.status !== 'completed' && o.status !== 'cancelled').length
  const deliveredOrders = orders.filter((o: any) => o.status === 'จัดส่งแล้ว' || o.status === 'completed').length
  const totalProfit = orders
    .filter((o: any) => o.status === 'จัดส่งแล้ว' || o.status === 'completed')
    .reduce((sum: number, o: any) => sum + (o.resellerProfit ?? 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Orders</h1>
        <p className="text-muted-foreground">ออเดอร์ทั้งหมดของร้านคุณ</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'ทั้งหมด', value: totalOrders, color: 'bg-primary/10', icon: <ShoppingCart className="w-5 h-5 text-primary" /> },
          { label: 'รอดำเนินการ', value: pendingOrders, color: 'bg-amber-500/10', icon: <Clock className="w-5 h-5 text-amber-500" /> },
          { label: 'จัดส่งแล้ว', value: deliveredOrders, color: 'bg-emerald-500/10', icon: <CheckCircle className="w-5 h-5 text-emerald-500" /> },
        ].map((s, i) => (
          <Card key={i} className="border border-border shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${s.color} rounded-lg flex items-center justify-center`}>{s.icon}</div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-bold text-foreground">{isLoading ? '...' : s.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-2xl overflow-hidden relative">
          <CardContent className="p-4 relative">
            <p className="text-xs text-pink-100">กำไรรวม</p>
            <p className="text-xl font-bold">{isLoading ? '...' : formatCurrency(totalProfit)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="border border-border shadow-sm rounded-2xl">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="ค้นหาออเดอร์..." value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }} className="pl-10 border-border bg-background" />
            </div>
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-44 border-border bg-background">
                <SelectValue placeholder="สถานะ" />
              </SelectTrigger>
              <SelectContent className="border-border">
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
      <Card className="border border-border shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="pb-3 bg-muted/30 border-b border-border">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            รายการออเดอร์ ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted-foreground">กำลังโหลด...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">ไม่มีออเดอร์</p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedOrders.map((order: any) => (
                <div key={order.id}
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-xl hover:bg-accent/50 transition-colors border border-border/50">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-primary">{order.orderNumber}</span>
                      {getStatusBadge(order.status)}
                    </div>
                    <p className="text-sm text-foreground/80 font-medium">{order.customerName}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-bold text-foreground">{formatCurrency(order.totalAmount)}</p>
                    <p className="text-sm text-emerald-500 font-bold">+{formatCurrency(order.resellerProfit)}</p>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)}
                      className="mt-1 text-primary hover:bg-primary/10 rounded-lg">
                      <Eye className="w-4 h-4 mr-1" />ดูรายละเอียด
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4 mt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                แสดง {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredOrders.length)} จาก {filteredOrders.length} รายการ
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} className="rounded-lg border-border bg-background hover:bg-muted text-foreground">
                  ก่อนหน้า
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(p)}
                    className={`rounded-lg w-9 ${p === page ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border-border bg-background hover:bg-muted text-foreground'}`}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="rounded-lg border-border bg-background hover:bg-muted text-foreground">
                  ถัดไป
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>รายละเอียดออเดอร์ {selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>ข้อมูลออเดอร์และสถานะการจัดส่ง</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-sm">สถานะ</span>
                {getStatusBadge(selectedOrder.status)}
              </div>

              {/* ข้อมูลลูกค้า */}
               <div className="bg-muted rounded-xl p-4 space-y-1 border border-border">
                <p className="text-xs text-muted-foreground mb-2 font-medium">ข้อมูลลูกค้า</p>
                <p className="font-semibold text-foreground">{selectedOrder.customerName}</p>
                <p className="text-sm text-muted-foreground">{selectedOrder.customerPhone}</p>
                <p className="text-sm text-foreground/80">{selectedOrder.customerAddress}</p>
              </div>

              {/* รายการสินค้า */}
              <div>
                <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1 font-medium uppercase tracking-wider">
                  <Package className="w-4 h-4" /> รายการสินค้า
                </p>
                {itemsLoading ? (
                  <div className="py-4 flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary/50 border-t-primary rounded-full animate-spin" />
                    <span className="text-sm text-muted-foreground">กำลังโหลดรายการสินค้า...</span>
                  </div>
                ) : orderItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2 text-center bg-muted rounded-lg">ไม่พบรายการสินค้า</p>
                ) : (
                  <div className="space-y-2">
                    {orderItems.map((item: any) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl border border-border/50">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName}
                            className="w-10 h-10 rounded-lg object-cover border border-border" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                            <Package className="w-4 h-4 text-muted-foreground/30" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground text-sm truncate">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">{item.quantity} ชิ้น × {formatCurrency(item.sellingPrice)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-foreground text-sm">
                            {formatCurrency(item.sellingPrice * item.quantity)}
                          </p>
                          <p className="text-xs text-emerald-500 font-bold">
                            +{formatCurrency((item.sellingPrice - item.costPrice) * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

               {/* สรุปยอด */}
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-sm font-medium">จำนวนรวม</span>
                  <span className="font-medium">{selectedOrder.quantity} ชิ้น</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-sm font-medium">ยอดรวม</span>
                  <span className="font-black text-lg">{formatCurrency(selectedOrder.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-500">
                  <span className="font-medium">กำไรของคุณ</span>
                  <span className="font-black text-lg">+{formatCurrency(selectedOrder.resellerProfit)}</span>
                </div>
              </div>

              <p className="text-xs text-gray-400">สั่งซื้อเมื่อ: {formatDateTime(selectedOrder.createdAt)}</p>

              {selectedOrder.status !== 'จัดส่งแล้ว' && selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
                <div className="flex gap-2 pt-2 border-t">
                  <Button
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'จัดส่งแล้ว')}
                    disabled={updateStatusMutation.isPending}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    {updateStatusMutation.isPending ? 'กำลังอัปเดต...' : 'ยืนยันจัดส่งแล้ว (โอนกำไรเข้า Wallet)'}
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