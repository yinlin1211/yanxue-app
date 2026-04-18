import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { checkInApi, CheckIn } from "@/lib/api";
import { getActivityInfo, MOOD_OPTIONS, WEATHER_OPTIONS } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { ChevronLeft, MapPin, Globe, Lock, Calendar, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CheckInDetail() {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<CheckIn | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPhoto, setCurrentPhoto] = useState(0);

  useEffect(() => {
    if (!params.id) return;
    checkInApi.getDetail(params.id)
      .then((res) => setItem(res.data))
      .catch(() => toast.error("加载失败"))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="page-content flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="page-content flex flex-col items-center justify-center gap-4">
        <div className="text-5xl">😕</div>
        <p className="text-muted-foreground">打卡记录不存在</p>
        <Button onClick={() => navigate("/checkin")} variant="outline" className="rounded-2xl">返回列表</Button>
      </div>
    );
  }

  const activity = getActivityInfo(item.activityType);
  const mood = MOOD_OPTIONS.find((m) => m.key === item.mood);
  const weather = WEATHER_OPTIONS.find((w) => w.key === item.weather);

  return (
    <div className="page-content bg-background">
      {/* 照片轮播 */}
      {item.photos && item.photos.length > 0 ? (
        <div className="relative">
          <div className="h-72 bg-muted overflow-hidden">
            <img
              src={item.photos[currentPhoto]}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
          {/* 返回按钮 */}
          <button
            onClick={() => navigate("/checkin")}
            className="absolute top-12 left-4 w-10 h-10 bg-black/30 backdrop-blur-sm rounded-xl flex items-center justify-center"
          >
            <ChevronLeft size={20} className="text-white" />
          </button>
          {/* 照片指示器 */}
          {item.photos.length > 1 && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {item.photos.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPhoto(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === currentPhoto ? "bg-white w-4" : "bg-white/50"}`}
                />
              ))}
            </div>
          )}
          {/* 缩略图 */}
          {item.photos.length > 1 && (
            <div className="absolute bottom-10 right-3 flex gap-1">
              {item.photos.slice(0, 4).map((photo, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPhoto(i)}
                  className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === currentPhoto ? "border-white" : "border-transparent opacity-70"}`}
                >
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="relative h-32 gradient-green flex items-center justify-center">
          <span className="text-6xl">{activity.emoji}</span>
          <button
            onClick={() => navigate("/checkin")}
            className="absolute top-12 left-4 w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center"
          >
            <ChevronLeft size={20} className="text-white" />
          </button>
        </div>
      )}

      {/* 内容 */}
      <div className="px-4 pt-4 space-y-4">
        {/* 标题区 */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${activity.color}`}>
              {activity.emoji} {activity.label}
            </span>
            {item.isPublic ? (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Globe size={11} /> 公开
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Lock size={11} /> 私密
              </span>
            )}
          </div>
          <h1 className="text-xl font-black text-foreground mt-2">{item.title}</h1>
          <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
            <Calendar size={13} />
            {new Date(item.createdAt).toLocaleString("zh-CN", {
              year: "numeric", month: "long", day: "numeric",
              hour: "2-digit", minute: "2-digit"
            })}
          </div>
        </div>

        {/* 描述 */}
        {item.description && (
          <div className="bg-white rounded-2xl p-4 border border-border">
            <p className="text-sm text-foreground leading-relaxed">{item.description}</p>
          </div>
        )}

        {/* 详情信息 */}
        <div className="grid grid-cols-2 gap-3">
          {item.locationName && (
            <div className="bg-white rounded-2xl p-3 border border-border flex items-center gap-2">
              <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
                <MapPin size={16} className="text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">位置</p>
                <p className="text-sm font-semibold truncate">{item.locationName}</p>
              </div>
            </div>
          )}
          {mood && (
            <div className="bg-white rounded-2xl p-3 border border-border flex items-center gap-2">
              <div className="w-9 h-9 bg-yellow-50 rounded-xl flex items-center justify-center text-xl">
                {mood.emoji}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">心情</p>
                <p className="text-sm font-semibold">{mood.label}</p>
              </div>
            </div>
          )}
          {weather && (
            <div className="bg-white rounded-2xl p-3 border border-border flex items-center gap-2">
              <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center text-xl">
                {weather.emoji}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">天气</p>
                <p className="text-sm font-semibold">{weather.label}</p>
              </div>
            </div>
          )}
        </div>

        {/* 用户信息 */}
        {item.user && (
          <div className="bg-white rounded-2xl p-4 border border-border flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
              {(item.user.nickname ?? "U")[0]}
            </div>
            <div>
              <p className="font-bold text-sm">{item.user.nickname}</p>
              <p className="text-xs text-muted-foreground">打卡者</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
