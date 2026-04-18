import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { shopApi, ShopOrder } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Package, Loader2, Zap } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending: { label: "待处理", color: "text-yellow-600 bg-yellow-50" },
  processing: { label: "处理中", color: "text-blue-600 bg-blue-50" },
  completed: { label: "已完成", color: "text-green-600 bg-green-50" },
  cancelled: { label: "已取消", color: "text-gray-500 bg-gray-50" },
};

export default function ShopOrders() {
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadOrders(1, true);
  }, []);

  const loadOrders = async (p = 1, reset = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await shopApi.getOrders(p);
      const items = res.data.data ?? [];
      setOrders(reset || p === 1 ? items : (prev) => [...prev, ...items]);
      setHasMore(p < (res.data.totalPages ?? 1));
      setPage(p);
    } catch {
      toast.error("加载失败");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  return (
    <div className="page-content bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 px-4 pt-12 pb-3">
          <button onClick={() => navigate("/shop")}>
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-lg font-black flex-1">我的订单</h1>
        </div>
      </div>

      <div className="px-4 pt-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-muted-foreground font-semibold">暂无订单</p>
            <p className="text-muted-foreground text-sm mt-1 mb-6">去商城兑换心仪的商品吧！</p>
            <Button onClick={() => navigate("/shop")} className="gradient-green text-white rounded-2xl">
              前往商城
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {orders.map((order) => {
                const status = STATUS_MAP[order.status] ?? { label: order.status, color: "text-gray-500 bg-gray-50" };
                return (
                  <div key={order.id} className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
                    <div className="flex items-center gap-3 p-4">
                      {/* 商品图片 */}
                      <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden flex-shrink-0">
                        {order.product.images?.[0] ? (
                          <img src={order.product.images[0]} alt={order.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package size={24} className="text-muted-foreground/40" />
                          </div>
                        )}
                      </div>
                      {/* 商品信息 */}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{order.product.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Zap size={12} className="text-yellow-500" />
                          <span className="text-sm font-bold text-primary">{order.pointsCost} 积分</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString("zh-CN")}
                        </p>
                      </div>
                      {/* 状态 */}
                      <span className={cn("text-xs px-2.5 py-1 rounded-full font-bold flex-shrink-0", status.color)}>
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            {hasMore && (
              <div className="py-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => loadOrders(page + 1)}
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
