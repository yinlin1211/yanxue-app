import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { profileApi, UserProfile, Badge, CheckInStats } from "@/lib/api";
import { useAuthContext } from "@/contexts/AuthContext";
import { MOCK_PROFILE, MOCK_STATS } from "@/lib/mockData";
import { getLevelInfo } from "@/lib/activity";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Settings, LogOut, ChevronRight, Star, Flame, Calendar,
  Trophy, BarChart2, Shield, Bell, HelpCircle, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

// 预设徽章 mock 数据
const MOCK_BADGES: Badge[] = [
  { id: "b1", code: "first_checkin", name: "初次探险", description: "完成第一次打卡", earnedAt: "2024-01-05T00:00:00Z" },
  { id: "b2", code: "hiking_5", name: "徒步达人", description: "徒步打卡质5次", earnedAt: "2024-02-10T00:00:00Z" },
  { id: "b3", code: "camping_1", name: "露营少将", description: "完成露营打卡", earnedAt: "2024-03-15T00:00:00Z" },
  { id: "b4", code: "streak_7", name: "连续打卡王", description: "连续打卡败7天", earnedAt: "2024-04-01T00:00:00Z" },
];

export default function Profile() {
  const [, navigate] = useLocation();
  const { user, logout, isAuthenticated } = useAuthContext();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [stats, setStats] = useState<CheckInStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [profileRes, badgesRes, statsRes] = await Promise.allSettled([
        profileApi.getProfile(),
        profileApi.getBadges(),
        profileApi.getStats(),
      ]);
      setProfile(profileRes.status === "fulfilled" ? profileRes.value.data : { ...MOCK_PROFILE, nickname: user?.nickname ?? "銀临" });
      setBadges(badgesRes.status === "fulfilled" ? (badgesRes.value.data ?? []) : MOCK_BADGES);
      setStats(statsRes.status === "fulfilled" ? statsRes.value.data : MOCK_STATS);
    } catch {
      setProfile({ ...MOCK_PROFILE, nickname: user?.nickname ?? "銀临" });
      setBadges(MOCK_BADGES);
      setStats(MOCK_STATS);
    } finally {
      setLoading(false);
    }
  };

  const levelInfo = getLevelInfo(profile?.totalCheckIns ?? 0);
  const progress = levelInfo.next === Infinity ? 100 :
    Math.min(((profile?.totalCheckIns ?? 0) / levelInfo.next) * 100, 100);

  // 活动统计图表数据
  const activityChartData = stats?.activityStats
    ? Object.entries(stats.activityStats).map(([key, value]) => ({
        name: key === "hiking" ? "徒步" : key === "climbing" ? "登山" :
              key === "camping" ? "露营" : key === "cycling" ? "骑行" :
              key === "running" ? "跑步" : key === "swimming" ? "游泳" :
              key === "picnic" ? "野餐" : key,
        count: value,
      })).sort((a, b) => b.count - a.count).slice(0, 6)
    : [];

  const COLORS = ["#4ade80", "#22c55e", "#16a34a", "#15803d", "#166534", "#14532d"];

  return (
    <div className="page-content bg-background">
      {/* 顶部个人信息 */}
      <div className="gradient-green px-4 pt-12 pb-6 relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/10 rounded-full" />

        <div className="relative flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-16 h-16 border-3 border-white/50">
              <AvatarImage src={profile?.avatarUrl} />
              <AvatarFallback className="bg-white/20 text-white font-black text-2xl">
                {(user?.nickname ?? "U")[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-white font-black text-xl">{user?.nickname ?? "探险家"}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                  Lv.{levelInfo.level} {levelInfo.name}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => toast.info("设置功能开发中")}
            className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center"
          >
            <Settings size={18} className="text-white" />
          </button>
        </div>

        {/* 积分和等级进度 */}
        <div className="relative bg-white/15 backdrop-blur-sm rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Star size={16} className="text-yellow-300 fill-yellow-300" />
              <span className="text-white font-bold text-sm">积分余额</span>
            </div>
            <span className="text-white font-black text-xl">{profile?.points ?? 0}</span>
          </div>
          {levelInfo.next !== Infinity && (
            <>
              <div className="flex justify-between text-xs text-white/70 mb-1.5">
                <span>{levelInfo.name}</span>
                <span>{profile?.totalCheckIns ?? 0}/{levelInfo.next} 次打卡</span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5">
        {/* 统计数据 */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "总打卡", value: stats?.total ?? 0, icon: "📍" },
            { label: "连续天", value: stats?.currentStreak ?? 0, icon: "🔥" },
            { label: "本月", value: stats?.thisMonth ?? 0, icon: "📅" },
            { label: "最长连续", value: stats?.longestStreak ?? 0, icon: "🏆" },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white rounded-2xl p-3 border border-border text-center">
              <div className="text-xl mb-1">{icon}</div>
              <div className="font-black text-lg text-foreground leading-tight">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        {/* 活动统计图表 */}
        {activityChartData.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border border-border">
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
              <BarChart2 size={16} className="text-primary" />
              活动类型统计
            </h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={activityChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => [`${value} 次`, "打卡次数"]}
                  contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb", fontSize: "12px" }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {activityChartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 成就徽章 */}
        <div className="bg-white rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Trophy size={16} className="text-yellow-500" />
              成就徽章
            </h3>
            <span className="text-xs text-muted-foreground">{badges.length} 枚</span>
          </div>
          {loading ? (
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-14 h-14 bg-muted rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : badges.length === 0 ? (
            <div className="text-center py-4">
              <div className="text-3xl mb-2">🏅</div>
              <p className="text-xs text-muted-foreground">完成任务解锁徽章</p>
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
              {badges.map((badge) => (
                <div key={badge.id} className="flex-shrink-0 flex flex-col items-center gap-1.5 w-16">
                  <div className="w-14 h-14 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-2xl flex items-center justify-center border border-yellow-200">
                    {badge.iconUrl ? (
                      <img src={badge.iconUrl} alt={badge.name} className="w-10 h-10 object-contain" />
                    ) : (
                      <Trophy size={24} className="text-yellow-500" />
                    )}
                  </div>
                  <span className="text-xs text-center text-muted-foreground leading-tight line-clamp-2">
                    {badge.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 设置菜单 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          {[
            { icon: Bell, label: "通知设置", action: () => toast.info("功能开发中") },
            { icon: Shield, label: "隐私设置", action: () => toast.info("功能开发中") },
            { icon: HelpCircle, label: "帮助中心", action: () => toast.info("功能开发中") },
          ].map(({ icon: Icon, label, action }, i) => (
            <button
              key={label}
              onClick={action}
              className="w-full flex items-center gap-3 px-4 py-4 hover:bg-muted/50 transition-colors border-b border-border last:border-0"
            >
              <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center">
                <Icon size={16} className="text-muted-foreground" />
              </div>
              <span className="flex-1 text-sm font-semibold text-left">{label}</span>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* 退出登录 */}
        <Button
          variant="outline"
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="w-full h-12 rounded-2xl border-destructive/30 text-destructive font-bold hover:bg-destructive/5"
        >
          <LogOut size={16} className="mr-2" />
          退出登录
        </Button>
      </div>
    </div>
  );
}
