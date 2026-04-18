import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { authApi } from "@/lib/api";
import { useAuthContext } from "@/contexts/AuthContext";
import { Leaf, Phone, MessageSquare, ArrowRight, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

// 游客账号列表，随机选一个
const GUEST_ACCOUNTS = [
  { phone: "13800138001", code: "123456", nickname: "探险家小明" },
  { phone: "13800138002", code: "123456", nickname: "户外达人小红" },
  { phone: "13800138003", code: "123456", nickname: "山野勇士小刚" },
  { phone: "13800138004", code: "123456", nickname: "自然探索者小花" },
  { phone: "13800138005", code: "123456", nickname: "亲子冒险家" },
];

type Mode = "login" | "register";

export default function Login() {
  const [, navigate] = useLocation();
  const { login, isAuthenticated } = useAuthContext();
  const [mode, setMode] = useState<Mode>("login");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [nickname, setNickname] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate("/");
  }, [isAuthenticated]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // 游客一键登录
  const handleGuestLogin = async () => {
    setGuestLoading(true);
    const guest = GUEST_ACCOUNTS[Math.floor(Math.random() * GUEST_ACCOUNTS.length)];
    try {
      // 先尝试直接登录
      const res = await authApi.loginBySms(guest.phone, guest.code);
      login(res.data.token, res.data.user);
      toast.success("游客登录成功，欢迎体验！🌿");
      navigate("/");
    } catch {
      // 登录失败则尝试注册
      try {
        const res = await authApi.register(guest.phone, guest.code, guest.nickname);
        login(res.data.token, res.data.user);
        toast.success("游客账号创建成功，欢迎探险！🎉");
        navigate("/");
      } catch {
        // 如果后端不可用，使用本地 mock 登录
        const mockUser = {
          id: `guest_${Date.now()}`,
          phone: guest.phone,
          nickname: guest.nickname,
          role: "user",
          isAdmin: false,
          createdAt: new Date().toISOString(),
        };
        login(`mock_token_${Date.now()}`, mockUser);
        toast.success("已进入体验模式，欢迎探险！🌿");
        navigate("/");
      }
    } finally {
      setGuestLoading(false);
    }
  };

  const handleSendCode = async () => {
    if (!phone || phone.length !== 11) {
      toast.error("请输入正确的手机号");
      return;
    }
    setSendingCode(true);
    try {
      await authApi.sendSms(phone);
      setCountdown(60);
      toast.success("验证码已发送");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "发送失败，请重试");
    } finally {
      setSendingCode(false);
    }
  };

  const handleSubmit = async () => {
    if (!phone || phone.length !== 11) { toast.error("请输入正确的手机号"); return; }
    if (!code || code.length !== 6) { toast.error("请输入6位验证码"); return; }
    if (mode === "register" && !nickname.trim()) { toast.error("请输入昵称"); return; }

    setLoading(true);
    try {
      const res = mode === "login"
        ? await authApi.loginBySms(phone, code)
        : await authApi.register(phone, code, nickname);
      login(res.data.token, res.data.user);
      toast.success(mode === "login" ? "登录成功 🎉" : "注册成功，欢迎加入！🌿");
      navigate("/");
    } catch (e: any) {
      toast.error(e.response?.data?.message || (mode === "login" ? "登录失败" : "注册失败"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-gradient-to-b from-primary/10 via-background to-background">
      {/* 顶部装饰 */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-green opacity-90" />
        <div className="relative px-6 pt-16 pb-10 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <Leaf size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black">爱卡达</h1>
              <p className="text-white/80 text-sm">亲子户外活动打卡平台</p>
            </div>
          </div>
          <p className="text-white/90 text-base font-medium">
            {mode === "login" ? "欢迎回来，探险家！" : "加入我们，开启户外之旅"}
          </p>
        </div>
        {/* 波浪装饰 */}
        <svg className="w-full -mb-1" viewBox="0 0 480 40" preserveAspectRatio="none">
          <path d="M0,20 C120,40 360,0 480,20 L480,40 L0,40 Z" fill="var(--background)" />
        </svg>
      </div>

      {/* 表单区域 */}
      <div className="flex-1 px-6 pt-4 pb-8">

        {/* 游客一键登录 */}
        <Button
          onClick={handleGuestLogin}
          disabled={guestLoading}
          className="w-full h-14 text-base font-bold rounded-2xl mb-5 bg-primary text-white shadow-lg shadow-primary/30 flex items-center justify-center gap-2"
        >
          {guestLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              登录中...
            </span>
          ) : (
            <>
              <UserRound size={20} />
              一键体验（无需注册）
            </>
          )}
        </Button>

        {/* 分割线 */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground font-medium">或使用手机号</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* 模式切换 */}
        <div className="flex bg-muted rounded-2xl p-1 mb-4">
          {(["login", "register"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-200",
                mode === m
                  ? "bg-white text-primary shadow-sm"
                  : "text-muted-foreground"
              )}
            >
              {m === "login" ? "手机号登录" : "注册账号"}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {/* 手机号 */}
          <div className="relative">
            <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="tel"
              placeholder="请输入手机号"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
              className="pl-11 h-13 text-base rounded-2xl border-border bg-white font-medium"
              maxLength={11}
            />
          </div>

          {/* 验证码 */}
          <div className="relative flex gap-3">
            <div className="relative flex-1">
              <MessageSquare size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="number"
                placeholder="请输入验证码"
                value={code}
                onChange={(e) => setCode(e.target.value.slice(0, 6))}
                className="pl-11 h-13 text-base rounded-2xl border-border bg-white font-medium"
                maxLength={6}
              />
            </div>
            <Button
              variant="outline"
              onClick={handleSendCode}
              disabled={countdown > 0 || sendingCode}
              className="h-13 px-4 rounded-2xl border-primary text-primary font-bold whitespace-nowrap bg-primary/5 hover:bg-primary/10 min-w-[100px]"
            >
              {sendingCode ? "发送中..." : countdown > 0 ? `${countdown}s` : "获取验证码"}
            </Button>
          </div>

          {/* 昵称（仅注册） */}
          {mode === "register" && (
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">🌿</span>
              <Input
                placeholder="请输入昵称"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="pl-11 h-13 text-base rounded-2xl border-border bg-white font-medium"
                maxLength={20}
              />
            </div>
          )}

          {/* 提交按钮 */}
          <Button
            onClick={handleSubmit}
            disabled={loading}
            variant="outline"
            className="w-full h-13 text-base font-bold rounded-2xl border-primary text-primary hover:bg-primary/5 mt-2"
          >
            {loading ? "处理中..." : (
              <span className="flex items-center gap-2">
                {mode === "login" ? "登录" : "注册"}
                <ArrowRight size={18} />
              </span>
            )}
          </Button>
        </div>

        {/* 协议说明 */}
        <p className="text-center text-xs text-muted-foreground mt-6 leading-relaxed">
          登录即表示同意
          <span className="text-primary font-semibold"> 用户协议 </span>
          和
          <span className="text-primary font-semibold"> 隐私政策</span>
        </p>
      </div>
    </div>
  );
}
