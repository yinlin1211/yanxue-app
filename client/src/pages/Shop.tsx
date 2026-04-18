import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { shopApi, ShopProduct } from "@/lib/api";
import { MOCK_PRODUCTS } from "@/lib/mockData";
import { SHOP_CATEGORIES } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { Star, ShoppingBag, Loader2, Package, Zap } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Shop() {
  const [, navigate] = useLocation();
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    loadProducts(1, category, true);
  }, [category]);

  const loadProducts = async (p = 1, cat = category, reset = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await shopApi.getProducts(p, cat === "all" ? undefined : cat);
      const items = res.data.data ?? [];
      setProducts(reset || p === 1 ? items : (prev) => [...prev, ...items]);
      setHasMore(p < (res.data.totalPages ?? 1));
      setPage(p);
    } catch {
      // API 失败展示 mock 数据
      if (reset || p === 1) {
        setProducts(MOCK_PRODUCTS);
        setHasMore(false);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  return (
    <div className="page-content bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="px-4 pt-12 pb-2">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-black">积分商城</h1>
            <button
              onClick={() => navigate("/shop/orders")}
              className="flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              <Package size={16} />
              我的订单
            </button>
          </div>
          {/* 分类 */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {SHOP_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setCategory(cat.key)}
                className={cn(
                  "flex-shrink-0 px-4 py-2 rounded-2xl text-sm font-bold transition-all",
                  category === cat.key
                    ? "bg-primary text-white shadow-sm"
                    : "bg-white text-muted-foreground border border-border"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-52 bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">🛍️</div>
            <p className="text-muted-foreground font-semibold">暂无商品</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => navigate(`/shop/${product.id}`)}
                />
              ))}
            </div>
            {hasMore && (
              <div className="py-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => loadProducts(page + 1)}
                  disabled={loadingMore}
                  className="rounded-2xl font-semibold"
                >
                  {loadingMore ? <><Loader2 size={16} className="animate-spin mr-2" />加载中</> : "加载更多"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, onClick }: { product: ShopProduct; onClick: () => void }) {
  const categoryLabel: Record<string, string> = {
    outdoor_gear: "户外装备",
    experience_ticket: "体验券",
    toy: "玩具",
    book: "书籍",
    digital: "数字",
  };

  return (
    <button
      onClick={onClick}
      className="card-press bg-white rounded-2xl border border-border overflow-hidden text-left shadow-sm"
    >
      {/* 商品图片 */}
      <div className="relative h-36 bg-muted overflow-hidden">
        {product.images && product.images.length > 0 ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={36} className="text-muted-foreground/40" />
          </div>
        )}
        {product.isLimited && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
            限量
          </div>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
            仅剩{product.stock}
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-bold text-sm">已售罄</span>
          </div>
        )}
      </div>

      <div className="p-3">
        <p className="font-bold text-sm text-foreground line-clamp-2 mb-2 leading-snug">{product.name}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Zap size={14} className="text-yellow-500" />
            <span className="font-black text-primary text-base">{product.pointsCost}</span>
            <span className="text-xs text-muted-foreground">积分</span>
          </div>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">¥{product.originalPrice}</span>
          )}
        </div>
        <div className="mt-1.5">
          <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
            {categoryLabel[product.category] ?? product.category}
          </span>
        </div>
      </div>
    </button>
  );
}
