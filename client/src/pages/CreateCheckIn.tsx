import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { checkInApi, CreateCheckInRequest } from "@/lib/api";
import { ACTIVITY_TYPES, MOOD_OPTIONS, WEATHER_OPTIONS } from "@/lib/activity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ChevronLeft, MapPin, Camera, X, Loader2, Globe, Lock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function CreateCheckIn() {
  const [, navigate] = useLocation();
  const [activityType, setActivityType] = useState("hiking");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [mood, setMood] = useState("");
  const [weather, setWeather] = useState("");
  const [locationName, setLocationName] = useState("");
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (photos.length + files.length > 9) {
      toast.error("最多上传9张照片");
      return;
    }
    const newPhotos = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  const removePhoto = (i: number) => {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[i].preview);
      return prev.filter((_, idx) => idx !== i);
    });
  };

  const getLocation = () => {
    if (!navigator.geolocation) { toast.error("浏览器不支持定位"); return; }
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationName(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        setGettingLocation(false);
        toast.success("定位成功");
      },
      () => { toast.error("定位失败，请手动输入位置"); setGettingLocation(false); }
    );
  };

  const handleSubmit = async () => {
    if (!title.trim()) { toast.error("请输入标题"); return; }
    if (!activityType) { toast.error("请选择活动类型"); return; }

    setSubmitting(true);
    try {
      let uploadedUrls: string[] = [];

      // 上传照片
      if (photos.length > 0) {
        setUploading(true);
        for (const photo of photos) {
          const formData = new FormData();
          formData.append("file", photo.file);
          try {
            const res = await checkInApi.uploadImage(formData);
            uploadedUrls.push(res.data.url);
          } catch {
            toast.error("部分照片上传失败");
          }
        }
        setUploading(false);
      }

      const payload: CreateCheckInRequest = {
        activityType,
        title: title.trim(),
        description: description.trim() || undefined,
        isPublic,
        photos: uploadedUrls,
        locationName: locationName.trim() || undefined,
        latitude: coords?.lat,
        longitude: coords?.lng,
        mood: mood || undefined,
        weather: weather || undefined,
      };

      await checkInApi.create(payload);
      toast.success("打卡成功！🎉");
      navigate("/checkin");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "打卡失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-content bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 pt-12 pb-3">
          <button onClick={() => navigate("/checkin")} className="flex items-center gap-1 text-muted-foreground">
            <ChevronLeft size={20} />
            <span className="text-sm">返回</span>
          </button>
          <h1 className="text-lg font-black">记录打卡</h1>
          <Button
            onClick={handleSubmit}
            disabled={submitting || uploading}
            size="sm"
            className="gradient-green text-white rounded-xl font-bold"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : "发布"}
          </Button>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5 pb-8">
        {/* 活动类型 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-3">活动类型 *</h3>
          <div className="grid grid-cols-4 gap-2">
            {ACTIVITY_TYPES.map((a) => (
              <button
                key={a.key}
                onClick={() => setActivityType(a.key)}
                className={cn(
                  "flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all",
                  activityType === a.key
                    ? "border-primary bg-primary/5"
                    : "border-border bg-white"
                )}
              >
                <span className="text-2xl">{a.emoji}</span>
                <span className={cn(
                  "text-xs font-semibold leading-tight text-center",
                  activityType === a.key ? "text-primary" : "text-muted-foreground"
                )}>
                  {a.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 标题 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-2">标题 *</h3>
          <Input
            placeholder="给这次活动起个名字..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-12 rounded-2xl bg-white border-border text-base font-medium"
            maxLength={50}
          />
        </section>

        {/* 描述 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-2">描述</h3>
          <Textarea
            placeholder="分享这次活动的精彩瞬间..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-2xl bg-white border-border text-sm min-h-[100px] resize-none"
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground text-right mt-1">{description.length}/500</p>
        </section>

        {/* 照片 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-2">照片</h3>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo, i) => (
              <div key={i} className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
                <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removePhoto(i)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center"
                >
                  <X size={12} className="text-white" />
                </button>
              </div>
            ))}
            {photos.length < 9 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-2xl border-2 border-dashed border-border bg-white flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Camera size={24} />
                <span className="text-xs font-semibold">添加照片</span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoSelect}
            className="hidden"
          />
        </section>

        {/* 位置 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-2">位置</h3>
          <div className="flex gap-2">
            <Input
              placeholder="输入位置名称"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className="h-12 rounded-2xl bg-white border-border text-sm flex-1"
            />
            <Button
              variant="outline"
              onClick={getLocation}
              disabled={gettingLocation}
              className="h-12 px-4 rounded-2xl border-primary text-primary font-semibold bg-primary/5"
            >
              {gettingLocation ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
            </Button>
          </div>
        </section>

        {/* 心情 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-2">心情</h3>
          <div className="flex gap-2 flex-wrap">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.key}
                onClick={() => setMood(mood === m.key ? "" : m.key)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-2xl border-2 text-sm font-semibold transition-all",
                  mood === m.key ? "border-primary bg-primary/5 text-primary" : "border-border bg-white text-muted-foreground"
                )}
              >
                <span>{m.emoji}</span> {m.label}
              </button>
            ))}
          </div>
        </section>

        {/* 天气 */}
        <section>
          <h3 className="text-sm font-bold text-foreground mb-2">天气</h3>
          <div className="flex gap-2 flex-wrap">
            {WEATHER_OPTIONS.map((w) => (
              <button
                key={w.key}
                onClick={() => setWeather(weather === w.key ? "" : w.key)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-2xl border-2 text-sm font-semibold transition-all",
                  weather === w.key ? "border-primary bg-primary/5 text-primary" : "border-border bg-white text-muted-foreground"
                )}
              >
                <span>{w.emoji}</span> {w.label}
              </button>
            ))}
          </div>
        </section>

        {/* 公开设置 */}
        <section className="bg-white rounded-2xl p-4 border border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center",
                isPublic ? "bg-green-50" : "bg-muted"
              )}>
                {isPublic ? <Globe size={18} className="text-green-600" /> : <Lock size={18} className="text-muted-foreground" />}
              </div>
              <div>
                <p className="font-bold text-sm">{isPublic ? "公开" : "私密"}</p>
                <p className="text-xs text-muted-foreground">
                  {isPublic ? "所有人可见" : "仅自己可见"}
                </p>
              </div>
            </div>
            <Switch checked={isPublic} onCheckedChange={setIsPublic} />
          </div>
        </section>
      </div>
    </div>
  );
}
