import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { squareApi, SquarePost } from "@/lib/api";
import { MOCK_POSTS } from "@/lib/mockData";
import { formatRelativeTime } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageCircle, Loader2, Flame, Clock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Square() {
  const [, navigate] = useLocation();
  const [posts, setPosts] = useState<SquarePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sort, setSort] = useState<"latest" | "hot">("latest");

  useEffect(() => {
    loadPosts(1, sort, true);
  }, [sort]);

  const loadPosts = async (p = 1, s = sort, reset = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const res = await squareApi.getPosts(p, s);
      const items = res.data.data ?? [];
      setPosts(reset || p === 1 ? items : (prev) => [...prev, ...items]);
      setHasMore(p < (res.data.totalPages ?? 1));
      setPage(p);
    } catch {
      // API 失败展示 mock 数据
      if (reset || p === 1) {
        setPosts(MOCK_POSTS);
        setHasMore(false);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLike = async (post: SquarePost) => {
    try {
      if (post.isLiked) {
        await squareApi.unlike(post.id);
      } else {
        await squareApi.like(post.id);
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, isLiked: !p.isLiked, likeCount: p.likeCount + (p.isLiked ? -1 : 1) }
            : p
        )
      );
    } catch {
      toast.error("操作失败");
    }
  };

  return (
    <div className="page-content bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="px-4 pt-12 pb-3">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-black">社区广场</h1>
          </div>
          {/* 排序 */}
          <div className="flex gap-2">
            {([
              { key: "latest", label: "最新", icon: Clock },
              { key: "hot", label: "热门", icon: Flame },
            ] as const).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setSort(key)}
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-bold transition-all",
                  sort === key ? "bg-primary text-white shadow-sm" : "bg-muted text-muted-foreground"
                )}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-muted rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-muted-foreground font-semibold">暂无帖子</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={() => handleLike(post)}
                  onClick={() => navigate(`/square/${post.id}`)}
                />
              ))}
            </div>
            {hasMore && (
              <div className="py-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => loadPosts(page + 1)}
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

function PostCard({
  post,
  onLike,
  onClick,
}: {
  post: SquarePost;
  onLike: () => void;
  onClick: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-sm">
      {/* 用户信息 */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Avatar className="w-10 h-10">
          <AvatarImage src={post.user?.avatarUrl} />
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {(post.user?.nickname ?? "U")[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm">{post.user?.nickname ?? "匿名用户"}</p>
          <p className="text-xs text-muted-foreground">{formatRelativeTime(post.createdAt)}</p>
        </div>
        {post.isPinned && (
          <span className="text-xs bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-full font-semibold">置顶</span>
        )}
      </div>

      {/* 内容 */}
      <button onClick={onClick} className="w-full text-left">
        <div className="px-4 pb-3">
          <p className="text-sm text-foreground leading-relaxed line-clamp-3">{post.content}</p>
        </div>

        {/* 图片网格 */}
        {post.photos && post.photos.length > 0 && (
          <div
            className={cn(
              "grid gap-1 px-4 pb-3",
              post.photos.length === 1 ? "grid-cols-1" :
              post.photos.length === 2 ? "grid-cols-2" :
              "grid-cols-3"
            )}
          >
            {post.photos.slice(0, 9).map((photo, i) => (
              <div
                key={i}
                className={cn(
                  "bg-muted rounded-xl overflow-hidden",
                  post.photos.length === 1 ? "aspect-video" : "aspect-square"
                )}
              >
                <img src={photo} alt="" className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        )}
      </button>

      {/* 互动栏 */}
      <div className="flex items-center gap-4 px-4 py-3 border-t border-border">
        <button
          onClick={(e) => { e.stopPropagation(); onLike(); }}
          className={cn(
            "flex items-center gap-1.5 text-sm font-semibold transition-all",
            post.isLiked ? "text-red-500" : "text-muted-foreground"
          )}
        >
          <Heart
            size={18}
            className={cn("transition-all", post.isLiked && "fill-red-500")}
          />
          {post.likeCount > 0 && post.likeCount}
        </button>
        <button
          onClick={onClick}
          className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground"
        >
          <MessageCircle size={18} />
          {post.commentCount > 0 && post.commentCount}
        </button>
      </div>
    </div>
  );
}
