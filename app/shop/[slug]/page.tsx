'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ShoppingCart, Package, ChevronLeft, Store, Plus, Minus, Check, CheckCircle, ArrowRight, Loader2, Search } from 'lucide-react'

interface ShopProduct {
  id: number
  productId: number
  shopId: number
  sellingPrice: number
  stock?: number
  product?: {
    productName: string
    productImage: string
    stock: number
  }
}

interface ShopData {
  shopId: number
  shopName: string
  products: ShopProduct[]
}

interface CartItem {
  product: ShopProduct
  quantity: number
}

export default function ShopPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [shop, setShop] = useState<ShopData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [addedId, setAddedId] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const PAGE_SIZE = 8

  useEffect(() => { setPage(1) }, [slug, searchTerm])

  useEffect(() => {
    api.getShop(slug)
      .then(setShop)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  const getCartQty = (productId: number) =>
    cart.find(c => c.product.id === productId)?.quantity ?? 0

  const totalCartItems = cart.reduce((s, c) => s + c.quantity, 0)
  const totalCartPrice = cart.reduce((s, c) => s + Number(c.product.sellingPrice) * c.quantity, 0)

  const addToCart = (product: ShopProduct) => {
    const stock = product.product?.stock ?? product.stock ?? 0
    setCart(prev => {
      const existing = prev.find(c => c.product.id === product.id)
      if (existing) {
        if (existing.quantity >= stock) return prev
        return prev.map(c => c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c)
      }
      return [...prev, { product, quantity: 1 }]
    })
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 800)
  }

  const removeFromCart = (productId: number) =>
    setCart(prev => prev.filter(c => c.product.id !== productId))

  const updateQty = (productId: number, qty: number) => {
    if (qty <= 0) return removeFromCart(productId)
    setCart(prev => prev.map(c => c.product.id === productId ? { ...c, quantity: qty } : c))
  }

  const goCheckout = () => {
    if (cart.length === 0) return
    sessionStorage.setItem('cart', JSON.stringify(cart))
    router.push(`/shop/${slug}/checkout`)
  }

  const filteredProducts = shop?.products.filter(p => {
    const term = searchTerm.toLowerCase()
    const name = p.product?.productName?.toLowerCase() || ''
    return name.includes(term)
  }) || []

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex flex-col items-center justify-center p-6 text-center">
      <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" strokeWidth={3} />
      <p className="text-muted-foreground font-bold animate-pulse">กำลังโหลดร้านค้า...</p>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex flex-col items-center justify-center p-6 text-center">
      <Card className="max-w-md w-full p-10 rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-background/50 backdrop-blur-xl">
        <Store className="w-20 h-20 text-muted-foreground/30 mx-auto mb-6" />
        <h2 className="text-2xl font-black text-foreground mb-2">ไม่พบร้านค้านี้</h2>
        <p className="text-muted-foreground font-medium mb-8">URL ของร้านค้าอาจไม่ถูกต้อง หรือร้านค้าอาจถูกปิดไปแล้ว</p>
        <Button onClick={() => router.push('/')} variant="outline" className="rounded-2xl h-12 px-8 font-bold">กลับหน้าหลัก</Button>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 font-sans relative overflow-x-hidden pb-32">
      {/* Background Decor */}
      <div className="fixed -top-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed -bottom-20 -left-20 w-80 h-80 bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed top-1/2 left-1/4 w-40 h-40 bg-pink-500/10 rounded-full blur-[60px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50 shadow-lg shadow-primary/5">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-primary/10 hover:text-primary shrink-0 transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <div className="w-14 h-14 bg-gradient-to-br from-primary to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-primary/20 shrink-0">
            <Store className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">ร้านค้าของ</p>
            <h1 className="text-xl font-black text-foreground truncate">{shop?.shopName}</h1>
          </div>
          
          <Button
            onClick={() => setCartOpen(true)}
            size="lg"
            className={`rounded-2xl px-5 h-14 flex items-center gap-3 transition-all relative ${totalCartItems > 0 ? 'bg-gradient-to-r from-primary to-indigo-600 text-white shadow-lg shadow-primary/25 hover:scale-105' : 'bg-muted/50 border-2 border-border/50 text-muted-foreground hover:bg-muted'}`}
          >
            <ShoppingCart className={totalCartItems > 0 ? 'animate-bounce' : ''} />
            {totalCartItems > 0 ? (
              <div className="flex flex-col items-start leading-none gap-1">
                <span className="text-xs font-black opacity-90">{totalCartItems} ชิ้น</span>
                <span className="text-sm font-black">฿{totalCartPrice.toLocaleString()}</span>
              </div>
            ) : (
              <span className="font-bold">ตะกร้า</span>
            )}
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-10 relative z-10">
        <div className="mb-8 max-w-md w-full relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="ค้นหาสินค้าในร้าน..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-12 h-14 rounded-2xl bg-background/80 backdrop-blur-sm border-border/50 shadow-sm focus-visible:ring-primary/20 text-lg"
          />
        </div>

        {filteredProducts.length === 0 && searchTerm ? (
          <div className="text-center py-20 bg-background/50 rounded-3xl border border-dashed border-border/50 flex flex-col items-center justify-center">
            <Search className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground mb-2">ไม่พบสินค้า &quot;{searchTerm}&quot;</h3>
            <p className="text-muted-foreground">ลองใช้คำค้นหาอื่นดูอีกครั้ง</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((product, idx) => {
              const stock = product.product?.stock ?? product.stock ?? 0
              const isOut = stock <= 0
              const inCart = getCartQty(product.id)
              const isAdded = addedId === product.id

              return (
                <Card 
                  key={product.id} 
                  className={`group border-border/50 bg-background/80 backdrop-blur-md rounded-3xl overflow-hidden shadow-xl shadow-primary/5 hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 delay-[${idx * 50}ms] ${isOut ? 'opacity-60 grayscale' : ''}`}
                >
                  <CardContent className="p-0 flex flex-col h-full">
                    <div className="aspect-square bg-muted relative overflow-hidden flex items-center justify-center">
                      {product.product?.productImage ? (
                        <img src={product.product.productImage} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <Package className="w-16 h-16 text-muted-foreground/20" />
                      )}
                      {isOut && (
                        <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                          <Badge variant="destructive" className="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest translate-y-2">สินค้าหมด</Badge>
                        </div>
                      )}
                      {inCart > 0 && (
                        <div className="absolute top-4 left-4">
                          <Badge className="bg-primary text-white font-black px-3 py-1 rounded-full shadow-lg">
                            ในตะกร้า {inCart}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="font-bold text-foreground mb-1 truncate">{product.product?.productName || `สินค้า #${product.productId}`}</h3>
                      <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-2xl font-black text-primary">฿{Number(product.sellingPrice).toLocaleString()}</span>
                      </div>
                      
                      {!isOut && (
                        <div className="flex items-center gap-1.5 mb-6">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">คงเหลือ {stock} ชิ้น</span>
                        </div>
                      )}

                      <div className="mt-auto">
                        {isOut ? (
                          <Button disabled className="w-full rounded-2xl h-12 bg-muted text-muted-foreground font-bold">สินค้าหมดแล้ว</Button>
                        ) : inCart > 0 ? (
                          <div className="flex items-center gap-3 bg-muted/50 p-1.5 rounded-2xl border border-border/50">
                            <Button size="icon" variant="ghost" onClick={() => updateQty(product.id, inCart - 1)} className="rounded-xl h-9 w-9 bg-background text-primary hover:bg-primary/10">
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="flex-1 text-center font-black text-foreground">{inCart}</span>
                            <Button size="icon" variant="ghost" onClick={() => addToCart(product)} className="rounded-xl h-9 w-9 bg-background text-primary hover:bg-primary/10">
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={() => addToCart(product)}
                            className={`w-full h-12 rounded-2xl font-black transition-all ${isAdded ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20'}`}
                          >
                            {isAdded ? (
                              <span className="flex items-center gap-2"><Check className="w-5 h-5" /> เพิ่มแล้ว!</span>
                            ) : (
                              <span className="flex items-center gap-2">🛒 ลงตะกร้า</span>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {filteredProducts.length > PAGE_SIZE && (
          <div className="flex justify-center items-center gap-3 mt-16">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => { setPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
              className="rounded-2xl px-6 h-12 font-bold"
            >
              ย้อนกลับ
            </Button>
            {Array.from({ length: Math.ceil(filteredProducts.length / PAGE_SIZE) }, (_, i) => i + 1).map(p => (
              <Button
                key={p}
                variant={page === p ? 'default' : 'outline'}
                onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className={`w-12 h-12 rounded-2xl font-black ${page === p ? 'shadow-lg shadow-primary/20' : ''}`}
              >
                {p}
              </Button>
            ))}
            <Button
              variant="outline"
              disabled={page === Math.ceil(filteredProducts.length / PAGE_SIZE)}
              onClick={() => { setPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
              className="rounded-2xl px-6 h-12 font-bold"
            >
              ถัดไป
            </Button>
          </div>
        )}

        <div className="mt-24 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/10">
            <CheckCircle className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Powered by ResellerHub ✨</span>
          </div>
        </div>
      </main>

      {/* Floating Checkout */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] px-6 py-6 bg-background/80 backdrop-blur-3xl border-t border-border/50 shadow-[0_-20px_50px_rgba(0,0,0,0.1)] animate-in slide-in-from-bottom-full duration-500">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{totalCartItems} รายการเดี๋ยวนี้</span>
              <span className="text-3xl font-black text-primary">฿{totalCartPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
            </div>
            <Button onClick={goCheckout} size="lg" className="h-16 px-10 rounded-[2rem] bg-gradient-to-r from-primary to-indigo-600 text-white font-black text-lg shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all group">
              สั่งซื้อเลย <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
            </Button>
          </div>
        </div>
      )}

      {/* Cart Slider */}
      {cartOpen && (
        <div className="fixed inset-0 z-[100] overflow-hidden">
          <div className="absolute inset-0 bg-background/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" onClick={() => setCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-md w-full bg-background border-l border-border/50 shadow-2xl animate-in slide-in-from-right-full duration-500 ease-out">
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-border/50 flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-6 h-6 text-primary" />
                  <h2 className="text-xl font-black text-foreground">ตะกร้าสินค้า</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setCartOpen(false)} className="rounded-full hover:bg-destructive/10 hover:text-destructive">
                  <Plus className="w-6 h-6 rotate-45" />
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                    <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                      <ShoppingCart className="w-12 h-12 text-muted-foreground/30" />
                    </div>
                    <p className="font-bold text-muted-foreground">ตะกร้าว่างเปล่า</p>
                    <Button variant="outline" onClick={() => setCartOpen(false)} className="rounded-2xl font-bold">ไปช้อปปิ้งกัน</Button>
                  </div>
                ) : cart.map(item => {
                  const stock = item.product.product?.stock ?? item.product.stock ?? 0
                  return (
                    <div key={item.product.id} className="flex gap-4 p-4 rounded-3xl bg-muted/40 border border-border/10 group">
                      <div className="w-20 h-20 bg-background rounded-2xl overflow-hidden shadow-sm border border-border/50 shrink-0">
                        {item.product.product?.productImage ? (
                          <img src={item.product.product.productImage} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground/20 italic text-xs">No image</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-foreground text-sm truncate mb-1">
                          {item.product.product?.productName || `สินค้า #${item.product.productId}`}
                        </h4>
                        <p className="text-lg font-black text-primary mb-3">
                          ฿{(Number(item.product.sellingPrice) * item.quantity).toLocaleString()}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button size="icon" variant="outline" onClick={() => updateQty(item.product.id, item.quantity - 1)} className="w-8 h-8 rounded-lg border-border/50">
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-black">{item.quantity}</span>
                          <Button size="icon" variant="outline" onClick={() => updateQty(item.product.id, Math.min(item.quantity + 1, stock))} className="w-8 h-8 rounded-lg border-border/50">
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.product.id)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus className="w-5 h-5 rotate-45" />
                      </Button>
                    </div>
                  )
                })}
              </div>

              {cart.length > 0 && (
                <div className="p-8 border-t border-border/50 bg-muted/30">
                  <div className="flex justify-between items-center mb-6 px-2">
                    <span className="font-bold text-muted-foreground uppercase text-xs tracking-widest">ยอดรวมทั้งหมด</span>
                    <span className="text-2xl font-black text-primary">฿{totalCartPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <Button onClick={() => { setCartOpen(false); goCheckout() }} className="w-full h-16 rounded-[2rem] bg-gradient-to-r from-primary to-indigo-600 text-white font-black text-lg shadow-xl shadow-primary/25 hover:scale-[1.02] active:scale-95 transition-all">
                    ยืนยันการสั่งซื้อ ({totalCartItems})
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}