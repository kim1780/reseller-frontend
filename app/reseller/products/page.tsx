'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency } from '@/lib/mock-data'
import { useResellerProductsData, useAddProductToShop, useUpdateProductPrice } from '@/hooks/use-queries'
import { Search, Package, Plus, TrendingUp, RefreshCw, Pencil, CheckCircle } from 'lucide-react'

export default function ResellerProducts() {
  const { user, isLoading: authLoading } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [sellingPrice, setSellingPrice] = useState(0)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 12

  const { data, isLoading, error: loadError, refetch } = useResellerProductsData(user?.shopId)
  
  const allProducts = data?.centralProducts ?? []
  const myShopProducts = data?.shopProducts ?? []

  const addMutation = useAddProductToShop()
  const updatePriceMutation = useUpdateProductPrice()

  if (authLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!user) return null

  const filteredProducts = allProducts.filter((p: any) =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE)
  const paginatedProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const getMyShopProduct = (productId: number) =>
    myShopProducts.find((sp: any) => sp.productId === productId)

  const handleAddToShop = async () => {
    if (!selectedProduct) return
    if (sellingPrice <= 0) { alert('ราคาขายต้องมากกว่า 0 บาท'); return }
    if (sellingPrice < selectedProduct.minPrice) { alert('ราคาขายห้ามต่ำกว่าราคาขั้นต่ำที่ระบบตั้งไว้'); return }
    if (!user.shopId) return
    try {
      await addMutation.mutateAsync({ shopId: user.shopId, productId: selectedProduct.id, sellingPrice })
      setSelectedProduct(null)
      setSellingPrice(0)
    } catch (e: any) {
      alert(e.message || 'เชื่อมต่อ Server ไม่ได้')
    }
  }

  const handleUpdatePrice = async () => {
    if (!selectedProduct) return
    if (sellingPrice <= 0) { alert('ราคาขายต้องมากกว่า 0 บาท'); return }
    if (sellingPrice < selectedProduct.minPrice) { alert('ราคาขายห้ามต่ำกว่าราคาขั้นต่ำที่ระบบตั้งไว้'); return }
    if (!user.shopId) return
    const shopProduct = getMyShopProduct(selectedProduct.id)
    if (!shopProduct) return
    try {
      await updatePriceMutation.mutateAsync({ shopId: user.shopId, shopProductId: shopProduct.shopProductId, sellingPrice })
      setSelectedProduct(null)
      setSellingPrice(0)
      setEditMode(false)
    } catch (e: any) {
      alert(e.message || 'เชื่อมต่อ Server ไม่ได้')
    }
  }

  const isSaving = addMutation.isPending || updatePriceMutation.isPending

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Products</h1>
        <p className="text-muted-foreground">สินค้ากลาง - เลือกเพิ่มเข้าร้านของคุณ</p>
      </div>

      <Card className="border border-border shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="ค้นหาสินค้า..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }} className="pl-10 border-border bg-background" />
          </div>
        </CardContent>
      </Card>

      {loadError && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-center justify-between">
          <p className="text-destructive text-sm font-medium">❌ {(loadError as Error).message}</p>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="border-destructive/20 text-destructive hover:bg-destructive/10">
            <RefreshCw className="w-4 h-4 mr-1" />ลองใหม่
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-muted-foreground">กำลังโหลดสินค้า...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {paginatedProducts.map((product: any) => {
              const inMyShop = getMyShopProduct(product.id)
            const isOutOfStock = !product.stock || product.stock <= 0
            const potentialProfit = (product.suggestedPrice ?? product.minPrice ?? 0) - (product.costPrice ?? 0)

            return (
              <Card key={product.id} className={`border border-border shadow-sm overflow-hidden bg-background ${isOutOfStock ? 'opacity-60' : ''}`}>
                <div className="h-40 bg-muted flex items-center justify-center relative">
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                    : <Package className="w-16 h-16 text-muted-foreground/30" />}

                  {isOutOfStock && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                      สินค้าหมด
                    </div>
                  )}

                  {inMyShop && !isOutOfStock && (
                    <div className="absolute top-2 left-2 bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> อยู่ในร้านแล้ว
                    </div>
                  )}
                </div>

                <CardContent className="p-4">
                  <div className="mb-2">
                    <Badge className="bg-muted text-muted-foreground text-xs hover:bg-muted border-border">{product.category}</Badge>
                  </div>
                  <h3 className="font-medium text-foreground mb-1">{product.name}</h3>

                  <div className="flex items-center justify-between mb-3 border-b border-border/50 pb-3">
                    <div>
                      <p className="text-xs text-muted-foreground">ราคาทุน</p>
                      <p className="font-bold text-foreground">{formatCurrency(product.costPrice)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">ราคาแนะนำ</p>
                      <p className="font-bold text-primary">{formatCurrency(product.suggestedPrice ?? product.minPrice)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 bg-emerald-500/10 rounded-lg mb-3">
                    <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm">กำไรที่คาดว่าจะได้</span>
                    </div>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(potentialProfit)}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                    <span className={isOutOfStock ? 'text-destructive font-semibold' : ''}>
                      สต๊อก: {product.stock ?? 0}
                    </span>
                    <span>ราคาขั้นต่ำ: {formatCurrency(product.minPrice)}</span>
                  </div>

                  {isOutOfStock ? (
                    <Button disabled className="w-full bg-muted text-muted-foreground cursor-not-allowed">
                      สินค้าหมด
                    </Button>
                  ) : inMyShop ? (
                    <Button
                      onClick={() => {
                        setSelectedProduct(product)
                        setSellingPrice(inMyShop.sellingPrice ?? product.minPrice)
                        setEditMode(true)
                      }}
                      variant="outline"
                      className="w-full border-primary/30 text-primary hover:bg-primary/5 rounded-xl"
                    >
                      <Pencil className="w-4 h-4 mr-1" />แก้ไขราคา
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        setSelectedProduct(product)
                        setSellingPrice(product.suggestedPrice ?? product.minPrice)
                        setEditMode(false)
                      }}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-sm"
                    >
                      <Plus className="w-4 h-4 mr-1" />เพิ่มเข้าร้าน
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4 border-t border-border mt-4">
              <p className="text-sm text-muted-foreground">
                แสดง {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredProducts.length)} จาก {filteredProducts.length} รายการ
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 1} className="rounded-lg border-border bg-background hover:bg-accent text-foreground">
                  ก่อนหน้า
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPage(p)}
                    className={`rounded-lg w-9 ${p === page ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border-border bg-background hover:bg-accent text-foreground'}`}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="rounded-lg border-border bg-background hover:bg-accent text-foreground">
                  ถัดไป
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Dialog เพิ่ม / แก้ไขราคา */}
      <Dialog open={!!selectedProduct} onOpenChange={() => { setSelectedProduct(null); setEditMode(false) }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editMode ? 'แก้ไขราคาขาย' : 'เพิ่มสินค้าเข้าร้าน'}</DialogTitle>
            <DialogDescription>
              {editMode ? 'ปรับราคาขายสินค้าในร้านของคุณ' : 'ตั้งราคาขายและเพิ่มสินค้าเข้าร้าน'}
            </DialogDescription>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-xl">
                <div className="w-16 h-16 bg-background border border-border rounded-lg overflow-hidden flex items-center justify-center">
                  {selectedProduct.imageUrl
                    ? <img src={selectedProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                    : <Package className="w-8 h-8 text-muted-foreground/30" />}
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{selectedProduct.name}</h3>
                  <p className="text-sm text-muted-foreground">ราคาทุน: {formatCurrency(selectedProduct.costPrice)}</p>
                  <p className="text-xs text-orange-500 font-medium">ราคาขั้นต่ำ: {formatCurrency(selectedProduct.minPrice)}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">ราคาขายที่ต้องการ</label>
                <Input
                  type="number"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(Number(e.target.value))}
                  min={selectedProduct.minPrice}
                  className="mt-1 border-border bg-background text-foreground"
                />
              </div>

              {sellingPrice >= selectedProduct.minPrice && (
                <div className="p-4 bg-green-50 rounded-xl flex justify-between">
                  <span className="text-green-700">กำไรต่อชิ้น</span>
                  <span className="font-bold text-green-700">{formatCurrency(sellingPrice - selectedProduct.costPrice)}</span>
                </div>
              )}
              {sellingPrice > 0 && sellingPrice < selectedProduct.minPrice && (
                <div className="p-4 bg-red-50 rounded-xl">
                  <p className="text-red-700 text-sm">ราคาต้องไม่ต่ำกว่า {formatCurrency(selectedProduct.minPrice)}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => { setSelectedProduct(null); setEditMode(false) }} className="flex-1">ยกเลิก</Button>
                <Button
                  onClick={editMode ? handleUpdatePrice : handleAddToShop}
                  disabled={sellingPrice < selectedProduct.minPrice || isSaving}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-md"
                >
                  {isSaving
                    ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />กำลังบันทึก...</span>
                    : editMode ? 'บันทึกราคาใหม่' : 'เพิ่มเข้าร้าน'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}