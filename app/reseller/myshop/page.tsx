'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency } from '@/lib/mock-data'
import { useShopProducts, useUpdateProductPrice, useDeleteShopProduct } from '@/hooks/use-queries'
import { Store, Package, Pencil, Trash2, Link as LinkIcon, TrendingUp, Copy, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'

export default function ResellerMyShop() {
  const { user, isLoading: authLoading } = useAuth()
  const [editingProduct, setEditingProduct] = useState<any | null>(null)
  const [newPrice, setNewPrice] = useState(0)
  const [copied, setCopied] = useState(false)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 10

  const { data: shopProducts = [], isLoading } = useShopProducts(user?.shopId)
  const updatePriceMutation = useUpdateProductPrice()
  const deleteMutation = useDeleteShopProduct()

  const shopLink = typeof window !== 'undefined'
    ? `${window.location.origin}/shop/${user?.shopSlug}`
    : `/shop/${user?.shopSlug}`

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  const totalPotentialProfit = shopProducts.reduce((sum: number, sp: any) => {
    return sum + (sp.sellingPrice - sp.costPrice) * sp.stock
  }, 0)

  const totalPages = Math.ceil(shopProducts.length / PAGE_SIZE)
  const paginatedProducts = shopProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const copyLink = () => {
    navigator.clipboard.writeText(shopLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleUpdatePrice = async () => {
    if (!editingProduct || newPrice <= 0 || !user.shopId) return
    try {
      await updatePriceMutation.mutateAsync({ shopId: user.shopId, shopProductId: editingProduct.shopProductId, sellingPrice: newPrice })
      setEditingProduct(null)
    } catch (e: any) {
      alert(e.message || 'เชื่อมต่อ Server ไม่ได้')
    }
  }

  const handleDelete = async (shopProductId: number) => {
    if (!confirm('ต้องการลบสินค้านี้ออกจากร้านหรือไม่?') || !user.shopId) return
    try {
      await deleteMutation.mutateAsync({ shopId: user.shopId, shopProductId })
    } catch (e: any) {
      alert(e.message || 'เชื่อมต่อ Server ไม่ได้')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Shop</h1>
        <p className="text-muted-foreground">จัดการสินค้าในร้านของคุณ</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-0 shadow-sm bg-gradient-to-r from-pink-500/10 to-primary/10 rounded-2xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-background rounded-xl flex items-center justify-center shadow-sm border border-border">
                  <LinkIcon className="w-6 h-6 text-pink-500" />
                </div>
                <div>
                  <p className="font-medium text-foreground">ลิ้งก์หน้าร้าน</p>
                  <p className="text-sm text-muted-foreground">{shopLink}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyLink} className="bg-background border-border hover:bg-muted rounded-xl">
                  <Copy className="w-4 h-4 mr-1" />
                  {copied ? 'คัดลอกแล้ว!' : 'คัดลอก'}
                </Button>
                <Button size="sm" className="bg-pink-500 hover:bg-pink-600 text-white rounded-xl shadow-md" onClick={() => window.open(shopLink, '_blank')}>
                  <ArrowUpRight className="w-4 h-4 mr-1" />เปิดร้าน
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-sm rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">กำไรรวมหากขายได้ทั้งหมด</p>
                <p className="text-xl font-bold text-emerald-500">{formatCurrency(totalPotentialProfit)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-border shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="pb-3 bg-muted/30 border-b border-border">
          <CardTitle className="text-lg flex items-center gap-2">
            <Store className="w-5 h-5 text-primary" />
            สินค้าในร้าน ({shopProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted-foreground">กำลังโหลด...</p>
            </div>
          ) : shopProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">ยังไม่มีสินค้าในร้าน</p>
              <Button onClick={() => window.location.href = '/reseller/products'} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                เพิ่มสินค้า
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">สินค้า</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground text-sm">ราคาทุน</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground text-sm">ราคาขาย</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground text-sm">กำไร/ชิ้น</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-sm">สต๊อก</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground text-sm">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.map((sp: any) => {
                    const profit = sp.sellingPrice - sp.costPrice
                    return (
                      <tr key={sp.shopProductId} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4 text-sm">
                          <div className="flex items-center gap-3">
                            {sp.imageUrl ? (
                              <img
                                src={sp.imageUrl}
                                alt={sp.productName}
                                className="w-12 h-12 rounded-lg object-cover shadow-sm border border-border"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                                <Package className="w-6 h-6 text-muted-foreground/30" />
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-foreground">{sp.productName}</p>
                              <p className="text-xs text-muted-foreground">{sp.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right text-muted-foreground text-sm">{formatCurrency(sp.costPrice)}</td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-bold text-primary">{formatCurrency(sp.sellingPrice)}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge className={profit > 0 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-destructive/10 text-destructive border-destructive/20'}>
                            {profit > 0 ? '+' : ''}{formatCurrency(profit)}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-center text-muted-foreground text-sm font-medium">{sp.stock}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <Button variant="ghost" size="sm"
                              onClick={() => { setEditingProduct(sp); setNewPrice(sp.sellingPrice) }}
                              className="text-primary hover:bg-primary/10">
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm"
                              onClick={() => handleDelete(sp.shopProductId)}
                              className="text-destructive hover:bg-destructive/10">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4 mt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                แสดง {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, shopProducts.length)} จาก {shopProducts.length} รายการ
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
                    className={`rounded-lg w-9 ${p === page ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border-border bg-background hover:bg-muted text-foreground'}`}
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

      {/* Edit Price Dialog */}
      <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>แก้ไขราคาขาย</DialogTitle>
            <DialogDescription>ปรับราคาขายสินค้าในร้านของคุณ</DialogDescription>
          </DialogHeader>
          {editingProduct && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-xl border border-border">
                <div className="w-16 h-16 bg-background rounded-lg flex items-center justify-center border border-border">
                  <Package className="w-8 h-8 text-muted-foreground/30" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{editingProduct.productName}</h3>
                  <p className="text-sm text-muted-foreground">ราคาทุน: {formatCurrency(editingProduct.costPrice)}</p>
                  <p className="text-xs text-orange-500 font-medium">ราคาขั้นต่ำ: {formatCurrency(editingProduct.minPrice)}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">ราคาขายใหม่</label>
                <Input type="number" value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  min={editingProduct.minPrice} className="mt-1 border-border bg-background text-foreground" />
              </div>
              {newPrice >= editingProduct.minPrice && (
                <div className="p-4 bg-emerald-500/10 rounded-xl flex justify-between">
                  <span className="text-emerald-500 dark:text-emerald-400 font-medium">กำไรต่อชิ้น</span>
                  <span className="font-bold text-emerald-500 dark:text-emerald-400">{formatCurrency(newPrice - editingProduct.costPrice)}</span>
                </div>
              )}
              {newPrice > 0 && newPrice < editingProduct.minPrice && (
                <div className="p-3 bg-destructive/10 rounded-xl border border-destructive/20">
                  <p className="text-destructive text-sm font-medium">ราคาต้องไม่ต่ำกว่าราคาขั้นต่ำ {formatCurrency(editingProduct.minPrice)}</p>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingProduct(null)} className="flex-1 rounded-xl">ยกเลิก</Button>
                <Button onClick={handleUpdatePrice}
                  disabled={newPrice < editingProduct.minPrice || updatePriceMutation.isPending}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-md">
                  {updatePriceMutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}