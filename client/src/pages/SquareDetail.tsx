import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { squareApi, SquarePost, Comment } from "@/lib/api";
import { formatRelativeTime } from "@/lib/activity";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Heart, MessageCircle, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function SquareDetail() {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<SquarePost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [sending, setSending] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState(0);

  useEffect(() => {
    if (!params.id) return;
    Promise.all([
      squareApi.getDetail(params.id),
      squareApi.getComments(params.id),
    ])
      .then(([postRes, commentsRes]) => {
        setPost(postRes.data);
        setComments(commentsRes.data.data ?? []);
      })
      .catch(() => toast.error("加载失败"))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleLike = async () => {
    if (!post) return;
    try {
      if (post.isLiked) {
        await squareApi.unlike(post.id);
      } else {
        await squareApi.like(post.id);
      }
      setPost((p) => p ? { ...p, isLiked: !p.isLiked, likeCount: p.likeCount + (p.isLiked ? -1 : 1) } : p);
    } catch {
      toast.error("操作失败");
    }
  };

  const handleComment = async () => {
    if (!post || !commentText.trim()) return;
    setSending(true);
    try {
      await squareApi.addComment(post.id, commentText.trim());
      setCommentText("");
      // 重新加载评论
      const res = await squareApi.getComments(post.id);
      setComments(res.data.data ?? []);
      toast.success("评论成功");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "评论失败");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="page-content flex flex-col items-center justify-center gap-4">
        <div className="text-5xl">😕</div>
        <p className="text-muted-foreground">帖子不存在</p>
        <Button onClick={() => navigate("/square")} variant="outline" className="rounded-2xl">返回广场</Button>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background flex flex-col" style={{ paddingBottom: "80px" }}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 px-4 pt-12 pb-3">
          <button onClick={() => navigate("/square")}>
            <ChevronLeft size={24} className="text-foreground" />
          </button>
          <h1 className="text-lg font-black flex-1">帖子详情</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* 帖子内容 */}
        <div className="px-4 pt-4">
          {/* 用户信息 */}
          <div className="flex items-center gap-3 mb-4">
            <Avatar className="w-12 h-12">
              <AvatarImage src={post.user?.avatarUrl} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                {(post.user?.nickname ?? "U")[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-bold">{post.user?.nickname ?? "匿名用户"}</p>
              <p className="text-xs text-muted-foreground">{formatRelativeTime(post.createdAt)}</p>
            </div>
          </div>

          {/* 正文 */}
          <p className="text-base text-foreground leading-relaxed mb-4">{post.content}</p>

          {/* 图片 */}
          {post.photos && post.photos.length > 0 && (
            <div className="mb-4">
              <div className="rounded-2xl overflow-hidden bg-muted">
                <img
                  src={post.photos[currentPhoto]}
                  alt=""
                  className="w-full object-cover max-h-80"
                />
              </div>
              {post.photos.length > 1 && (
                <div className="flex gap-2 mt-2 overflow-x-auto">
                  {post.photos.map((photo, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPhoto(i)}
                      className={cn(
                        "w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all",
                        i === currentPhoto ? "border-primary" : "border-transparent opacity-60"
                      )}
                    >
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 互动 */}
          <div className="flex items-center gap-6 py-4 border-t border-border mb-4">
            <button
              onClick={handleLike}
              className={cn(
                "flex items-center gap-2 text-sm font-semibold transition-all",
                post.isLiked ? "text-red-500" : "text-muted-foreground"
              )}
            >
              <Heart size={20} className={cn(post.isLiked && "fill-red-500")} />
              {post.likeCount > 0 ? post.likeCount : "点赞"}
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <MessageCircle size={20} />
              {comments.length > 0 ? `${comments.length} 条评论` : "评论"}
            </div>
          </div>
        </div>

        {/* 评论列表 */}
        <div className="px-4">
          <h3 className="font-bold text-sm mb-3">全部评论 ({comments.length})</h3>
          {comments.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">💬</div>
              <p className="text-muted-foreground text-sm">还没有评论，来说第一句吧</p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src={comment.user?.avatarUrl} />
                    <AvatarFallback className="bg-muted text-muted-foreground text-xs font-bold">
                      {(comment.user?.nickname ?? "U")[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-xs">{comment.user?.nickname}</span>
                      <span className="text-xs text-muted-foreground">{formatRelativeTime(comment.createdAt)}</span>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 评论输入框 */}
      <div className="fixed bottom-0 left-50% max-w-[480px] w-full bg-background border-t border-border px-4 py-3"
        style={{ left: "50%", transform: "translateX(-50%)" }}>
        <div className="flex gap-2">
          <Input
            placeholder="写下你的评论..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 rounded-2xl bg-muted border-0 text-sm"
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleComment()}
          />
          <Button
            onClick={handleComment}
            disabled={sending || !commentText.trim()}
            size="icon"
            className="rounded-2xl gradient-green text-white w-10 h-10 flex-shrink-0"
          >
            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </Button>
        </div>
      </div>
    </div>
  );
}
