'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency } from '@/lib/mock-data'
import { Store, Package, Pencil, Trash2, Link as LinkIcon, TrendingUp, Copy, ArrowUpRight } from 'lucide-react'

const API = 'http://localhost:8080/api'

export default function ResellerMyShop() {
  const { user, isLoading: authLoading } = useAuth()  // ✅ ดึง authLoading มาด้วย
  const [shopProducts, setShopProducts] = useState<any[]>([])
  const [editingProduct, setEditingProduct] = useState<any | null>(null)
  const [newPrice, setNewPrice] = useState(0)
  const [copied, setCopied] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const shopLink = typeof window !== 'undefined'
  ? `${window.location.origin}/shop/${user?.shopSlug}`
  : `/shop/${user?.shopSlug}`

  const loadProducts = async (shopId: number) => {
    setIsLoading(true)
    try {
      const res = await fetch(`${API}/reseller/shops/${shopId}/products`)
      const data = await res.json()
      setShopProducts(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error('❌ loadProducts error:', e)
    } finally {
      setIsLoading(false)
    }
  }

  // ✅ แก้แล้ว: รอ authLoading เสร็จก่อน แล้วค่อยยิง API เมื่อ shopId พร้อม
  useEffect(() => {
    if (authLoading) return
    if (!user?.shopId) return
    loadProducts(user.shopId)
  }, [user?.shopId, authLoading])

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  const totalPotentialProfit = shopProducts.reduce((sum, sp) => {
    return sum + (sp.sellingPrice - sp.costPrice) * sp.stock
  }, 0)

  const copyLink = () => {
    navigator.clipboard.writeText(shopLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleUpdatePrice = async () => {
    if (!editingProduct || newPrice <= 0 || !user.shopId) return
    setIsSaving(true)
    try {
      const res = await fetch(`${API}/reseller/shops/${user.shopId}/products/${editingProduct.shopProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellingPrice: newPrice }),
      })
      if (res.ok) {
        await loadProducts(user.shopId)
        setEditingProduct(null)
      } else {
        alert(await res.text())
      }
    } catch (e) {
      alert('เชื่อมต่อ Server ไม่ได้')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (shopProductId: number) => {
    if (!confirm('ต้องการลบสินค้านี้ออกจากร้านหรือไม่?') || !user.shopId) return
    try {
      const res = await fetch(`${API}/reseller/shops/${user.shopId}/products/${shopProductId}`, {
        method: 'DELETE',
      })
      if (res.ok) await loadProducts(user.shopId)
      else alert(await res.text())
    } catch (e) {
      alert('เชื่อมต่อ Server ไม่ได้')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Shop</h1>
        <p className="text-gray-500">จัดการสินค้าในร้านของคุณ</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border-0 shadow-sm bg-gradient-to-r from-pink-50 to-sky-50">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <LinkIcon className="w-6 h-6 text-pink-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">ลิ้งก์หน้าร้าน</p>
                  <p className="text-sm text-gray-500">{shopLink}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyLink} className="bg-white">
                  <Copy className="w-4 h-4 mr-1" />
                  {copied ? 'คัดลอกแล้ว!' : 'คัดลอก'}
                </Button>
                <Button size="sm" className="bg-pink-500 hover:bg-pink-600 text-white" onClick={() => window.open(shopLink, '_blank')}>
                  <ArrowUpRight className="w-4 h-4 mr-1" />เปิดร้าน
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">กำไรรวมหากขายได้ทั้งหมด</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(totalPotentialProfit)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Store className="w-5 h-5 text-pink-600" />
            สินค้าในร้าน ({shopProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-400">กำลังโหลด...</p>
            </div>
          ) : shopProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">ยังไม่มีสินค้าในร้าน</p>
              <Button onClick={() => window.location.href = '/reseller/products'} className="bg-pink-500 hover:bg-pink-600 text-white">
                เพิ่มสินค้า
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-500 text-sm">สินค้า</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500 text-sm">ราคาทุน</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500 text-sm">ราคาขาย</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500 text-sm">กำไร/ชิ้น</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-500 text-sm">สต๊อก</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-500 text-sm">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {shopProducts.map((sp) => {
                    const profit = sp.sellingPrice - sp.costPrice
                    return (
                      <tr key={sp.shopProductId} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
    <div className="flex items-center gap-3">
      {/* 👉 ให้มันเช็คว่ามี imageUrl มั้ย ถ้ามีโชว์รูป ถ้าไม่มีค่อยโชว์กล่อง! */}
      {sp.imageUrl ? (
        <img 
          src={sp.imageUrl} 
          alt={sp.productName} 
          className="w-12 h-12 rounded-lg object-cover shadow-sm border border-gray-100" 
        />
      ) : (
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
          <Package className="w-6 h-6 text-gray-400" />
        </div>
      )}
      <div>
        <p className="font-medium text-gray-900">{sp.productName}</p>
        <p className="text-xs text-gray-500">{sp.category}</p>
      </div>
    </div>
  </td>
                        <td className="py-3 px-4 text-right text-gray-600">{formatCurrency(sp.costPrice)}</td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-bold text-pink-600">{formatCurrency(sp.sellingPrice)}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge className={profit > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {profit > 0 ? '+' : ''}{formatCurrency(profit)}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-center text-gray-600">{sp.stock}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <Button variant="ghost" size="sm"
                              onClick={() => { setEditingProduct(sp); setNewPrice(sp.sellingPrice) }}
                              className="text-sky-600 hover:bg-sky-50">
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm"
                              onClick={() => handleDelete(sp.shopProductId)}
                              className="text-red-600 hover:bg-red-50">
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
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                  <Package className="w-8 h-8 text-gray-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{editingProduct.productName}</h3>
                  <p className="text-sm text-gray-500">ราคาทุน: {formatCurrency(editingProduct.costPrice)}</p>
                  <p className="text-xs text-orange-500">ราคาขั้นต่ำ: {formatCurrency(editingProduct.minPrice)}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">ราคาขายใหม่</label>
                <Input type="number" value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  min={editingProduct.minPrice} className="mt-1" />
              </div>
              {newPrice >= editingProduct.minPrice && (
                <div className="p-4 bg-green-50 rounded-xl flex justify-between">
                  <span className="text-green-700">กำไรต่อชิ้น</span>
                  <span className="font-bold text-green-700">{formatCurrency(newPrice - editingProduct.costPrice)}</span>
                </div>
              )}
              {newPrice > 0 && newPrice < editingProduct.minPrice && (
                <div className="p-3 bg-red-50 rounded-xl">
                  <p className="text-red-700 text-sm">ราคาต้องไม่ต่ำกว่าราคาขั้นต่ำ {formatCurrency(editingProduct.minPrice)}</p>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingProduct(null)} className="flex-1">ยกเลิก</Button>
                <Button onClick={handleUpdatePrice}
                  disabled={newPrice < editingProduct.minPrice || isSaving}
                  className="flex-1 bg-pink-500 hover:bg-pink-600 text-white">
                  {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}