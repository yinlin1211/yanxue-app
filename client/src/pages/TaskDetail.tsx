import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { taskApi, Task } from "@/lib/api";
import { getDifficultyInfo } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Star, Clock, Users, Calendar, CheckCircle, Upload, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function TaskDetail() {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [proofFiles, setProofFiles] = useState<{ file: File; preview: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!params.id) return;
    taskApi.getDetail(params.id)
      .then((res) => setTask(res.data))
      .catch(() => toast.error("加载失败"))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleAccept = async () => {
    if (!task) return;
    setAccepting(true);
    try {
      await taskApi.accept(task.id);
      setAccepted(true);
      toast.success("已接受任务！加油完成吧 💪");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "接受失败");
    } finally {
      setAccepting(false);
    }
  };

  const handleSubmit = async () => {
    if (!task || proofFiles.length === 0) {
      toast.error("请上传完成凭证");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      proofFiles.forEach((f) => formData.append("files", f.file));
      await taskApi.submit(task.id, formData);
      toast.success("提交成功，等待审核 🎉");
      setShowSubmit(false);
    } catch (e: any) {
      toast.error(e.response?.data?.message || "提交失败");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="page-content flex flex-col items-center justify-center gap-4">
        <div className="text-5xl">😕</div>
        <p className="text-muted-foreground">任务不存在</p>
        <Button onClick={() => navigate("/tasks")} variant="outline" className="rounded-2xl">返回列表</Button>
      </div>
    );
  }

  const diff = getDifficultyInfo(task.difficulty);

  return (
    <div className="page-content bg-background">
      {/* 封面 */}
      <div className="relative">
        {task.coverImage ? (
          <div className="h-56 bg-muted overflow-hidden">
            <img src={task.coverImage} alt={task.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        ) : (
          <div className="h-40 gradient-green flex items-center justify-center">
            <span className="text-6xl">🎯</span>
          </div>
        )}
        <button
          onClick={() => navigate("/tasks")}
          className="absolute top-12 left-4 w-10 h-10 bg-black/30 backdrop-blur-sm rounded-xl flex items-center justify-center"
        >
          <ChevronLeft size={20} className="text-white" />
        </button>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* 标题 */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={cn("text-xs px-2.5 py-1 rounded-full font-bold", diff.color)}>
              {diff.label}
            </span>
            {task.reviewStatus === "approved" && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-600 font-semibold">已审核</span>
            )}
          </div>
          <h1 className="text-xl font-black">{task.title}</h1>
        </div>

        {/* 奖励信息 */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-yellow-50 rounded-2xl p-3 text-center">
            <div className="text-2xl mb-1">⭐</div>
            <div className="font-black text-yellow-600 text-lg">{task.pointsReward}</div>
            <div className="text-xs text-yellow-600/70">积分奖励</div>
          </div>
          {task.duration && (
            <div className="bg-blue-50 rounded-2xl p-3 text-center">
              <div className="text-2xl mb-1">⏱️</div>
              <div className="font-black text-blue-600 text-lg">{task.duration}</div>
              <div className="text-xs text-blue-600/70">分钟</div>
            </div>
          )}
          {(task.minAge || task.maxAge) && (
            <div className="bg-purple-50 rounded-2xl p-3 text-center">
              <div className="text-2xl mb-1">👶</div>
              <div className="font-black text-purple-600 text-base">
                {task.minAge && task.maxAge ? `${task.minAge}-${task.maxAge}` : task.minAge ? `${task.minAge}+` : `≤${task.maxAge}`}
              </div>
              <div className="text-xs text-purple-600/70">岁</div>
            </div>
          )}
        </div>

        {/* 描述 */}
        <div className="bg-white rounded-2xl p-4 border border-border">
          <h3 className="font-bold text-sm mb-2">任务描述</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{task.description}</p>
        </div>

        {/* 截止时间 */}
        {task.deadline && (
          <div className="flex items-center gap-3 bg-orange-50 rounded-2xl p-4">
            <Calendar size={20} className="text-orange-500" />
            <div>
              <p className="text-xs text-orange-500/70">截止时间</p>
              <p className="font-bold text-sm text-orange-600">
                {new Date(task.deadline).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>
        )}

        {/* 提交凭证区域 */}
        {showSubmit && (
          <div className="bg-white rounded-2xl p-4 border border-border">
            <h3 className="font-bold text-sm mb-3">上传完成凭证</h3>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {proofFiles.map((f, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                  <img src={f.preview} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setProofFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center"
                  >
                    <X size={10} className="text-white" />
                  </button>
                </div>
              ))}
              {proofFiles.length < 6 && (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-border flex items-center justify-center text-muted-foreground"
                >
                  <Upload size={20} />
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                setProofFiles((prev) => [...prev, ...files.map((f) => ({ file: f, preview: URL.createObjectURL(f) }))]);
              }}
              className="hidden"
            />
            <Button
              onClick={handleSubmit}
              disabled={submitting || proofFiles.length === 0}
              className="w-full gradient-green text-white rounded-2xl font-bold"
            >
              {submitting ? <Loader2 size={16} className="animate-spin mr-2" /> : <CheckCircle size={16} className="mr-2" />}
              提交完成
            </Button>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="space-y-3 pb-4">
          {!accepted ? (
            <Button
              onClick={handleAccept}
              disabled={accepting}
              className="w-full h-13 text-base font-bold rounded-2xl gradient-green text-white shadow-lg shadow-primary/25"
            >
              {accepting ? <Loader2 size={18} className="animate-spin mr-2" /> : null}
              接受任务
            </Button>
          ) : (
            <Button
              onClick={() => setShowSubmit(!showSubmit)}
              className="w-full h-13 text-base font-bold rounded-2xl bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Upload size={18} className="mr-2" />
              提交完成凭证
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
