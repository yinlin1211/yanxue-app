import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { shopApi, ShopProduct } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Zap, Package, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ShopDetail() {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [redeemed, setRedeemed] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    shopApi.getDetail(params.id)
      .then((res) => setProduct(res.data))
      .catch(() => toast.error("加载失败"))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleRedeem = async () => {
    if (!product) return;
    setRedeeming(true);
    try {
      await shopApi.redeem(product.id);
      setRedeemed(true);
      toast.success("兑换成功！🎉");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "兑换失败，请检查积分是否足够");
    } finally {
      setRedeeming(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-content flex flex-col items-center justify-center gap-4">
        <div className="text-5xl">😕</div>
        <p className="text-muted-foreground">商品不存在</p>
        <Button onClick={() => navigate("/shop")} variant="outline" className="rounded-2xl">返回商城</Button>
      </div>
    );
  }

  const categoryLabel: Record<string, string> = {
    outdoor_gear: "户外装备",
    experience_ticket: "体验券",
    toy: "玩具",
    book: "书籍",
    digital: "数字",
  };

  return (
    <div className="page-content bg-background">
      {/* 图片区 */}
      <div className="relative">
        <div className="h-72 bg-muted overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[currentImage]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package size={64} className="text-muted-foreground/30" />
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-black text-xl">已售罄</span>
            </div>
          )}
        </div>
        <button
          onClick={() => navigate("/shop")}
          className="absolute top-12 left-4 w-10 h-10 bg-black/30 backdrop-blur-sm rounded-xl flex items-center justify-center"
        >
          <ChevronLeft size={20} className="text-white" />
        </button>

        {/* 图片缩略图 */}
        {product.images && product.images.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
            {product.images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentImage(i)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  i === currentImage ? "bg-white w-4" : "bg-white/50"
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* 商品信息 */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
              {categoryLabel[product.category] ?? product.category}
            </span>
            {product.isLimited && (
              <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full font-semibold">限量商品</span>
            )}
          </div>
          <h1 className="text-xl font-black mb-2">{product.name}</h1>

          {/* 价格 */}
          <div className="flex items-end gap-3">
            <div className="flex items-center gap-1.5">
              <Zap size={20} className="text-yellow-500" />
              <span className="text-3xl font-black text-primary">{product.pointsCost}</span>
              <span className="text-muted-foreground">积分</span>
            </div>
            {product.originalPrice && (
              <span className="text-muted-foreground line-through text-sm mb-1">
                原价 ¥{product.originalPrice}
              </span>
            )}
          </div>
        </div>

        {/* 库存信息 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-3 border border-border">
            <p className="text-xs text-muted-foreground mb-1">库存</p>
            <p className={cn("font-bold", product.stock === 0 ? "text-red-500" : product.stock <= 10 ? "text-orange-500" : "text-foreground")}>
              {product.stock === 0 ? "已售罄" : `剩余 ${product.stock} 件`}
            </p>
          </div>
          {product.weeklyRedeemLimit && (
            <div className="bg-white rounded-2xl p-3 border border-border">
              <p className="text-xs text-muted-foreground mb-1">每周限兑</p>
              <p className="font-bold">{product.weeklyRedeemLimit} 次</p>
            </div>
          )}
        </div>

        {/* 商品描述 */}
        <div className="bg-white rounded-2xl p-4 border border-border">
          <h3 className="font-bold text-sm mb-2">商品描述</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
        </div>

        {/* 注意事项 */}
        {(product as any).requireParentApproval && (
          <div className="flex items-start gap-3 bg-orange-50 rounded-2xl p-4">
            <AlertCircle size={18} className="text-orange-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-orange-600">此商品需要家长审批后才能兑换</p>
          </div>
        )}

        {/* 兑换按钮 */}
        <div className="pb-4">
          {redeemed ? (
            <div className="flex items-center justify-center gap-2 h-14 bg-green-50 rounded-2xl text-green-600 font-bold">
              <CheckCircle size={20} />
              兑换成功！
            </div>
          ) : (
            <Button
              onClick={handleRedeem}
              disabled={redeeming || product.stock === 0}
              className="w-full h-14 text-base font-bold rounded-2xl gradient-green text-white shadow-lg shadow-primary/25"
            >
              {redeeming ? (
                <><Loader2 size={18} className="animate-spin mr-2" />兑换中...</>
              ) : product.stock === 0 ? (
                "已售罄"
              ) : (
                <><Zap size={18} className="mr-2" />立即兑换 {product.pointsCost} 积分</>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
