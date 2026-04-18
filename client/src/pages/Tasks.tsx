import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { taskApi, Task, UserTask } from "@/lib/api";
import { MOCK_TASKS } from "@/lib/mockData";
import { getDifficultyInfo, formatRelativeTime } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { ChevronRight, Star, Clock, Users, Filter, Loader2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const DIFFICULTY_FILTERS = [
  { key: "all", label: "全部" },
  { key: "easy", label: "简单" },
  { key: "medium", label: "中等" },
  { key: "hard", label: "困难" },
];

export default function Tasks() {
  const [, navigate] = useLocation();
  const [tasks, setTasks] = useState<(Task | UserTask)[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [difficulty, setDifficulty] = useState("all");
  const [tab, setTab] = useState<"all" | "my">("all");

  useEffect(() => {
    loadTasks(1, difficulty, true);
  }, [difficulty, tab]);

  const loadTasks = async (p = 1, diff = difficulty, reset = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = tab === "all"
        ? await taskApi.getList(p, 15, diff === "all" ? undefined : diff)
        : await taskApi.getMyTasks(p);
      const items: (Task | UserTask)[] = res.data.data ?? [];
      setTasks(reset || p === 1 ? items : (prev) => [...prev, ...items]);
      setHasMore(p < (res.data.totalPages ?? 1));
      setPage(p);
    } catch {
      // API 失败时展示 mock 数据
      if (reset || p === 1) {
        setTasks(MOCK_TASKS);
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
          <h1 className="text-xl font-black mb-3">任务广场</h1>
          {/* Tab */}
          <div className="flex bg-muted rounded-2xl p-1 mb-3">
            {(["all", "my"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "flex-1 py-2 text-sm font-bold rounded-xl transition-all",
                  tab === t ? "bg-white text-primary shadow-sm" : "text-muted-foreground"
                )}
              >
                {t === "all" ? "全部任务" : "我的任务"}
              </button>
            ))}
          </div>
          {/* 难度筛选 */}
          {tab === "all" && (
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {DIFFICULTY_FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setDifficulty(f.key)}
                  className={cn(
                    "flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-semibold transition-colors",
                    difficulty === f.key ? "bg-primary text-white" : "bg-white text-muted-foreground border border-border"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pt-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">🎯</div>
            <p className="text-muted-foreground font-semibold">暂无任务</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {tasks.map((item) => {
                const task = tab === "my" ? (item as UserTask).task : (item as Task);
                return (
                <TaskCard
                  key={item.id}
                  task={task}
                  onClick={() => navigate(`/tasks/${task.id}`)}
                />                );
              })}
            </div>
            {hasMore && (
              <div className="py-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => loadTasks(page + 1)}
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

function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const diff = getDifficultyInfo(task.difficulty);
  return (
    <button
      onClick={onClick}
      className="card-press w-full bg-white rounded-2xl border border-border overflow-hidden text-left shadow-sm"
    >
      {task.coverImage && (
        <div className="h-32 bg-muted overflow-hidden">
          <img src={task.coverImage} alt={task.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-sm text-foreground flex-1 leading-snug">{task.title}</h3>
          <span className={cn("text-xs px-2 py-0.5 rounded-full font-bold flex-shrink-0", diff.color)}>
            {diff.label}
          </span>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1 text-yellow-600 font-bold">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            +{task.pointsReward} 积分
          </span>
          {task.duration && (
            <span className="flex items-center gap-1">
              <Clock size={11} /> {task.duration}分钟
            </span>
          )}
          {(task.minAge || task.maxAge) && (
            <span className="flex items-center gap-1">
              <Users size={11} />
              {task.minAge && task.maxAge ? `${task.minAge}-${task.maxAge}岁` : task.minAge ? `${task.minAge}岁+` : `${task.maxAge}岁以下`}
            </span>
          )}
          <ChevronRight size={14} className="ml-auto text-muted-foreground" />
        </div>
      </div>
    </button>
  );
}
