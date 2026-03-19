'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/lib/auth-context'
import { formatCurrency } from '@/lib/mock-data'
import { Search, Package, Plus, TrendingUp, RefreshCw, Pencil, CheckCircle } from 'lucide-react'

const API = 'http://localhost:8080/api'

export default function ResellerProducts() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [allProducts, setAllProducts] = useState<any[]>([])
  // ✅ เก็บทั้ง productId และ shopProductId เพื่อใช้แก้ไขราคา
  const [myShopProducts, setMyShopProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null)
  const [editMode, setEditMode] = useState(false) // ✅ แยก mode เพิ่ม vs แก้ไข
  const [sellingPrice, setSellingPrice] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [loadError, setLoadError] = useState('')

  const loadData = async (shopId: number) => {
    setIsLoading(true)
    setLoadError('')
    try {
      const [centralRes, shopRes] = await Promise.all([
        fetch(`${API}/reseller/products`),
        fetch(`${API}/reseller/shops/${shopId}/products`),
      ])
      if (!centralRes.ok) throw new Error(`ดึงสินค้ากลางไม่ได้: ${centralRes.status}`)
      if (!shopRes.ok) throw new Error(`ดึงสินค้าในร้านไม่ได้: ${shopRes.status}`)

      const central = await centralRes.json()
      const shop = await shopRes.json()

      setAllProducts(Array.isArray(central) ? central : [])
      setMyShopProducts(Array.isArray(shop) ? shop : [])
    } catch (e: any) {
      setLoadError(e.message || 'เชื่อมต่อ Server ไม่ได้')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (authLoading) return
    if (!user?.shopId) return
    loadData(user.shopId)
  }, [user?.shopId, authLoading])

  if (authLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!user) return null

  // ✅ แสดงสินค้าทุกตัว ไม่ซ่อน — แค่ filter search
  const filteredProducts = allProducts.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // ✅ helper: เช็คว่าสินค้านี้อยู่ในร้านแล้วหรือยัง
  const getMyShopProduct = (productId: number) =>
    myShopProducts.find((sp: any) => sp.productId === productId)

  // เพิ่มสินค้าใหม่
  const handleAddToShop = async () => {
    if (!selectedProduct || sellingPrice < selectedProduct.minPrice || !user.shopId) return
    setIsAdding(true)
    try {
      const res = await fetch(`${API}/reseller/shops/${user.shopId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: selectedProduct.id, sellingPrice }),
      })
      if (res.ok) {
        setSelectedProduct(null)
        setSellingPrice(0)
        await loadData(user.shopId)
      } else {
        alert(await res.text())
      }
    } catch {
      alert('เชื่อมต่อ Server ไม่ได้')
    } finally {
      setIsAdding(false)
    }
  }

  // ✅ แก้ไขราคาสินค้าที่มีในร้านแล้ว
  const handleUpdatePrice = async () => {
    if (!selectedProduct || sellingPrice < selectedProduct.minPrice || !user.shopId) return
    const shopProduct = getMyShopProduct(selectedProduct.id)
    if (!shopProduct) return
    setIsAdding(true)
    try {
      const res = await fetch(`${API}/reseller/shops/${user.shopId}/products/${shopProduct.shopProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellingPrice }),
      })
      if (res.ok) {
        setSelectedProduct(null)
        setSellingPrice(0)
        setEditMode(false)
        await loadData(user.shopId)
      } else {
        alert(await res.text())
      }
    } catch {
      alert('เชื่อมต่อ Server ไม่ได้')
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-500">สินค้ากลาง - เลือกเพิ่มเข้าร้านของคุณ</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="ค้นหาสินค้า..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
        </CardContent>
      </Card>

      {loadError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <p className="text-red-600 text-sm">❌ {loadError}</p>
          <Button variant="outline" size="sm" onClick={() => user.shopId && loadData(user.shopId)}>
            <RefreshCw className="w-4 h-4 mr-1" />ลองใหม่
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-400">กำลังโหลดสินค้า...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const inMyShop = getMyShopProduct(product.id)
            const isOutOfStock = !product.stock || product.stock <= 0
            const potentialProfit = (product.suggestedPrice ?? product.minPrice ?? 0) - (product.costPrice ?? 0)

            return (
              <Card key={product.id} className={`border-0 shadow-sm overflow-hidden ${isOutOfStock ? 'opacity-60' : ''}`}>
                <div className="h-40 bg-gray-100 flex items-center justify-center relative">
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                    : <Package className="w-16 h-16 text-gray-300" />}

                  {/* ✅ Badge สินค้าหมด */}
                  {isOutOfStock && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                      สินค้าหมด
                    </div>
                  )}

                  {/* ✅ Badge เพิ่มแล้ว */}
                  {inMyShop && !isOutOfStock && (
                    <div className="absolute top-2 left-2 bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> อยู่ในร้านแล้ว
                    </div>
                  )}
                </div>

                <CardContent className="p-4">
                  <div className="mb-2">
                    <Badge className="bg-gray-100 text-gray-600 text-xs">{product.category}</Badge>
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">{product.name}</h3>

                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-gray-500">ราคาทุน</p>
                      <p className="font-bold text-gray-900">{formatCurrency(product.costPrice)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">ราคาแนะนำ</p>
                      <p className="font-bold text-pink-600">{formatCurrency(product.suggestedPrice ?? product.minPrice)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg mb-3">
                    <div className="flex items-center gap-1 text-green-700">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm">กำไรที่คาดว่าจะได้</span>
                    </div>
                    <span className="font-bold text-green-700">{formatCurrency(potentialProfit)}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span className={isOutOfStock ? 'text-red-500 font-semibold' : ''}>
                      สต๊อก: {product.stock ?? 0}
                    </span>
                    <span>ราคาขั้นต่ำ: {formatCurrency(product.minPrice)}</span>
                  </div>

                  {/* ✅ ปุ่มเปลี่ยนตาม state */}
                  {isOutOfStock ? (
                    // สินค้าหมด — กดไม่ได้
                    <Button disabled className="w-full bg-gray-200 text-gray-400 cursor-not-allowed">
                      สินค้าหมด
                    </Button>
                  ) : inMyShop ? (
                    // อยู่ในร้านแล้ว — แสดงปุ่มแก้ไขราคา
                    <Button
                      onClick={() => {
                        setSelectedProduct(product)
                        setSellingPrice(inMyShop.sellingPrice ?? product.minPrice)
                        setEditMode(true)
                      }}
                      variant="outline"
                      className="w-full border-pink-300 text-pink-600 hover:bg-pink-50"
                    >
                      <Pencil className="w-4 h-4 mr-1" />แก้ไขราคา
                    </Button>
                  ) : (
                    // ยังไม่ได้เพิ่ม — ปุ่มเพิ่มเข้าร้าน
                    <Button
                      onClick={() => {
                        setSelectedProduct(product)
                        setSellingPrice(product.suggestedPrice ?? product.minPrice)
                        setEditMode(false)
                      }}
                      className="w-full bg-pink-500 hover:bg-pink-600 text-white"
                    >
                      <Plus className="w-4 h-4 mr-1" />เพิ่มเข้าร้าน
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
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
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center">
                  {selectedProduct.imageUrl
                    ? <img src={selectedProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                    : <Package className="w-8 h-8 text-gray-400" />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{selectedProduct.name}</h3>
                  <p className="text-sm text-gray-500">ราคาทุน: {formatCurrency(selectedProduct.costPrice)}</p>
                  <p className="text-xs text-orange-500 font-medium">ราคาขั้นต่ำ: {formatCurrency(selectedProduct.minPrice)}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">ราคาขายที่ต้องการ</label>
                <Input
                  type="number"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(Number(e.target.value))}
                  min={selectedProduct.minPrice}
                  className="mt-1"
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
                  disabled={sellingPrice < selectedProduct.minPrice || isAdding}
                  className="flex-1 bg-pink-500 hover:bg-pink-600 text-white"
                >
                  {isAdding
                    ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />กำลังบันทึก...</span>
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