import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { checkInApi, CheckIn } from "@/lib/api";
import { getActivityInfo, formatRelativeTime, ACTIVITY_TYPES } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, MapPin, Image, Lock, Globe, Filter, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function CheckInList() {
  const [, navigate] = useLocation();
  const [items, setItems] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [showFilter, setShowFilter] = useState(false);

  const loadData = useCallback(async (p = 1, type = filter, reset = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await checkInApi.getList(p, 15, type === "all" ? undefined : type);
      const newItems = res.data.data ?? [];
      setItems(reset || p === 1 ? newItems : (prev) => [...prev, ...newItems]);
      setHasMore(p < (res.data.totalPages ?? 1));
      setPage(p);
    } catch {
      toast.error("加载失败");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filter]);

  useEffect(() => { loadData(1, filter, true); }, [filter]);

  const handleFilterChange = (key: string) => {
    setFilter(key);
    setShowFilter(false);
  };

  return (
    <div className="page-content bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 pt-12 pb-3">
          <h1 className="text-xl font-black">打卡记录</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilter(!showFilter)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-colors",
                showFilter ? "bg-primary text-white" : "bg-muted text-muted-foreground"
              )}
            >
              <Filter size={14} />
              {filter === "all" ? "全部" : getActivityInfo(filter).label}
            </button>
            <Button
              size="sm"
              onClick={() => navigate("/checkin/create")}
              className="rounded-xl gradient-green text-white font-bold shadow-sm"
            >
              <Plus size={16} />
              打卡
            </Button>
          </div>
        </div>

        {/* 筛选器 */}
        {showFilter && (
          <div className="px-4 pb-3">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <button
                onClick={() => handleFilterChange("all")}
                className={cn(
                  "flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-semibold transition-colors",
                  filter === "all" ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                )}
              >
                全部
              </button>
              {ACTIVITY_TYPES.map((a) => (
                <button
                  key={a.key}
                  onClick={() => handleFilterChange(a.key)}
                  className={cn(
                    "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-colors",
                    filter === a.key ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                  )}
                >
                  <span>{a.emoji}</span>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pt-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">🌿</div>
            <p className="text-muted-foreground font-semibold text-lg">还没有打卡记录</p>
            <p className="text-muted-foreground text-sm mt-1 mb-6">出发去探索大自然吧！</p>
            <Button onClick={() => navigate("/checkin/create")} className="gradient-green text-white rounded-2xl">
              <Plus size={16} className="mr-1" /> 立即打卡
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {items.map((item) => (
                <CheckInDetailCard
                  key={item.id}
                  item={item}
                  onClick={() => navigate(`/checkin/${item.id}`)}
                />
              ))}
            </div>
            {hasMore && (
              <div className="py-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => loadData(page + 1)}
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

function CheckInDetailCard({ item, onClick }: { item: CheckIn; onClick: () => void }) {
  const activity = getActivityInfo(item.activityType);
  return (
    <button
      onClick={onClick}
      className="card-press w-full bg-white rounded-2xl border border-border overflow-hidden text-left shadow-sm"
    >
      {/* 照片预览 */}
      {item.photos && item.photos.length > 0 && (
        <div className="relative h-36 bg-muted overflow-hidden">
          <img
            src={item.photos[0]}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {item.photos.length > 1 && (
            <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-lg flex items-center gap-1">
              <Image size={10} /> +{item.photos.length - 1}
            </div>
          )}
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-xl flex-shrink-0">{activity.emoji}</span>
            <span className="font-bold text-sm text-foreground truncate">{item.title}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activity.color}`}>
              {activity.label}
            </span>
            {item.isPublic ? (
              <Globe size={12} className="text-muted-foreground" />
            ) : (
              <Lock size={12} className="text-muted-foreground" />
            )}
          </div>
        </div>

        {item.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{item.description}</p>
        )}

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {item.locationName && (
            <span className="flex items-center gap-1 truncate">
              <MapPin size={11} /> {item.locationName}
            </span>
          )}
          {item.mood && <span>{item.mood === "happy" ? "😊" : item.mood === "excited" ? "🤩" : item.mood === "peaceful" ? "😌" : item.mood === "tired" ? "😮‍💨" : "😤"}</span>}
          {item.weather && <span>{item.weather === "sunny" ? "☀️" : item.weather === "cloudy" ? "⛅" : item.weather === "rainy" ? "🌧️" : item.weather === "windy" ? "💨" : "❄️"}</span>}
          <span className="ml-auto">{formatRelativeTime(item.createdAt)}</span>
        </div>
      </div>
    </button>
  );
}
