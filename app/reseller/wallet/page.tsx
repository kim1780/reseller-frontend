'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency, formatDateTime } from '@/lib/mock-data'
import { useWallet } from '@/hooks/use-queries'
import { Wallet, TrendingUp, ArrowUpRight, History, Info, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ResellerWallet() {
  const { user } = useAuth()
  const { data: walletData, isLoading } = useWallet(user?.shopId)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 10

  if (!user) return null

  const totalBalance = walletData?.totalBalance ?? 0
  const history = walletData?.history ?? []
  const totalTransactions = history.length
  const avgProfit = totalTransactions > 0 ? history.reduce((s: number, t: any) => s + (t.amount ?? 0), 0) / totalTransactions : 0

  const totalPages = Math.ceil(history.length / PAGE_SIZE)
  const paginatedHistory = history.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-3xl font-bold text-foreground">Wallet</h1>
          <Sparkles className="w-6 h-6 text-pink-500" />
        </div>
        <p className="text-muted-foreground">กำไรสะสมและประวัติการรับเงิน</p>
      </div>

      <div className="bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-primary/10 border border-border/50 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center shrink-0">
          <Info className="w-5 h-5 text-pink-500" />
        </div>
        <div>
          <p className="font-semibold text-foreground mb-1">หมายเหตุ</p>
          <p className="text-sm text-muted-foreground">
            กำไรจะเข้า Wallet เมื่อกดยืนยัน <strong>"จัดส่งแล้ว"</strong> ในหน้า Orders เท่านั้น
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Card className="border-0 shadow-lg shadow-primary/20 bg-gradient-to-br from-pink-500 via-pink-600 to-purple-700 text-white overflow-hidden relative rounded-2xl lg:col-span-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-pink-100 text-sm font-medium">ยอดกำไรสะสม</p>
                <p className="text-4xl font-black mt-2">{isLoading ? '...' : formatCurrency(totalBalance)}</p>
                <div className="flex items-center gap-1 mt-3 bg-white/10 w-fit px-2 py-0.5 rounded-full">
                  <ArrowUpRight className="w-3 h-3 text-emerald-300" />
                  <span className="text-emerald-300 text-[10px] font-bold uppercase tracking-wider">กำลังเพิ่มขึ้น</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/30">
                <Wallet className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-sm rounded-2xl bg-background hover:bg-muted/50 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">กำไรเฉลี่ย/ครั้ง</p>
                <p className="text-3xl font-bold text-foreground mt-2">{isLoading ? '...' : formatCurrency(avgProfit)}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-sm rounded-2xl bg-background hover:bg-muted/50 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">ธุรกรรมทั้งหมด</p>
                <p className="text-3xl font-bold text-foreground mt-2">{isLoading ? '...' : totalTransactions}</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <History className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card className="border border-border shadow-sm rounded-2xl overflow-hidden bg-background">
        <CardHeader className="pb-4 bg-muted/30 border-b border-border">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 bg-pink-500/10 rounded-lg flex items-center justify-center">
              <History className="w-4 h-4 text-pink-500" />
            </div>
            ประวัติการรับกำไร
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <p className="text-center text-muted-foreground py-12">กำลังโหลด...</p>
          ) : history.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
                <Wallet className="w-10 h-10 text-muted-foreground/30" />
              </div>
              <p className="text-foreground font-medium">ยังไม่มีธุรกรรม</p>
              <p className="text-sm text-muted-foreground mt-1">กดยืนยัน "จัดส่งแล้ว" ในหน้า Orders เพื่อรับกำไร</p>
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedHistory.map((txn: any) => (
                <div key={txn.id} className="flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 rounded-xl transition-colors border border-border/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                      <ArrowUpRight className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">กำไรจากออเดอร์ #{txn.orderId}</p>
                      <p className="text-sm text-muted-foreground">{formatDateTime(txn.createdAt)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-emerald-500">+{formatCurrency(txn.amount)}</p>
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">รับกำไร</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4 mt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                แสดง {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, history.length)} จาก {history.length} รายการ
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} className="rounded-lg border-border bg-background hover:bg-muted text-foreground">
                  <ChevronLeft className="w-4 h-4 mr-1" />ก่อนหน้า
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(p)}
                    className={`rounded-lg w-9 ${p === page ? 'bg-emerald-500 text-white hover:bg-emerald-600 border-emerald-500' : 'border-border bg-background hover:bg-muted text-foreground'}`}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="rounded-lg border-border bg-background hover:bg-muted text-foreground">
                  ถัดไป<ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-emerald-500/10 via-emerald-600/10 to-teal-500/10 rounded-2xl overflow-hidden border border-border/50">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-bold text-foreground text-lg mb-1">สรุปรายได้</h3>
                <p className="text-sm text-muted-foreground">
                  กำไรสะสมทั้งหมด <span className="font-bold text-emerald-500">{formatCurrency(totalBalance)}</span> จาก {totalTransactions} ธุรกรรม
                </p>
              </div>
            </div>
            <div className="text-right bg-background/40 backdrop-blur-md rounded-2xl px-8 py-5 border border-white/10 shadow-inner">
              <p className="text-xs text-muted-foreground mb-1 uppercase tracking-widest font-bold">ยอดสะสมปัจจุบัน</p>
              <p className="text-4xl font-black text-emerald-500">{formatCurrency(totalBalance)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}