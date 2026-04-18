import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuthContext } from "@/contexts/AuthContext";
import { checkInApi, profileApi, CheckIn, CheckInStats, UserProfile } from "@/lib/api";
import { MOCK_STATS, MOCK_PROFILE, MOCK_CHECKINS } from "@/lib/mockData";
import { getActivityInfo, formatRelativeTime, getLevelInfo } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Star, Plus, ChevronRight, MapPin, Bell, Loader2
} from "lucide-react";
import { toast } from "sonner";

export default function Home() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, isGuest } = useAuthContext();
  const [stats, setStats] = useState<CheckInStats | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentCheckIns, setRecentCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);

    // 游客模式直接使用 mock 数据
    if (isGuest) {
      setStats(MOCK_STATS);
      setProfile({ ...MOCK_PROFILE, nickname: user?.nickname ?? MOCK_PROFILE.nickname });
      setRecentCheckIns(MOCK_CHECKINS);
      setLoading(false);
      return;
    }

    try {
      const [statsRes, profileRes, checkInsRes] = await Promise.allSettled([
        checkInApi.getStats(),
        profileApi.getProfile(),
        checkInApi.getList(1, 5),
      ]);
      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value.data);
      } else {
        setStats(MOCK_STATS);
      }
      if (profileRes.status === "fulfilled") {
        setProfile(profileRes.value.data);
      } else {
        setProfile({ ...MOCK_PROFILE, nickname: user?.nickname ?? MOCK_PROFILE.nickname });
      }
      if (checkInsRes.status === "fulfilled") {
        setRecentCheckIns(checkInsRes.value.data.data ?? []);
      } else {
        setRecentCheckIns(MOCK_CHECKINS);
      }
    } catch {
      // 全部失败时使用 mock 数据，不崩溃
      setStats(MOCK_STATS);
      setProfile({ ...MOCK_PROFILE, nickname: user?.nickname ?? MOCK_PROFILE.nickname });
      setRecentCheckIns(MOCK_CHECKINS);
    } finally {
      setLoading(false);
    }
  };

  const levelInfo = getLevelInfo(profile?.totalCheckIns ?? 0);
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 6) return "夜深了";
    if (h < 12) return "早上好";
    if (h < 14) return "中午好";
    if (h < 18) return "下午好";
    return "晚上好";
  };

  return (
    <div className="page-content bg-background">
      {/* 顶部 Header */}
      <div className="gradient-green px-4 pt-12 pb-6 relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/10 rounded-full" />

        <div className="relative flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              className="w-12 h-12 border-2 border-white/50 cursor-pointer"
              onClick={() => navigate("/profile")}
            >
              <AvatarImage src={profile?.avatarUrl} />
              <AvatarFallback className="bg-white/20 text-white font-bold text-lg">
                {(user?.nickname ?? "U")[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-white/80 text-sm">{greeting()}，</p>
              <p className="text-white font-bold text-lg leading-tight">
                {user?.nickname ?? "探险家"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 flex items-center gap-1.5">
              <Star size={14} className="text-yellow-300 fill-yellow-300" />
              <span className="text-white text-sm font-bold">{levelInfo.name}</span>
            </div>
            <button
              className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center"
              onClick={() => toast.info("暂无新通知")}
            >
              <Bell size={18} className="text-white" />
            </button>
          </div>
        </div>

        {/* 今日统计卡片 */}
        {loading ? (
          <div className="bg-white/20 rounded-2xl p-4 flex items-center justify-center h-24">
            <Loader2 size={24} className="text-white animate-spin" />
          </div>
        ) : (
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 grid grid-cols-4 gap-2">
            {[
              { label: "今日", value: stats?.today ?? 0, icon: "🌟" },
              { label: "连续", value: `${stats?.currentStreak ?? 0}天`, icon: "🔥" },
              { label: "本月", value: stats?.thisMonth ?? 0, icon: "📅" },
              { label: "本年", value: stats?.thisYear ?? 0, icon: "🏆" },
            ].map(({ label, value, icon }) => (
              <div key={label} className="text-center">
                <div className="text-lg mb-0.5">{icon}</div>
                <div className="text-white font-black text-xl leading-tight">{value}</div>
                <div className="text-white/70 text-xs">{label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 主内容区 */}
      <div className="px-4 pt-4 space-y-5">
        {/* 游客提示条 */}
        {isGuest && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-3">
            <span className="text-xl">🌿</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-amber-800">体验模式</p>
              <p className="text-xs text-amber-600">当前展示示例数据，注册账号后可记录真实打卡</p>
            </div>
          </div>
        )}

        {/* 快捷操作 */}
        <section>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "打卡", icon: "📍", color: "bg-green-50 text-green-600", action: () => navigate("/checkin/create") },
              { label: "任务", icon: "✅", color: "bg-blue-50 text-blue-600", action: () => navigate("/tasks") },
              { label: "广场", icon: "💬", color: "bg-purple-50 text-purple-600", action: () => navigate("/square") },
              { label: "商城", icon: "🛍️", color: "bg-orange-50 text-orange-600", action: () => navigate("/shop") },
            ].map(({ label, icon, color, action }) => (
              <button
                key={label}
                onClick={action}
                className="card-press flex flex-col items-center gap-2 bg-white rounded-2xl p-3 shadow-sm border border-border"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
                  {icon}
                </div>
                <span className="text-xs font-semibold text-foreground">{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 打卡按钮 */}
        <Button
          onClick={() => navigate("/checkin/create")}
          className="w-full h-14 text-base font-bold rounded-2xl gradient-green text-white shadow-lg shadow-primary/25 flex items-center gap-2"
        >
          <Plus size={20} />
          记录今日户外活动
        </Button>

        {/* 最近打卡 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-black text-foreground">最近打卡</h2>
            <button
              onClick={() => navigate("/checkin")}
              className="flex items-center gap-1 text-primary text-sm font-semibold"
            >
              查看全部 <ChevronRight size={16} />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-muted rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : recentCheckIns.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-border">
              <div className="text-4xl mb-3">🌿</div>
              <p className="text-muted-foreground font-medium">还没有打卡记录</p>
              <p className="text-muted-foreground text-sm mt-1">出发去探索吧！</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCheckIns.map((item) => (
                <CheckInCard
                  key={item.id}
                  item={item}
                  onClick={() => navigate(`/checkin/${item.id}`)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 等级进度条 */}
        {profile && (
          <section className="bg-white rounded-2xl p-4 border border-border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏅</span>
                <div>
                  <p className="font-bold text-sm">{levelInfo.name}</p>
                  <p className="text-xs text-muted-foreground">Lv.{levelInfo.level}</p>
                </div>
              </div>
              <span className="text-sm font-bold text-primary">
                {profile.totalCheckIns}/{levelInfo.next === Infinity ? "∞" : levelInfo.next}
              </span>
            </div>
            {levelInfo.next !== Infinity && (
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full gradient-green rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((profile.totalCheckIns / levelInfo.next) * 100, 100)}%` }}
                />
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function CheckInCard({ item, onClick }: { item: CheckIn; onClick: () => void }) {
  const activity = getActivityInfo(item.activityType);
  return (
    <button
      onClick={onClick}
      className="card-press w-full bg-white rounded-2xl p-4 border border-border flex items-center gap-3 text-left shadow-sm"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${activity.color}`}>
        {activity.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-bold text-sm text-foreground truncate">{item.title}</span>
          {!item.isPublic && (
            <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md flex-shrink-0">私密</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className={`px-2 py-0.5 rounded-full font-semibold ${activity.color}`}>{activity.label}</span>
          {item.locationName && (
            <span className="flex items-center gap-0.5 truncate">
              <MapPin size={10} /> {item.locationName}
            </span>
          )}
        </div>
      </div>
      <div className="text-xs text-muted-foreground flex-shrink-0">
        {formatRelativeTime(item.createdAt)}
      </div>
    </button>
  );
}
