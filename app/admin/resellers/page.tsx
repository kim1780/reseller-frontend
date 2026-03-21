'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Users, CheckCircle, XCircle, Search, Mail, Phone, MapPin, Store, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAdminDashboard, useApproveReseller, useRejectReseller } from '@/hooks/use-queries'

interface Reseller {
  id: number
  name: string
  email: string
  phone: string
  address: string
  status: string
  shopName?: string
  shopSlug?: string
  shopId?: number
  createdAt?: string
}

const PAGE_SIZE = 10

export default function AdminResellers() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useAdminDashboard()
  const approveReseller = useApproveReseller()
  const rejectReseller = useRejectReseller()

  const resellers: Reseller[] = data?.resellers ?? []

  const handleApprove = async (id: number) => {
    if (!confirm('ยืนยันการ "อนุมัติ" ตัวแทนคนนี้?')) return
    try {
      await approveReseller.mutateAsync(id)
      alert('อนุมัติตัวแทนเรียบร้อยแล้ว!')
    } catch { alert('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์') }
  }

  const handleReject = async (id: number) => {
    if (!confirm('ยืนยันการ "ปฏิเสธ" ตัวแทนคนนี้?')) return
    try {
      await rejectReseller.mutateAsync(id)
      alert('ปฏิเสธตัวแทนเรียบร้อยแล้ว')
    } catch { alert('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์') }
  }

  const formatDate = (dt?: string) => {
    if (!dt) return '-'
    return new Date(dt).toLocaleString('th-TH', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  const statusCounts = {
    all: resellers.length,
    pending: resellers.filter(r => r.status === 'pending').length,
    approved: resellers.filter(r => r.status === 'approved').length,
    rejected: resellers.filter(r => r.status === 'rejected').length,
  }

  const filtered = resellers
    .filter(r => {
      const matchSearch =
        r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.shopName?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchStatus = statusFilter === 'all' || r.status === statusFilter
      return matchSearch && matchStatus
    })
    .sort((a, b) => a.id - b.id)

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const pendingCount = statusCounts.pending

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Resellers</h1>
        <p className="text-muted-foreground mt-1">จัดการและอนุมัติสิทธิ์ตัวแทนจำหน่าย</p>
      </div>

      {pendingCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-5 py-3 flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
          <p className="text-amber-600 dark:text-amber-400 font-medium text-sm">มีตัวแทนรออนุมัติ <strong>{pendingCount} คน</strong></p>
        </div>
      )}

      <Card className="border border-border shadow-sm rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="ค้นหาชื่อ, อีเมล หรือชื่อร้าน..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
              className="pl-12 h-12 rounded-xl border-border bg-background"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { key: 'all', label: 'ทั้งหมด', color: 'bg-muted text-muted-foreground border-border hover:bg-accent', active: 'bg-primary text-primary-foreground border-primary' },
              { key: 'pending', label: 'รออนุมัติ', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20', active: 'bg-amber-500 text-white border-amber-500' },
              { key: 'approved', label: 'อนุมัติแล้ว', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20', active: 'bg-emerald-500 text-white border-emerald-500' },
              { key: 'rejected', label: 'ปฏิเสธ', color: 'bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20', active: 'bg-destructive text-destructive-foreground border-destructive' },
            ] as const).map(tab => (
              <button
                key={tab.key}
                onClick={() => { setStatusFilter(tab.key); setPage(1) }}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                  statusFilter === tab.key ? tab.active : tab.color
                }`}
              >
                {tab.label}
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                  statusFilter === tab.key ? 'bg-white/20' : 'bg-black/5'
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
              <Users className="w-4 h-4 text-primary" />
            </div>
            รายชื่อตัวแทนทั้งหมด ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/20 border-b border-border">
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">ID</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">ข้อมูลตัวแทน</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">ร้านค้า</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">ติดต่อ & ที่อยู่</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground">วันที่สมัคร</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-center">สถานะ</th>
                  <th className="py-4 px-6 text-sm font-semibold text-muted-foreground text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                      กำลังโหลดข้อมูล...
                    </div>
                  </td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">ไม่พบข้อมูลตัวแทนจำหน่าย</td></tr>
                ) : paginated.map((user, index) => (
                  <tr key={user.id} className={`border-b border-border hover:bg-accent/50 transition-colors ${index % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}>
                    <td className="py-4 px-6">
                      <span className="font-mono text-sm text-muted-foreground bg-muted px-2 py-1 rounded">{user.id}</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center font-bold text-primary">
                          {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <p className="font-semibold text-foreground">{user.name}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {user.shopName ? (
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-primary opacity-60" />
                          <div>
                            <p className="font-medium text-foreground text-sm">{user.shopName}</p>
                            {user.shopSlug && <p className="text-xs text-muted-foreground font-mono">{user.shopSlug}</p>}
                          </div>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">-</span>}
                    </td>
                    <td className="py-4 px-6 space-y-1">
                      <div className="flex items-center text-sm text-muted-foreground"><Mail className="w-4 h-4 mr-2 text-muted-foreground/60" />{user.email}</div>
                      <div className="flex items-center text-sm text-muted-foreground"><Phone className="w-4 h-4 mr-2 text-muted-foreground/60" />{user.phone || '-'}</div>
                      {user.address && (
                        <div className="flex items-start text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4 mr-2 mt-0.5 text-muted-foreground/60 shrink-0" />
                          <span className="line-clamp-1 truncate max-w-[180px]" title={user.address}>{user.address}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
                        <span>{formatDate(user.createdAt)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      {user.status === 'pending' && <Badge className="bg-amber-100 text-amber-700 border-amber-200 px-3 py-1">รออนุมัติ</Badge>}
                      {user.status === 'approved' && <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 px-3 py-1">อนุมัติแล้ว</Badge>}
                      {user.status === 'rejected' && <Badge className="bg-red-100 text-red-700 border-red-200 px-3 py-1">ปฏิเสธ</Badge>}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-2">
                        {user.status === 'pending' ? (
                          <>
                            <Button size="sm" onClick={() => handleApprove(user.id)} className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm rounded-lg">
                              <CheckCircle className="w-4 h-4 mr-1.5" />อนุมัติ
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleReject(user.id)} className="text-destructive hover:bg-destructive/10 border-destructive/20 rounded-lg">
                              <XCircle className="w-4 h-4 mr-1.5" />ปฏิเสธ
                            </Button>
                          </>
                        ) : (
                          <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">ดำเนินการแล้ว</span>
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
                แสดง {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} จาก {filtered.length} รายการ
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} className="rounded-lg">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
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
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}